"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { db } from "@/lib/firebase";
import { collection, getDocs, getDoc, doc, setDoc } from "firebase/firestore";

export default function AdminHome() {
  const [stats, setStats] = useState({ users: 0, researches: 0, payments: 0, visitors: 0 });
  const [settings, setSettings] = useState({ freeEnabled: true, paidEnabled: true, freePerSubject: 3 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const u = await getDocs(collection(db, "users"));
      let resCount = 0;
      for (const d of u.docs) {
        const rs = await getDocs(collection(db, "users", d.id, "researches"));
        resCount += rs.size;
      }
      const pays = await getDocs(collection(db, "payments"));
      const pending = pays.docs.filter((p) => p.data().status === "pending").length;
      const st = await getDoc(doc(db, "settings", "global"));
      const statsDoc = await getDoc(doc(db, "stats", "visitors"));

      setStats({
        users: u.size,
        researches: resCount,
        payments: pending,
        visitors: statsDoc.exists() ? statsDoc.data().count : 0,
      });

      if (st.exists()) setSettings(st.data());
      setLoading(false);
    })();
  }, []);

  const toggle = async (key) => {
    const updated = { ...settings, [key]: !settings[key] };
    setSettings(updated);
    await setDoc(doc(db, "settings", "global"), updated, { merge: true });
  };

  const changeFree = async (n) => {
    const updated = { ...settings, freePerSubject: n };
    setSettings(updated);
    await setDoc(doc(db, "settings", "global"), updated, { merge: true });
  };

  if (loading) return <p className="text-center mt-20">جاري التحميل...</p>;

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-4xl font-black gold-text mb-8">لوحة التحكم</h1>

      <div className="grid md:grid-cols-4 gap-4 mb-10">
        <div className="glass p-6"><p className="text-white/70">👥 الطلاب</p><p className="text-4xl font-black gold-text">{stats.users}</p></div>
        <div className="glass p-6"><p className="text-white/70">📄 الأبحاث</p><p className="text-4xl font-black gold-text">{stats.researches}</p></div>
        <div className="glass p-6"><p className="text-white/70">💰 طلبات دفع</p><p className="text-4xl font-black gold-text">{stats.payments}</p></div>
        <div className="glass p-6"><p className="text-white/70">🌐 الزوار</p><p className="text-4xl font-black gold-text">{stats.visitors}</p></div>
      </div>

      <div className="glass p-6 mb-6">
        <h3 className="text-xl font-bold text-[#D4AF37] mb-4">⚙️ التحكم في النظام</h3>
        <div className="flex gap-4 flex-wrap items-center">
          <button onClick={() => toggle("freeEnabled")} className={`px-6 py-3 rounded-xl font-bold ${settings.freeEnabled ? "bg-green-600" : "bg-red-600"}`}>
            المجاني: {settings.freeEnabled ? "مفتوح ✅" : "مغلق ❌"}
          </button>
          <button onClick={() => toggle("paidEnabled")} className={`px-6 py-3 rounded-xl font-bold ${settings.paidEnabled ? "bg-green-600" : "bg-red-600"}`}>
            المدفوع: {settings.paidEnabled ? "مفتوح ✅" : "مغلق ❌"}
          </button>
          <div className="flex items-center gap-2">
            <span>الفرص المجانية لكل مادة:</span>
            <input type="number" value={settings.freePerSubject} onChange={(e) => changeFree(Number(e.target.value))} className="w-20 text-center" />
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Link href="/admin/payments" className="glass p-6 text-center hover:scale-105 transition">
          <p className="text-4xl mb-2">💳</p>
          <p className="font-bold">طلبات الدفع</p>
        </Link>
        <Link href="/admin/packages" className="glass p-6 text-center hover:scale-105 transition">
          <p className="text-4xl mb-2">📦</p>
          <p className="font-bold">الباقات والأسعار</p>
        </Link>
        <Link href="/admin/users" className="glass p-6 text-center hover:scale-105 transition">
          <p className="text-4xl mb-2">👥</p>
          <p className="font-bold">الطلاب</p>
        </Link>
      </div>
    </main>
  );
}
