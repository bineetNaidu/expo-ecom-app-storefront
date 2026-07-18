import { WATCHES } from "@/data/watches";

export async function GET() {
  return Response.json(WATCHES);
}
