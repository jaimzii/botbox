"use client";
import { useState } from "react";

export default function Login() {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ passphrase: pw }) });
    if (r.ok) window.location.href = "/";
    else setErr("Wrong passphrase");
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50">
      <form onSubmit={submit} className="w-80 space-y-3 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-lg font-semibold text-slate-900">Botbox</h1>
        <input type="password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Passphrase"
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500" />
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button className="w-full rounded-md bg-slate-900 py-2 text-sm font-medium text-white hover:bg-slate-700">Unlock</button>
      </form>
    </main>
  );
}
