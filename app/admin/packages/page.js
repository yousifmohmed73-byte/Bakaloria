"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, addDoc, deleteDoc, doc } from "firebase/firestore";

export default function Packages() {
  const [list, setList] = useState([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState(20);
  const [points, setPoints] = useState(1);

  const load = async () => {
    const snap = await getDocs(collection(db, "packages"));
    setList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  };

  useEffect(() => { load(); }, []);

  const add = async () => {
    if (!name) return;
    await addDoc(collection(db, "packages"), { name, price: Number(price), points: Number(points) });
    setName(""); setPrice(20); setPoints(1);
    load();
  };

  const remove = async (id) => {
    await deleteDoc(doc(db, "packages", id));
    load();
  };

  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black gold-text mb-6">الباقات والأسعار</h1>
      <div className="glass p-6 mb-6 space-y-3">
        <input placeholder="اسم الباقة" value={name} onChange={(e) => setName(e.target.value)} />
        <input type="number" placeholder="السعر" value={price} onChange={(e) => setPrice(e.target.value)} />
        <input type="number" placeholder="عدد النقاط" value={points} onChange={(e) => setPoints(e.target.value)} />
        <button onClick={add} className="btn-gold w-full">إضافة باقة</button>
      </div>
      <div className="space-y-3">
        {list.map((p) => (
          <div key={p.id} className="glass p-4 flex justify-between items-center">
            <span>{p.name} — {p.price} جنيه ({p.points} نقطة)</span>
            <button onClick={() => remove(p.id)} className="text-red-400">حذف</button>
          </div>
        ))}
      </div>
    </main>
  );
}
