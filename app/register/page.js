"use client";
import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { useRouter } from "next/navigation";

export default function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const email = `${username.trim().toLowerCase()}@bacpro.app`;
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", cred.user.uid), {
        username,
        email,
        points: 0,
        freeUsed: {},
        createdAt: serverTimestamp(),
        role: "student",
      });
      router.push("/dashboard");
    } catch {
      setError("حدث خطأ. تأكد من البيانات وأن الاسم غير مستخدم.");
    }
  };

  return (
    <main className="min-h-[80vh] flex items-center justify-center px-4">
      <form onSubmit={handleRegister} className="glass p-8 w-full max-w-md space-y-4">
        <h2 className="text-3xl font-black gold-text text-center mb-6">إنشاء حساب</h2>
        <input placeholder="اسم المستخدم" value={username} onChange={(e) => setUsername(e.target.value)} required />
        <input type="password" placeholder="كلمة السر (6+)" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <button className="btn-gold w-full">تسجيل</button>
      </form>
    </main>
  );
}
