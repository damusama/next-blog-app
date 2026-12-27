"use client";
import { useState } from "react";
import { cn } from "cn";
import ValidationAlert from "../_components/ValidationAlert";
import { supabase } from "@/utils/supabase";
import { useRouter } from "next/navigation";

const Page: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [loginError, setLoginError] = useState("");

  const router = useRouter();

  const updateEmailField = (value: string) => {
    setEmail(value);
    if (value.length > 0 && !value.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setEmailError("メールアドレスの形式で入力してください。");
      return;
    }
    setEmailError("");
  };

  // フォームのログインボタンが押下されたときの処理
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setLoginError("");

    try {
      console.log("ログイン処理を実行します。");
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setLoginError(
          `ログインIDまたはパスワードが違います（${error.code}）。`,
        );
        console.error(JSON.stringify(error, null, 2));
        return;
      }
      console.log("ログイン処理に成功しました。");
      router.replace("/admin");
    } catch (error) {
      setLoginError("ログイン処理中に予期せぬエラーが発生しました。");
      console.error(JSON.stringify(error, null, 2));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-md py-10">
      <section className="rounded-xl border border-sky-200 bg-white px-5 py-6 shadow-sm">
        <p className="text-sm font-semibold text-violet-500">Admin</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-800">ログイン</h1>
        <span className="mt-2 block h-0.5 w-12 rounded-full bg-sky-300" />

        <ValidationAlert msg={loginError} />
      <form
        onSubmit={handleSubmit}
        className={cn("mt-5 space-y-5", isSubmitting && "opacity-50")}
      >
        <div className="space-y-2">
          <label htmlFor="email" className="block font-bold text-sky-700">
            ログインID
          </label>
          <input
            type="text"
            id="email"
            name="email"
            className="w-full rounded-xl border border-sky-200 px-4 py-3 outline-none transition focus:border-sky-400"
            placeholder="hoge@example.com"
            value={email}
            onChange={(e) => updateEmailField(e.target.value)}
            required
          />
          <ValidationAlert msg={emailError} />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="block font-bold text-sky-700">
            パスワード
          </label>
          <input
            type="password"
            id="password"
            name="password"
            className="w-full rounded-xl border border-sky-200 px-4 py-3 outline-none transition focus:border-sky-400"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            className={cn(
              "rounded-lg border-2 border-sky-500 px-5 py-2 font-bold text-white",
              "bg-[linear-gradient(180deg,#79d8f6_0%,#79d8f6_48%,#3fbbe1_49%,#3fbbe1_100%)]",
              "shadow-[inset_0_1px_0_rgba(255,255,255,.85),0_2px_0_rgba(14,116,144,.55)]",
              "disabled:cursor-not-allowed disabled:opacity-50",
            )}
            disabled={
              isSubmitting ||
              emailError !== "" ||
              email.length === 0 ||
              password.length === 0
            }
          >
            ログイン
          </button>
        </div>
      </form>
      </section>
    </main>
  );
};

export default Page;