"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

type Props = {
  id: string;
  email: string;
  displayName: string;
  updatedAt: string;
};

export function ProfileForm({ id, email, displayName, updatedAt }: Props) {
  const [name, setName] = useState(displayName);
  const [message, setMessage] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const { error } = await createClient()
      .from("profiles")
      .update({ display_name: name.trim() })
      .eq("id", id);
    setFailed(Boolean(error));
    setMessage(error ? "저장하지 못했습니다. 다시 시도해 주세요." : "저장했습니다.");
    setSaving(false);
    if (!error) router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>프로필</CardTitle>
        <CardDescription>
          마지막 수정 {new Date(updatedAt).toLocaleString("ko-KR")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={save} className="flex flex-col gap-4">
          <div className="grid gap-2">
            <Label htmlFor="profile-email">이메일</Label>
            <Input id="profile-email" value={email} readOnly disabled />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="display-name">표시 이름</Label>
            <Input
              id="display-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="이름을 입력하세요"
            />
          </div>
          {message && (
            <p
              role="status"
              className={failed ? "text-sm text-destructive" : "text-sm text-muted-foreground"}
            >
              {message}
            </p>
          )}
          <Button type="submit" className="w-fit" disabled={saving}>
            {saving ? "저장하는 중…" : "저장"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
