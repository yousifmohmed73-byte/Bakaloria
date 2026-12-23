"use client";
import Link from "next/link";
import { useAuth } from "./AuthProvider";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function Navbar() {
  const { user, profile } = useAuth();

  return (
    <nav className="sticky top-0 z-50 glass mx-3 mt-3 px-5 py-3 flex items-center justify-between">
      <Link href="/" className="text-2xl font-black gold-text">بكالوريا برو</Link>
      <div className="flex items-center gap-4">
        {user ? (
          <>
            <Link href="/dashboard" className="text-white/80 hover:text-[#D4AF37]">حسابي</Link>
            <span className="text-[#D4AF37] font-bold">💎 {profile?.points || 0}</span>
            <button onClick={() => signOut(auth)} className="btn-gold text-sm">خروج</button>
          </>
        ) : (
          <>
            <Link href="/login" className="text-white/80 hover:text-[#D4AF37]">دخول</Link>
            <Link href="/register" className="btn-gold text-sm">تسجيل</Link>
          </>
        )}
      </div>
    </nav>
  );
}
