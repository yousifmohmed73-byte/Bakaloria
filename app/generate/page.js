"use client";
import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { getSubject } from "@/lib/subjects";
import { useAuth } from "@/components/AuthProvider";
import { buildResearchPrompt } from "@/lib/prompts";
import { doc, getDoc, updateDoc, increment, collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { exportResearchToWord } from "@/lib/wordExport";

function GenerateInner() {
  const params = useSearchParams();
  const router = useRouter();
  const { user, profile } = useAuth();

  const subjectId = params.get("subject");
  const topic = params.get("topic");
  const words = Number(params.get("words") || 3000);
  const subject = getSubject(subjectId);

  const [teamCount, setTeamCount] = useState(3);
  const [team, setTeam] = useState(["", "", ""]);
  const [supervisor, setSupervisor] = useState("");
  const [school, setSchool] = useState("");
  const [startDate, setStartDate] = useState(new Date().toLocaleDateString("ar-EG"));
  const [groupName, setGroupName] = useState("");

  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const updateTeamCount = (n) => {
    setTeamCount(n);
    setTeam(Array(n).fill("").map((_, i) => team[i] || ""));
  };

  const handleGenerate = async () => {
    console.log("🔥 الزر اشتغل");
    setError("");
    setProgress("بدأ التوليد...");

    try {
      console.log("user:", user);
      console.log("subject:", subject);
      console.log("topic:", topic);

      if (!user) {
        setError("يجب تسجيل الدخول");
        return;
      }
      if (!subject) {
        setError("المادة غير موجودة");
        return;
      }
      if (!topic) {
        setError("الموضوع غير موجود");
        return;
      }

      // 1) هل مسموح؟
      const settingsSnap = await getDoc(doc(db, "settings", "global"));
      const settings = settingsSnap.exists()
        ? settingsSnap.data()
        : { freeEnabled: true, paidEnabled: true, freePerSubject: 3 };
      const used = profile?.freeUsed?.[subjectId] || 0;

      console.log("settings:", settings, "used:", used);

      let allowType = "";
      if (settings.freeEnabled && used < settings.freePerSubject) allowType = "free";
      else if (settings.paidEnabled && (profile?.points || 0) > 0) allowType = "paid";
      else if (!settings.paidEnabled) {
        setError("النظام المدفوع متوقف حالياً");
        return;
      } else {
        router.push("/pay");
        return;
      }

      console.log("allowType:", allowType);

      // 2) البرومبت
      setProgress("جاري تجهيز البرومبت...");
      const prompt = buildResearchPrompt({
        subjectName: subject.name,
        topic,
        words,
        team: team.filter(Boolean),
        school,
        supervisor,
        startDate,
        groupName,
      });
      console.log("prompt:", prompt);

      // 3) طلب التوليد
      setLoading(true);
      setProgress("جاري توليد البحث... (قد يستغرق دقيقة)");
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      console.log("res status:", res.status);
      const data = await res.json();
      console.log("data:", data);

      if (!res.ok) throw new Error(data.error || "فشل التوليد");

      // 4) حفظ البحث
      const researchRef = await addDoc(collection(db, "users", user.uid, "researches"), {
        subjectId,
        subjectName: subject.name,
        topic,
        words,
        team: team.filter(Boolean),
        supervisor,
        school,
        startDate,
        groupName,
        content: data.text,
        provider: data.provider,
        createdAt: serverTimestamp(),
      });
      console.log("research saved:", researchRef.id);

      // 5) خصم الفرصة
      const updates = {};
      if (allowType === "free") {
        updates[`freeUsed.${subjectId}`] = used + 1;
      } else {
        updates.points = increment(-1);
      }
      await updateDoc(doc(db, "users", user.uid), updates);
      console.log("user updated");

      // 6) عرض النتيجة
      setResult({
        id: researchRef.id,
        content: data.text,
        topic,
        subjectName: subject.name,
        team: team.filter(Boolean),
        supervisor,
        school,
        startDate,
        groupName,
      });
      setProgress("");
    } catch (err) {
      console.error("err:", err);
      setError("خطأ: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <p className="text-center mt-20 text-white">يجب تسجيل الدخول أولاً</p>;

  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black red-text mb-2">{subject?.name}</h1>
      <p className="text-gray-400 mb-8">{topic} — {words} كلمة</p>

      {!result && (
        <div className="card space-y-5">
          <h3 className="text-xl font-bold red-text">بيانات الفريق</h3>
          <div>
            <label className="block mb-2 text-gray-300">عدد أفراد المجموعة:</label>
            <div className="flex gap-2">
              {[3, 4, 5, 6].map((n) => (
                <button key={n} onClick={() => updateTeamCount(n)} className={`flex-1 py-2 rounded-lg transition ${teamCount === n ? "btn-red" : "btn-outline"}`}>{n}</button>
              ))}
            </div>
          </div>
          {team.map((v, i) => (
            <input key={i} placeholder={`الطالب ${i + 1}`} value={v} onChange={(e) => { const t = [...team]; t[i] = e.target.value; setTeam(t); }} />
          ))}
          <input placeholder="اسم المعلم / المشرف" value={supervisor} onChange={(e) => setSupervisor(e.target.value)} />
          <input placeholder="المدرسة والإدارة التعليمية" value={school} onChange={(e) => setSchool(e.target.value)} />
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          <input placeholder="اسم المجموعة (اختياري)" value={groupName} onChange={(e) => setGroupName(e.target.value)} />

          {error && <p className="text-red-500 font-bold p-3 bg-red-900/30 rounded-lg">⚠️ {error}</p>}
          <button onClick={handleGenerate} disabled={loading} className="btn-red w-full text-lg disabled:opacity-50">
            {loading ? "⏳ جاري التوليد..." : "🚀 توليد البحث"}
          </button>
          {progress && <p className="text-center text-red-400 animate-pulse">{progress}</p>}
        </div>
      )}

      {result && (
        <div className="card">
          <h2 className="text-2xl font-bold red-text mb-4">✅ تم توليد البحث</h2>
          <div className="bg-white text-black p-6 rounded-lg max-h-[70vh] overflow-y-auto whitespace-pre-wrap">
            {result.content}
          </div>
          <div className="flex gap-3 mt-6">
            <button onClick={() => exportResearchToWord(result)} className="btn-red flex-1">⬇️ تحميل Word</button>
            <button onClick={() => { navigator.clipboard.writeText(result.content); alert("تم النسخ"); }} className="btn-outline flex-1 py-3">📋 نسخ</button>
          </div>
        </div>
      )}
    </main>
  );
}

export default function Generate() {
  return <Suspense fallback={<p className="text-center mt-20 text-white">جاري التحميل...</p>}><GenerateInner /></Suspense>;
}
