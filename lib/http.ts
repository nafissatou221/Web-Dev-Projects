export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function apiRoute(handler: () => Promise<Response>): Promise<Response> {
  try {
    return await handler();
  } catch (error) {
    if (error instanceof ApiError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error("Unhandled API error", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export const unauthorized = () => new ApiError(401, "Sign in required");
export const forbidden = () => new ApiError(403, "You do not have access to this resource");
export const notFound = () => new ApiError(404, "Not found");
export const badRequest = () => new ApiError(400, "Invalid request");
