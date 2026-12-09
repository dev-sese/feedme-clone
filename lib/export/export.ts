/** 프롬프트가 있으면 프롬프트, 빈 줄, Markdown 순서로 합친다. */
export function composeText(prompt: string, markdown: string): string {
  const p = prompt.trim();
  return p ? `${p}\n\n${markdown}` : markdown;
}

export type Llm = "chatgpt" | "claude";

const LLM_QUERY_URLS: Record<Llm, string> = {
  chatgpt: "https://chatgpt.com/?q=",
  claude: "https://claude.ai/new?q=",
};
const LLM_NEW_CHAT_URLS: Record<Llm, string> = {
  chatgpt: "https://chatgpt.com/",
  claude: "https://claude.ai/new",
};

/** 인코딩된 전체 URL 길이 한도. 넘으면 클립보드로 대체한다. */
export const MAX_QUERY_URL_LENGTH = 6000;

export type LlmTarget = {
  /** query: 입력창에 미리 채움, clipboard: 클립보드에 복사한 뒤 새 대화만 연다. */
  mode: "query" | "clipboard";
  url: string;
};

export function buildLlmTarget(llm: Llm, text: string): LlmTarget {
  const url = LLM_QUERY_URLS[llm] + encodeURIComponent(text);
  return url.length <= MAX_QUERY_URL_LENGTH
    ? { mode: "query", url }
    : { mode: "clipboard", url: LLM_NEW_CHAT_URLS[llm] };
}

/** 제목에서 파일명을 만든다. 쓸 수 있는 글자가 없으면 "article". */
export function toFilename(title: string): string {
  const slug = title
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
  return `${slug || "article"}.md`;
}
