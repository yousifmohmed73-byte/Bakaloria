import { NextResponse } from "next/server";

async function callGemini(prompt) {
  const key = process.env.GEMINI_API_KEY;
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 8192 },
      }),
    }
  );
  if (!res.ok) throw new Error("Gemini failed: " + res.status);
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";
}

async function callOpenAI(prompt) {
  const key = process.env.OPENAI_API_KEY;
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "أنت خبير في كتابة المشروعات البحثية المصرية." },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 8000,
    }),
  });
  if (!res.ok) throw new Error("OpenAI failed: " + res.status);
  const data = await res.json();
  return data?.choices?.[0]?.message?.content || "";
}

export async function POST(req) {
  try {
    const { prompt } = await req.json();
    let text = "";
    let provider = "gemini";

    try {
      text = await callGemini(prompt);
    } catch {
      provider = "openai";
      text = await callOpenAI(prompt);
    }

    if (!text) throw new Error("Empty response");
    return NextResponse.json({ text, provider });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
