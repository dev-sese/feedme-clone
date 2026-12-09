"use client";

import { TriangleAlertIcon, XIcon } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";

import { ExportPanel } from "@/components/converter/export-panel";
import { MarkdownView } from "@/components/converter/markdown-view";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { Extracted } from "@/lib/convert/extract";

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; title: string; message: string }
  | { kind: "result"; data: Extracted; id: number };

const INVALID = {
  title: "올바른 주소가 아닙니다",
  message: "http:// 또는 https://로 시작하는 웹 페이지 주소를 입력하세요.",
};
const FAILED = {
  title: "본문을 추출하지 못했습니다",
  message: "로그인이 필요하거나 추출할 수 없는 페이지입니다. 다시 시도해 보세요.",
};

export function Converter() {
  const [url, setUrl] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const requestId = useRef(0);

  async function submit(e?: FormEvent) {
    e?.preventDefault();
    if (!url.trim() || state.kind === "loading") return;
    const mine = ++requestId.current;
    const isStale = () => mine !== requestId.current;
    setState({ kind: "loading" });
    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url }),
      });
      if (isStale()) return;
      if (res.status === 400) return setState({ kind: "error", ...INVALID });
      if (!res.ok) return setState({ kind: "error", ...FAILED });
      const data: Extracted = await res.json();
      if (isStale()) return;
      setState({ kind: "result", data, id: Date.now() });
    } catch {
      if (!isStale()) setState({ kind: "error", ...FAILED });
    }
  }

  function clear() {
    requestId.current++;
    setUrl("");
    setState({ kind: "idle" });
  }

  const loading = state.kind === "loading";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Input
              type="text"
              inputMode="url"
              autoComplete="off"
              placeholder="https://stephango.com/saw"
              aria-label="웹 페이지 URL"
              className="h-10 pr-10"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            {url && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="지우기"
                className="absolute top-1/2 right-1.5 -translate-y-1/2"
                onClick={clear}
              >
                <XIcon />
              </Button>
            )}
          </div>
          <Button type="submit" size="lg" disabled={loading}>
            변환하기
          </Button>
        </form>
        {state.kind === "idle" && (
          <p className="text-sm text-muted-foreground">
            기사나 블로그 글의 주소를 붙여넣으세요. 본문만 추출합니다.
          </p>
        )}
      </div>

      {state.kind === "error" && (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertTitle>{state.title}</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
          <Button
            variant="outline"
            className="mt-2 w-fit"
            onClick={() => submit()}
          >
            다시 시도
          </Button>
        </Alert>
      )}

      {loading && (
        <div aria-busy="true" className="flex flex-col gap-2">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-3.5 w-1/3" />
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5">
              <Skeleton className="h-3.5" />
              <Skeleton className="h-3.5 w-11/12" />
              <Skeleton className="h-3.5 w-10/12" />
              <Skeleton className="h-3.5 w-3/5" />
            </CardContent>
          </Card>
          <p className="text-sm text-muted-foreground">
            본문을 추출하는 중입니다…
          </p>
        </div>
      )}

      {state.kind === "result" && (
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader className="border-b">
              <CardTitle className="text-xl text-balance">
                {state.data.title}
              </CardTitle>
              <CardDescription className="flex flex-wrap gap-x-3">
                {state.data.author && <span>{state.data.author}</span>}
                {state.data.site !== state.data.author && <span>{state.data.site}</span>}
                {state.data.wordCount > 0 && (
                  <span>{state.data.wordCount.toLocaleString()}단어</span>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MarkdownView markdown={state.data.markdown} />
            </CardContent>
          </Card>
          <ExportPanel
            key={state.id}
            title={state.data.title}
            markdown={state.data.markdown}
          />
        </div>
      )}
    </div>
  );
}
