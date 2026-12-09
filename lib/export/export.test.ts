import { expect, test } from "vitest";

import {
  MAX_QUERY_URL_LENGTH,
  buildLlmTarget,
  composeText,
  toFilename,
} from "@/lib/export/export";

test("프롬프트가 있으면 프롬프트, 빈 줄, Markdown 순서로 합친다", () => {
  expect(composeText("요약해줘", "# 글")).toBe("요약해줘\n\n# 글");
});

test("프롬프트가 없거나 공백뿐이면 Markdown만 넘긴다", () => {
  expect(composeText("", "# 글")).toBe("# 글");
  expect(composeText("   ", "# 글")).toBe("# 글");
});

test("짧은 텍스트는 서비스별 ?q= 주소로 미리 채운다", () => {
  const chatgpt = buildLlmTarget("chatgpt", "요약해줘\n\n# 글");
  expect(chatgpt.mode).toBe("query");
  expect(chatgpt.url.startsWith("https://chatgpt.com/?q=")).toBe(true);
  expect(new URL(chatgpt.url).searchParams.get("q")).toBe("요약해줘\n\n# 글");

  expect(buildLlmTarget("claude", "hi")).toEqual({
    mode: "query",
    url: "https://claude.ai/new?q=hi",
  });
});

test("한도를 넘으면 내용을 자르지 않고 클립보드 방식으로 대체한다", () => {
  const long = "가".repeat(MAX_QUERY_URL_LENGTH);
  expect(buildLlmTarget("chatgpt", long)).toEqual({
    mode: "clipboard",
    url: "https://chatgpt.com/",
  });
  expect(buildLlmTarget("claude", long)).toEqual({
    mode: "clipboard",
    url: "https://claude.ai/new",
  });
});

test("파일명은 제목에서 만든 .md이다", () => {
  expect(toFilename("Use the saw, fear the saw")).toBe(
    "use-the-saw-fear-the-saw.md",
  );
  expect(toFilename("한국어 제목: 테스트!")).toBe("한국어-제목-테스트.md");
  expect(toFilename("???")).toBe("article.md");
});
