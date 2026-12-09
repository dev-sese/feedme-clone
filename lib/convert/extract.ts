import { Defuddle } from "defuddle/node";
import { parseHTML } from "linkedom";

export type Extracted = {
  title: string;
  author: string;
  site: string;
  wordCount: number;
  markdown: string;
};

/** 페이지를 가져오지 못했거나 본문을 뽑지 못했을 때 던진다. */
export class ExtractError extends Error {}

const FETCH_TIMEOUT_MS = 15_000;

export async function extractMarkdown(url: URL): Promise<Extracted> {
  let html: string;
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { "user-agent": "Mozilla/5.0 (compatible; url-to-markdown)" },
    });
    if (!res.ok) throw new ExtractError(`HTTP ${res.status}`);
    html = await res.text();
  } catch (error) {
    if (error instanceof ExtractError) throw error;
    throw new ExtractError("fetch failed");
  }

  try {
    const { document } = parseHTML(html);
    const result = await Defuddle(document, url.href, { markdown: true });
    const markdown = result.content?.trim() ?? "";
    if (!markdown) throw new ExtractError("empty content");
    return {
      title: result.title?.trim() || url.hostname,
      author: result.author?.trim() ?? "",
      site: result.site?.trim() || url.hostname,
      wordCount: result.wordCount ?? 0,
      markdown,
    };
  } catch (error) {
    if (error instanceof ExtractError) throw error;
    throw new ExtractError("extract failed");
  }
}
