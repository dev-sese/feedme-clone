import { ExtractError, extractMarkdown } from "@/lib/convert/extract";
import { parseHttpUrl } from "@/lib/convert/url";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const url = typeof body?.url === "string" ? parseHttpUrl(body.url) : null;
  if (!url) {
    return Response.json({ error: "invalid-url" }, { status: 400 });
  }
  try {
    return Response.json(await extractMarkdown(url));
  } catch (error) {
    if (error instanceof ExtractError) {
      return Response.json({ error: "extract-failed" }, { status: 422 });
    }
    throw error;
  }
}
