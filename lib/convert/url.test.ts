import { expect, test } from "vitest";

import { parseHttpUrl } from "@/lib/convert/url";

test("http와 https 주소는 URL로 받아들인다", () => {
  expect(parseHttpUrl("https://stephango.com/saw")?.hostname).toBe("stephango.com");
  expect(parseHttpUrl("  http://example.com  ")?.protocol).toBe("http:");
});

test("잘못된 주소와 http(s)가 아닌 스킴은 거부한다", () => {
  expect(parseHttpUrl("")).toBeNull();
  expect(parseHttpUrl("not a url")).toBeNull();
  expect(parseHttpUrl("ftp://example.com/a")).toBeNull();
  expect(parseHttpUrl("file:///etc/passwd")).toBeNull();
  expect(parseHttpUrl("javascript:alert(1)")).toBeNull();
});
