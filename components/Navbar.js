"use client";
import Link from "next/link";
import { useAuth } from "./AuthProvider";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function Navbar() {
  const { user, profile } = useAuth();
  if (!user) return null;

  return (
    <nav className="sticky top-0 z-50 bg-black/80 backdrop-blur border-b border-gray-800 px-5 py-3 flex items-center justify-between">
      <Link href="/" className="text-xl font-black red-text">بكالوريا برو</Link>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-300">💎 {profile?.points || 0}</span>
        <Link href="/dashboard" className="text-sm text-gray-300 hover:text-red-500">حسابي</Link>
        <button onClick={() => signOut(auth)} className="btn-outline text-sm py-1.5 px-4">
          خروج
        </button>
      </div>
    </nav>
  );
}
