import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../../lib/api";

export function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin1234");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    login(username, password)
      .then(() => navigate("/dashboard"))
      .catch(() => setError("아이디 또는 비밀번호가 올바르지 않습니다"));
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <p className="mb-1 font-mono text-xs uppercase tracking-widest text-accent">NAMS</p>
        <h1 className="mb-6 text-xl font-semibold text-slate-900 dark:text-slate-50">
          Network Asset Management
        </h1>

        <label className="mb-3 block text-sm">
          <span className="mb-1 block text-xs text-slate-500">아이디</span>
          <input
            className="w-full rounded border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </label>
        <label className="mb-4 block text-sm">
          <span className="mb-1 block text-xs text-slate-500">비밀번호</span>
          <input
            type="password"
            className="w-full rounded border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {error ? <p className="mb-3 text-xs text-red-600">{error}</p> : null}

        <button
          type="submit"
          className="w-full rounded bg-accent py-2 text-sm font-medium text-white hover:opacity-90"
        >
          로그인
        </button>

        <p className="mt-4 text-xs text-slate-400">
          데모 계정: admin/admin1234 · operator/operator1234 · viewer/viewer1234
        </p>
      </form>
    </div>
  );
}
