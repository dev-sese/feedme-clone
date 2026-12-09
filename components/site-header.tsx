import Link from "next/link";

import { LogoutButton } from "@/components/auth/logout-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

/** 로그인 여부는 서버에서 검증한 claims로 판단한다. */
export async function SiteHeader() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);

  return (
    <header className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 pt-8 sm:px-6">
      <div>
        <Link href="/" className="font-heading text-lg font-semibold tracking-tight">
          URL → Markdown
        </Link>
        <p className="text-sm text-muted-foreground">
          웹 페이지를 Markdown으로 바꿔 LLM에 바로 넘기세요.
        </p>
      </div>
      <nav className="flex items-center gap-2">
        {signedIn ? (
          <>
            <Link href="/settings" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              설정
            </Link>
            <LogoutButton />
          </>
        ) : (
          <Link href="/auth/login" className={buttonVariants({ variant: "outline", size: "sm" })}>
            로그인
          </Link>
        )}
        <ThemeToggle />
      </nav>
    </header>
  );
}
