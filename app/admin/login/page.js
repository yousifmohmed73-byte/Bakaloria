"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handle = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (res.ok) router.push("/admin");
    else setError("بيانات غير صحيحة");
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <form onSubmit={handle} className="glass p-8 w-full max-w-md space-y-4">
        <h2 className="text-3xl font-black gold-text text-center mb-6">لوحة التحكم</h2>
        <input placeholder="اسم المستخدم" value={username} onChange={(e) => setUsername(e.target.value)} required />
        <input type="password" placeholder="كلمة السر" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p className="text-red-400">{error}</p>}
        <button className="btn-gold w-full">دخول</button>
      </form>
    </main>
  );
}
