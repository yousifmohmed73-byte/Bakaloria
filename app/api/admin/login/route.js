import { NextResponse } from "next/server";
import crypto from "crypto";
import { createSessionToken } from "@/lib/adminAuth";

export async function POST(req) {
  const { username, password } = await req.json();

  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedHash = process.env.ADMIN_PASSWORD_HASH;

  const givenHash = crypto.createHash("sha256").update(password || "").digest("hex");

  if (username !== expectedUser || givenHash !== expectedHash) {
    return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 401 });
  }

  const token = createSessionToken(username);
  const res = NextResponse.json({ ok: true });
  res.cookies.set("admin_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 8,
    path: "/",
  });
  return res;
}
