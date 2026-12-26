import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { getAdmin, localAuthReady } from "@/lib/auth";
import { storeMode } from "@/lib/store";

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  const ready = storeMode === "supabase" || localAuthReady();
  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col justify-center px-5 py-12">
      <h1 className="font-display text-4xl">관리자 로그인</h1>
      {ready ? (
        <LoginForm withEmail={storeMode === "supabase"} />
      ) : (
        <p className="mt-6 text-fog">관리자 로그인이 아직 설정되지 않았습니다. 서버 환경 변수를 확인해 주세요. 설정 방법은 README에 있습니다.</p>
      )}
    </main>
  );
}
