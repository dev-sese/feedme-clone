import { afterEach, expect, test, vi } from "vitest";

import { POST } from "@/app/api/convert/route";

const html = `<html><head><title>Use the saw, fear the saw</title>
<meta name="author" content="Steph Ango"></head><body><article>
<h1>Use the saw, fear the saw</h1>
<p>When I learned to use a table saw, my teacher impressed upon me that the machine wants to cut fingers. Fear the saw! Powerful tools can do powerful things, so read the <a href="https://example.com/doc">documentation</a> first.</p>
<p>If you want to make handmade wooden furniture you must cut wood. Your desire to have limbs and your desire to have furniture are not at odds if you respect the tool.</p>
<pre><code>rm -rf ./build</code></pre>
</article></body></html>`;

function req(body: unknown) {
  return new Request("http://localhost/api/convert", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

afterEach(() => vi.unstubAllGlobals());

test("공개 글 URL은 제목, 저자, Markdown 본문으로 변환된다", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(html)));
  const res = await POST(req({ url: "https://stephango.com/saw" }));
  expect(res.status).toBe(200);
  const data = await res.json();
  expect(data.title).toBe("Use the saw, fear the saw");
  expect(data.author).toBe("Steph Ango");
  expect(data.markdown).toContain("[documentation](https://example.com/doc)");
});

test("잘못된 주소와 http(s)가 아닌 주소는 400을 돌려준다", async () => {
  expect((await POST(req({ url: "nope" }))).status).toBe(400);
  expect((await POST(req({ url: "ftp://a.com/x" }))).status).toBe(400);
  expect((await POST(req({}))).status).toBe(400);
});

test("접근 불가, 오류 응답, 본문 없음은 모두 추출 실패(422)이다", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("down"); }));
  expect((await POST(req({ url: "https://a.com/x" }))).status).toBe(422);

  vi.stubGlobal("fetch", vi.fn(async () => new Response("x", { status: 403 })));
  expect((await POST(req({ url: "https://a.com/x" }))).status).toBe(422);

  vi.stubGlobal("fetch", vi.fn(async () => new Response("<html><body></body></html>")));
  expect((await POST(req({ url: "https://a.com/x" }))).status).toBe(422);
});
