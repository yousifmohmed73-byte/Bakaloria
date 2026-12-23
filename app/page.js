export default function Home() {
  const subjects = [
    { id: "arabic", name: "اللغة العربية", topics: 10 },
    { id: "history", name: "التاريخ الوطني", topics: 10 },
    { id: "cs", name: "البرمجة والذكاء الاصطناعي", topics: 10 },
    { id: "math", name: "الرياضيات", topics: 10 },
    { id: "physics", name: "الفيزياء", topics: 6 },
    { id: "english", name: "اللغة الإنجليزية", topics: 10 },
  ];

  return (
    <main className="px-4 py-16 max-w-6xl mx-auto">
      <section className="text-center mb-20">
        <h1 className="text-5xl md:text-7xl font-black gold-text mb-6">
          بكالوريا برو
        </h1>
        <p className="text-xl text-white/70 max-w-2xl mx-auto mb-10">
          منصة ذكية لإنشاء مشروعات بحثية للصف الثاني الثانوي بنفس مواصفات وزارة التربية والتعليم.
        </p>
        <div className="flex gap-4 justify-center">
          <a href="/register" className="btn-gold text-lg">ابدأ الآن</a>
          <a href="/subjects/arabic" className="glass px-6 py-3 rounded-xl text-white/80 hover:text-[#D4AF37]">تصفح المواد</a>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-6">
        {subjects.map((s) => (
          <a key={s.id} href={`/subjects/${s.id}`} className="glass p-6 hover:scale-105 transition block">
            <div className="text-4xl mb-3">📚</div>
            <h3 className="text-xl font-bold text-[#D4AF37] mb-2">{s.name}</h3>
            <p className="text-white/60 text-sm">{s.topics} موضوع</p>
          </a>
        ))}
      </section>
    </main>
  );
}
