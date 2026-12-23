"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";
import { db, storage } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp, getDocs } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export default function Pay() {
  const { user } = useAuth();
  const [packageId, setPackageId] = useState("single");
  const [senderNumber, setSenderNumber] = useState("");
  const [image, setImage] = useState(null);
  const [packages, setPackages] = useState([{ id: "single", name: "بحث واحد", price: 20, points: 1 }]);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    (async () => {
      const snap = await getDocs(collection(db, "packages"));
      if (!snap.empty) {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setPackages(list);
        setPackageId(list[0].id);
      }
    })();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return alert("سجل الدخول أولاً");
    if (!senderNumber || !image) return alert("املأ كل البيانات");
    setLoading(true);
    try {
      const storageRef = ref(storage, `payments/${user.uid}_${Date.now()}_${image.name}`);
      await uploadBytes(storageRef, image);
      const url = await getDownloadURL(storageRef);

      const pkg = packages.find((p) => p.id === packageId);
      await addDoc(collection(db, "payments"), {
        uid: user.uid,
        username: user.email,
        packageId,
        packageName: pkg.name,
        amount: pkg.price,
        points: pkg.points,
        senderNumber,
        proofUrl: url,
        status: "pending",
        createdAt: serverTimestamp(),
      });
      setDone(true);
    } catch (err) {
      alert("حدث خطأ: " + err.message);
    }
    setLoading(false);
  };

  return (
    <main className="max-w-xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black gold-text mb-6 text-center">الدفع عبر فودافون كاش</h1>

      {done ? (
        <div className="glass p-8 text-center">
          <p className="text-2xl mb-4">✅ تم إرسال طلبك</p>
          <p className="text-white/70">سيتم مراجعته وإضافة النقاط قريباً.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="glass p-6 space-y-5">
          <div className="bg-black/40 p-4 rounded-xl text-center">
            <p className="text-white/70 mb-2">حوّل على رقم فودافون كاش:</p>
            <p className="text-3xl font-black gold-text" dir="ltr">01035649512</p>
          </div>

          <div>
            <label className="block mb-2">اختر الباقة:</label>
            {packages.map((p) => (
              <button
                type="button"
                key={p.id}
                onClick={() => setPackageId(p.id)}
                className={`w-full mb-2 p-4 rounded-xl text-right transition ${packageId === p.id ? "btn-gold" : "glass"}`}
              >
                {p.name} — {p.price} جنيه ({p.points} نقطة)
              </button>
            ))}
          </div>

          <input placeholder="رقم المحوّل (اللي حوّلت منه)" value={senderNumber} onChange={(e) => setSenderNumber(e.target.value)} required />
          <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])} required />
          <button className="btn-gold w-full" disabled={loading}>
            {loading ? "جاري الإرسال..." : "إرسال طلب الدفع"}
          </button>
        </form>
      )}
    </main>
  );
}
