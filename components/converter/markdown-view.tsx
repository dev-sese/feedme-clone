import ReactMarkdown from "react-markdown";

/** Markdown 원문을 문단·링크·제목·코드 블록 서식으로 렌더링한다. */
export function MarkdownView({ markdown }: { markdown: string }) {
  return (
    <div
      className="max-h-[28rem] overflow-y-auto text-[0.9375rem] leading-7 [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground [&_code]:rounded-md [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.9em] [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:font-semibold [&_h4]:font-semibold [&_img]:max-w-full [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3.5 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_ul]:list-disc [&_ul]:pl-5 [&>*]:mb-3.5 [&>*:last-child]:mb-0 [&>h1]:mt-6 [&>h2]:mt-6 [&>h3]:mt-6 [&>h4]:mt-6 [&>h1:first-child]:mt-0 [&>h2:first-child]:mt-0 [&>h3:first-child]:mt-0"
    >
      <ReactMarkdown>{markdown}</ReactMarkdown>
    </div>
  );
}
