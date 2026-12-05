import { z } from "zod";

export function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}

export function apiError(message: string, status = 400) {
  return json({ error: message }, status);
}

export async function readJson(request: Request) {
  try {
    return await request.json();
  } catch {
    throw new z.ZodError([
      {
        code: "custom",
        message: "Request body must be valid JSON",
        path: [],
      },
    ]);
  }
}

export function handleApiError(error: unknown) {
  if (error instanceof z.ZodError) {
    return json(
      { error: "Validation failed", details: z.flattenError(error) },
      400,
    );
  }
  if (error instanceof SyntaxError) {
    return apiError("Request body must be valid JSON", 400);
  }
  const message =
    error instanceof Error ? error.message : "Unexpected server error";
  const isDatabaseError =
    /mongo|server selection|buffering timed out|ECONNREFUSED/i.test(message);
  return json(
    {
      error: isDatabaseError
        ? "Local database is unavailable. Start MongoDB and try again."
        : "Unexpected server error",
    },
    isDatabaseError ? 503 : 500,
  );
}

export function validationError(error: z.ZodError) {
  return json(
    { error: "Invalid request parameters", details: z.flattenError(error) },
    400,
  );
}
