import { eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth/rbac";
import { accessLogs, premiumContent } from "@/lib/db/schema";
import { withUser } from "@/lib/db/with-user";
import { hasEntitlement } from "@/lib/drm/entitlements";
import { issueContentToken, verifyContentToken } from "@/lib/drm/tokens";
import { apiRoute, forbidden, notFound } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

/** Step 1: check the licence, write the audit record, issue a short-lived token. */
export async function POST(_request: Request, { params }: Ctx) {
  return apiRoute(async () => {
    const identity = await requireUser();
    const { id: contentId } = await params;

    const result = await withUser(identity.user.id, async (tx) => {
      const [content] = await tx
        .select()
        .from(premiumContent)
        .where(eq(premiumContent.id, contentId))
        .limit(1);
      if (!content || (!content.published && identity.role !== "admin")) return null;

      const decision = await hasEntitlement(tx, identity.user.id, contentId);
      const { token, tokenId } = issueContentToken(identity.user.id, contentId);
      await tx.insert(accessLogs).values({
        userId: identity.user.id,
        contentId,
        decision: decision.allowed ? "allow" : "deny",
        reason: decision.reason,
        tokenId,
      });
      return { allowed: decision.allowed, reason: decision.reason, token };
    });

    if (!result) throw notFound();
    if (!result.allowed) {
      return Response.json(
        { error: "This guide is not covered by your licence.", reason: result.reason },
        { status: 403 },
      );
    }
    return Response.json({ token: result.token, expiresIn: 300 });
  });
}

/** Step 2: exchange a valid token for the protected body. */
export async function GET(request: Request, { params }: Ctx) {
  return apiRoute(async () => {
    const identity = await requireUser();
    const { id: contentId } = await params;
    const token = new URL(request.url).searchParams.get("token");
    if (!token) throw forbidden();

    const payload = verifyContentToken(token);
    if (!payload || payload.uid !== identity.user.id || payload.cid !== contentId) {
      throw forbidden();
    }

    const content = await withUser(identity.user.id, async (tx) => {
      const [row] = await tx
        .select()
        .from(premiumContent)
        .where(eq(premiumContent.id, contentId))
        .limit(1);
      return row;
    });
    if (!content) throw notFound();

    return Response.json({
      id: content.id,
      title: content.title,
      body: content.body,
      tokenId: payload.jti,
    });
  });
}
