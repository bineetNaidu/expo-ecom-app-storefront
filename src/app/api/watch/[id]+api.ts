import { WATCHES } from "@/data/watches";

export async function GET(
  request: Request,
  context: { params?: { id?: string }; id?: string }
) {
  const id = context.id || context.params?.id;

  if (!id) {
    return new Response(JSON.stringify({ error: "Missing ID parameter" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const watch = WATCHES.find((item) => item.id === id);

  if (!watch) {
    return new Response(JSON.stringify({ error: "Watch not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  return Response.json(watch);
}
