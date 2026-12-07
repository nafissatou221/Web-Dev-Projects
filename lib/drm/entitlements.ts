import { and, eq, isNull, or } from "drizzle-orm";
import { entitlements } from "../db/schema";
import type { Tx } from "../db/with-user";

export type EntitlementDecision = { allowed: boolean; reason: string };

/**
 * A user may hold a licence for one piece of content, or a wildcard
 * licence (content_id IS NULL) covering the whole library.
 */
export async function hasEntitlement(
  tx: Tx,
  userId: string,
  contentId: string,
): Promise<EntitlementDecision> {
  const rows = await tx
    .select()
    .from(entitlements)
    .where(
      and(
        eq(entitlements.userId, userId),
        or(isNull(entitlements.contentId), eq(entitlements.contentId, contentId)),
      ),
    );

  const now = new Date();
  const active = rows.find((row) => !row.expiresAt || row.expiresAt > now);

  if (active) return { allowed: true, reason: "valid_entitlement" };
  if (rows.length > 0) return { allowed: false, reason: "entitlement_expired" };
  return { allowed: false, reason: "no_entitlement" };
}
