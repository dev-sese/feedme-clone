import { LoginForm } from "@/components/auth/login-form";

export default function Page() {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-1 items-center px-4 py-10">
      <div className="w-full">
        <LoginForm />
      </div>
    </div>
  );
}
