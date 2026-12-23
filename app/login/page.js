"use client";
import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const email = `${username.trim().toLowerCase()}@bacpro.app`;
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/dashboard");
    } catch {
      setError("اسم المستخدم أو كلمة السر غير صحيحة");
    }
  };

  return (
    <main className="min-h-[80vh] flex items-center justify-center px-4">
      <form onSubmit={handleLogin} className="glass p-8 w-full max-w-md space-y-4">
        <h2 className="text-3xl font-black gold-text text-center mb-6">تسجيل الدخول</h2>
        <input placeholder="اسم المستخدم" value={username} onChange={(e) => setUsername(e.target.value)} required />
        <input type="password" placeholder="كلمة السر" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <button className="btn-gold w-full">دخول</button>
      </form>
    </main>
  );
}
