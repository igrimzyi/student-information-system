import "server-only";

export function error(message: string, status: number) {
  return Response.json({ error: message }, { status });
}
