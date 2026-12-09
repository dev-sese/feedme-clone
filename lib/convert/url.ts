/** 입력 문자열이 http(s) 주소이면 URL을, 아니면 null을 돌려준다. */
export function parseHttpUrl(input: string): URL | null {
  try {
    const url = new URL(input.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}
