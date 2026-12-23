import { NextResponse } from "next/server";

async function callGemini(prompt, model = "gemini-2.0-flash") {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY مش موجود");
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 8192 },
      }),
    }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error("Gemini " + model + " failed: " + res.status + " " + errText);
  }
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";
}

export async function POST(req) {
  try {
    const { prompt } = await req.json();

    // جرّب Gemini 2.0 الأول
    try {
      const text = await callGemini(prompt, "gemini-2.0-flash");
      if (text) return NextResponse.json({ text, provider: "gemini-2.0" });
    } catch (e) {
      console.error("2.0 failed:", e.message);
    }

    // لو فشل، جرّب Gemini 1.5
    try {
      const text = await callGemini(prompt, "gemini-1.5-flash");
      if (text) return NextResponse.json({ text, provider: "gemini-1.5" });
    } catch (e) {
      console.error("1.5 failed:", e.message);
    }

    throw new Error("Gemini مش راضي يرد — استنى دقيقة وجرب تاني");
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
