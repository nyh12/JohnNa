"use client";

import { useActionState } from "react";
import { login } from "@/app/(admin)/admin/actions";

export function LoginForm({ withEmail }: { withEmail: boolean }) {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="mt-8 space-y-5">
      {withEmail && (
        <label className="block">
          <span className="mb-2 block font-medium">이메일</span>
          <input name="email" type="email" autoComplete="username" required className="field" />
        </label>
      )}
      <label className="block">
        <span className="mb-2 block font-medium">비밀번호</span>
        <input name="password" type="password" autoComplete="current-password" required className="field" />
      </label>
      {state.message && (
        <p role="alert" className="text-alert">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn btn-gold w-full disabled:opacity-60">
        {pending ? "확인 중" : "로그인"}
      </button>
    </form>
  );
}
