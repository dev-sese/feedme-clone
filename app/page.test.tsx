import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "next-themes";
import { afterEach, expect, test, vi } from "vitest";

import Home from "@/app/page";

afterEach(() => vi.unstubAllGlobals());

function renderHome() {
  render(
    <ThemeProvider attribute="class">
      <Home />
    </ThemeProvider>,
  );
}

const ok = {
  title: "Use the saw, fear the saw",
  author: "Steph Ango",
  site: "stephango.com",
  wordCount: 143,
  markdown: "Fear the **saw**.\n\n[doc](https://example.com)",
};

test("URL을 제출하면 제목과 저자가 헤더에 보이고 Markdown이 렌더링된다", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json(ok)),
  );
  const user = userEvent.setup();
  renderHome();

  await user.type(screen.getByLabelText("웹 페이지 URL"), "https://stephango.com/saw");
  await user.click(screen.getByRole("button", { name: "변환하기" }));

  expect(await screen.findByText("Use the saw, fear the saw")).toBeInTheDocument();
  expect(screen.getByText("Steph Ango")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "doc" })).toHaveAttribute(
    "href",
    "https://example.com",
  );
});

test("저자를 알 수 없으면 저자 표시만 생략한다", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ ...ok, author: "" })),
  );
  const user = userEvent.setup();
  renderHome();
  await user.type(screen.getByLabelText("웹 페이지 URL"), "https://a.com/x");
  await user.click(screen.getByRole("button", { name: "변환하기" }));

  expect(await screen.findByText("Use the saw, fear the saw")).toBeInTheDocument();
  expect(screen.queryByText("Steph Ango")).not.toBeInTheDocument();
});

test("잘못된 주소는 안내하고 입력을 유지하며, 지우기는 모두 비운다", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ error: "invalid-url" }, { status: 400 })),
  );
  const user = userEvent.setup();
  renderHome();
  const input = screen.getByLabelText("웹 페이지 URL");
  await user.type(input, "ftp://x");
  await user.click(screen.getByRole("button", { name: "변환하기" }));

  expect(await screen.findByText("올바른 주소가 아닙니다")).toBeInTheDocument();
  expect(input).toHaveValue("ftp://x");

  await user.click(screen.getByRole("button", { name: "지우기" }));
  expect(input).toHaveValue("");
  expect(screen.queryByText("올바른 주소가 아닙니다")).not.toBeInTheDocument();
});

test("추출 실패는 안내하고 다시 시도로 재시도할 수 있다", async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ error: "extract-failed" }, { status: 422 }))
    .mockResolvedValueOnce(Response.json(ok));
  vi.stubGlobal("fetch", fetchMock);
  const user = userEvent.setup();
  renderHome();
  await user.type(screen.getByLabelText("웹 페이지 URL"), "https://a.com/x");
  await user.click(screen.getByRole("button", { name: "변환하기" }));

  expect(await screen.findByText("본문을 추출하지 못했습니다")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "다시 시도" }));
  await waitFor(() =>
    expect(screen.getByText("Use the saw, fear the saw")).toBeInTheDocument(),
  );
});

test("프리셋을 고르면 프롬프트, 빈 줄, Markdown 순서로 새 탭 주소에 담긴다", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json(ok)),
  );
  const open = vi.fn();
  vi.stubGlobal("open", open);
  const user = userEvent.setup();
  renderHome();
  await user.type(screen.getByLabelText("웹 페이지 URL"), "https://a.com/x");
  await user.click(screen.getByRole("button", { name: "변환하기" }));
  await screen.findByText("Use the saw, fear the saw");

  await user.click(screen.getByRole("button", { name: "ChatGPT로 열기" }));
  expect(new URL(open.mock.calls[0][0]).searchParams.get("q")).toBe(ok.markdown);

  await user.click(screen.getByRole("button", { name: "요약해줘" }));
  await user.click(screen.getByRole("button", { name: "Claude로 열기" }));
  expect(new URL(open.mock.calls[1][0]).searchParams.get("q")).toBe(
    `요약해줘\n\n${ok.markdown}`,
  );
});
