"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { SUBJECTS } from "@/lib/subjects";

export default function Home() {
  const { user, profile } = useAuth();
  const [step, setStep] = useState("welcome");

  useEffect(() => {
    if (user) setStep("main");
  }, [user]);

  // الترحيب
  if (step === "welcome") {
    return (
      <main className="min-h-screen flex items-center justify-center px-6 bg-black">
        <div className="text-center max-w-2xl">
          <div className="text-7xl mb-6">👋</div>
          <h1 className="text-4xl md:text-6xl font-black red-text mb-4">
            أهلاً وسهلاً
          </h1>
          <p className="text-xl text-gray-300 mb-2">
            في <span className="font-black red-text">بكالوريا برو</span>
          </p>
          <p className="text-lg text-gray-500 mb-10">
            خيارك الأول لإنشاء بحثك
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" className="btn-red text-lg text-center">
              إنشاء حساب
            </Link>
            <Link href="/login" className="btn-outline text-lg text-center">
              تسجيل دخول
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // بعد الدخول
  return (
    <main className="max-w-6xl mx-auto px-6 py-12 bg-black min-h-screen">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black red-text mb-3">
          أهلاً {profile?.username || "بك"} 👋
        </h1>
        <p className="text-lg text-gray-300">
          <span className="font-bold red-text">بكالوريا برو</span> — خيارك الأول لإنشاء بحثك
        </p>
      </div>

      <div className="text-center mb-10">
        <Link href="/subjects/arabic" className="btn-red text-lg inline-block">
          🚀 ابدأ الآن
        </Link>
      </div>

      <h2 className="text-2xl font-bold mb-6 text-center text-white">اختر المادة</h2>
      <div className="grid md:grid-cols-3 gap-5">
        {SUBJECTS.map((s) => (
          <Link key={s.id} href={`/subjects/${s.id}`} className="card block">
            <div className="text-4xl mb-3">📚</div>
            <h3 className="text-xl font-bold red-text mb-1">{s.name}</h3>
            <p className="text-gray-500 text-sm">{s.topics.length} موضوع</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
