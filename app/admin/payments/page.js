"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, updateDoc, doc, increment } from "firebase/firestore";

export default function Payments() {
  const [list, setList] = useState([]);

  const load = async () => {
    const snap = await getDocs(collection(db, "payments"));
    setList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  };

  useEffect(() => { load(); }, []);

  const approve = async (p) => {
    await updateDoc(doc(db, "payments", p.id), { status: "approved" });
    await updateDoc(doc(db, "users", p.uid), { points: increment(p.points) });
    load();
  };

  const reject = async (p) => {
    await updateDoc(doc(db, "payments", p.id), { status: "rejected" });
    load();
  };

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black gold-text mb-6">طلبات الدفع</h1>
      <div className="space-y-4">
        {list.length === 0 && <p className="text-white/60">لا توجد طلبات</p>}
        {list.map((p) => (
          <div key={p.id} className="glass p-5 flex justify-between items-center flex-wrap gap-4">
            <div>
              <p className="font-bold">{p.username}</p>
              <p className="text-sm text-white/70">الباقة: {p.packageName} — {p.amount} جنيه</p>
              <p className="text-sm text-white/70">رقم المحوّل: {p.senderNumber}</p>
              <p className="text-sm">الحالة: {p.status}</p>
            </div>
            <div className="flex gap-3">
              {p.proofUrl && <a href={p.proofUrl} target="_blank" className="btn-gold text-sm">صورة التحويل</a>}
              {p.status === "pending" && (
                <>
                  <button onClick={() => approve(p)} className="bg-green-600 px-4 py-2 rounded-xl font-bold">قبول</button>
                  <button onClick={() => reject(p)} className="bg-red-600 px-4 py-2 rounded-xl font-bold">رفض</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
