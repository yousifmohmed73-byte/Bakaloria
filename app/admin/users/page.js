"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";

export default function Users() {
  const [list, setList] = useState([]);

  useEffect(() => {
    (async () => {
      const snap = await getDocs(collection(db, "users"));
      setList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    })();
  }, []);

  return (
    <main className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black gold-text mb-6">الطلاب</h1>
      <div className="space-y-3">
        {list.length === 0 && <p className="text-white/60">لا يوجد طلاب</p>}
        {list.map((u) => (
          <div key={u.id} className="glass p-4 flex justify-between items-center">
            <div>
              <p className="font-bold">{u.username}</p>
              <p className="text-sm text-white/70">النقاط: {u.points || 0}</p>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
