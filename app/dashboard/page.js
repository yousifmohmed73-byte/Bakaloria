"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { db } from "@/lib/firebase";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { SUBJECTS } from "@/lib/subjects";
import Link from "next/link";

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [researches, setResearches] = useState([]);
  const [freePerSubject, setFreePerSubject] = useState(3);

  useEffect(() => {
    (async () => {
      const st = await getDoc(doc(db, "settings", "global"));
      if (st.exists()) setFreePerSubject(st.data().freePerSubject ?? 3);
      if (user) {
        const snap = await getDocs(collection(db, "users", user.uid, "researches"));
        setResearches(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    })();
  }, [user]);

  if (!user) return <p className="text-center mt-20">يجب تسجيل الدخول أولاً</p>;

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black gold-text mb-2">حسابي</h1>
      <p className="text-white/70 mb-6">أهلاً {profile?.username} 👋</p>

      <div className="grid md:grid-cols-2 gap-4 mb-10">
        <div className="glass p-6">
          <p className="text-white/70 mb-2">💎 رصيد النقاط</p>
          <p className="text-5xl font-black gold-text">{profile?.points || 0}</p>
        </div>
        <div className="glass p-6">
          <p className="text-white/70 mb-2">📄 عدد الأبحاث</p>
          <p className="text-5xl font-black gold-text">{researches.length}</p>
        </div>
      </div>

      <h2 className="text-2xl font-bold mb-4">فرصك المجانية</h2>
      <div className="grid md:grid-cols-3 gap-4 mb-10">
        {SUBJECTS.map((s) => {
          const used = profile?.freeUsed?.[s.id] || 0;
          const left = Math.max(0, freePerSubject - used);
          return (
            <Link key={s.id} href={`/subjects/${s.id}`} className="glass p-4 hover:scale-105 transition">
              <p className="font-bold text-[#D4AF37] mb-1">{s.name}</p>
              <p className="text-sm text-white/70">متبقي: {left} فرصة</p>
            </Link>
          );
        })}
      </div>

      <h2 className="text-2xl font-bold mb-4">أبحاثي</h2>
      <div className="grid md:grid-cols-2 gap-4">
        {researches.length === 0 && <p className="text-white/60">لا توجد أبحاث بعد</p>}
        {researches.map((r) => (
          <div key={r.id} className="glass p-4">
            <p className="font-bold text-[#D4AF37]">{r.topic}</p>
            <p className="text-sm text-white/60">{r.subjectName} — {r.words} كلمة</p>
          </div>
        ))}
      </div>

      <div className="mt-10 text-center">
        <Link href="/subjects/arabic" className="btn-gold">ابدأ بحث جديد</Link>
      </div>
    </main>
  );
}
