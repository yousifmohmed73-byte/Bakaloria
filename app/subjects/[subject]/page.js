"use client";
import { useParams, useRouter } from "next/navigation";
import { getSubject } from "@/lib/subjects";
import { useAuth } from "@/components/AuthProvider";
import { useState } from "react";

export default function SubjectPage() {
  const { subject } = useParams();
  const s = getSubject(subject);
  const { user } = useAuth();
  const router = useRouter();
  const [selected, setSelected] = useState(null);
  const [words, setWords] = useState(3000);

  if (!s) return <p className="text-center mt-20">المادة غير موجودة</p>;

  const goGenerate = () => {
    if (!user) return router.push("/login");
    if (!selected) return alert("اختر موضوعاً أولاً");
    router.push(`/generate?subject=${s.id}&topic=${encodeURIComponent(selected)}&words=${words}`);
  };

  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-4xl font-black gold-text mb-8">{s.name}</h1>
      <div className="grid gap-3 mb-8">
        {s.topics.map((t, i) => (
          <button
            key={i}
            onClick={() => setSelected(t)}
            className={`glass p-4 text-right transition ${selected === t ? "border-[#D4AF37] bg-[#D4AF37]/10" : ""}`}
          >
            {i + 1}. {t}
          </button>
        ))}
      </div>

      <div className="glass p-6 space-y-4">
        <label className="block text-white/80">عدد الكلمات:</label>
        <div className="flex gap-3">
          {[3000, 4000, 5000].map((w) => (
            <button
              key={w}
              onClick={() => setWords(w)}
              className={`flex-1 py-3 rounded-xl transition ${words === w ? "btn-gold" : "glass"}`}
            >
              {w}
            </button>
          ))}
        </div>
        <button onClick={goGenerate} className="btn-gold w-full text-lg">متابعة</button>
      </div>
    </main>
  );
}
