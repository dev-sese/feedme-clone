"use client";

import { ClipboardIcon } from "lucide-react";
import { useState } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  type Llm,
  buildLlmTarget,
  composeText,
  toFilename,
} from "@/lib/export/export";

const PRESETS = ["요약해줘", "한국어로 번역해줘", "쉽게 설명해줘"];
const CUSTOM = "__custom";
const LLM_LABEL: Record<Llm, string> = { chatgpt: "ChatGPT", claude: "Claude" };

type Props = { title: string; markdown: string };

/** 결과가 바뀌면(key) 새로 만들어져 프롬프트·안내가 초기화된다. */
export function ExportPanel({ title, markdown }: Props) {
  const [choice, setChoice] = useState("");
  const [custom, setCustom] = useState("");
  const [status, setStatus] = useState("");
  const [needsPaste, setNeedsPaste] = useState(false);
  const [flash, setFlash] = useState("");

  const prompt = choice === CUSTOM ? custom.trim() : choice;

  function done(key: string, message: string) {
    setFlash(key);
    setStatus(message);
    setTimeout(() => setFlash(""), 1600);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown);
      done("copy", "Markdown 원문을 복사했습니다.");
    } catch {
      setStatus("복사하지 못했습니다. 브라우저의 클립보드 권한을 확인하세요.");
    }
  }

  function download() {
    const filename = toFilename(title);
    const url = URL.createObjectURL(
      new Blob([markdown], { type: "text/markdown;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    done("download", `${filename} 파일을 저장했습니다.`);
  }

  function openLlm(llm: Llm) {
    const text = composeText(prompt, markdown);
    const target = buildLlmTarget(llm, text);
    setNeedsPaste(target.mode === "clipboard");
    if (target.mode === "clipboard") {
      navigator.clipboard.writeText(text).catch(() => {});
      setStatus("");
    } else {
      setStatus(
        `${LLM_LABEL[llm]}를 새 탭에서 열었습니다. ${
          prompt ? `"${prompt}" 프롬프트와 ` : ""
        }Markdown이 입력창에 채워집니다.`,
      );
    }
    window.open(target.url, "_blank", "noopener,noreferrer");
  }

  return (
    <Card aria-label="내보내기">
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-muted-foreground">내보내기</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={copy}>
              {flash === "copy" ? "복사됨" : "복사하기"}
            </Button>
            <Button variant="outline" onClick={download}>
              {flash === "download" ? "다운로드됨" : ".md 다운로드"}
            </Button>
          </div>
        </div>

        <hr className="border-border" />

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-muted-foreground">
            프롬프트 (선택)
          </p>
          <ToggleGroup
            variant="outline"
            spacing={2}
            className="flex-wrap"
            aria-label="프롬프트 선택"
            value={choice ? [choice] : []}
            onValueChange={(v) => {
              setChoice(v[0] ?? "");
              setNeedsPaste(false);
            }}
          >
            {PRESETS.map((p) => (
              <ToggleGroupItem key={p} value={p}>
                {p}
              </ToggleGroupItem>
            ))}
            <ToggleGroupItem value={CUSTOM}>직접 입력</ToggleGroupItem>
          </ToggleGroup>
          {choice === CUSTOM && (
            <div className="flex flex-col gap-1.5">
              <Input
                autoFocus
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                placeholder="예: 핵심 주장 세 가지만 뽑아줘"
                aria-label="직접 입력 프롬프트"
              />
              <p className="text-sm text-muted-foreground">
                이번 한 번만 쓰이고 저장되지 않습니다.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={() => openLlm("chatgpt")}>ChatGPT로 열기</Button>
          <Button onClick={() => openLlm("claude")}>Claude로 열기</Button>
        </div>

        {needsPaste && (
          <Alert role="status">
            <ClipboardIcon />
            <AlertTitle>클립보드에 복사했습니다</AlertTitle>
            <AlertDescription>
              글이 길어 입력창에 미리 채울 수 없습니다. 새 대화가 열리면
              붙여넣기(Ctrl+V) 하세요.
            </AlertDescription>
          </Alert>
        )}
        <p className="min-h-5 text-sm text-muted-foreground" aria-live="polite">
          {status}
        </p>
      </CardContent>
    </Card>
  );
}
