import { NextResponse } from "next/server";

const FALLBACK_URL =
  "https://script.google.com/macros/s/AKfycbw0kZ1gtu-gR18v6SGYhCEXNZSEFBa4RkGC3i0EEC4ci9IsSuoDmripKFo9Ici8WQfv/exec";

function getCleanWebhookUrl() {
  const raw = process.env.PARTNER_SHEET_WEBHOOK_URL || "";
  const match = raw.match(/https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec/);
  return match ? match[0] : FALLBACK_URL;
}

async function sendToSheet(name: string, phone: string, address: string) {
  const res = await fetch(getCleanWebhookUrl(), {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ name, phone, address }),
    redirect: "follow",
  });
  const text = await res.text();
  return { ok: res.ok, status: res.status, detail: text.slice(0, 150) };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const rawPhone = String(body.phone || "").trim(); const phone = rawPhone.startsWith("+") ? "'" + rawPhone : rawPhone;
    const address = String(body.address || "").trim();
    if (!name || !phone) {
      return NextResponse.json({ ok: false, error: "Name ya phone missing hai" }, { status: 400 });
    }
    const result = await sendToSheet(name, phone, address || "Sardhana");
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 200 });
  }
}

export async function GET() {
  try {
    const result = await sendToSheet("Test Partner (AVN)", "'+91 9999999999", "Sardhana, Meerut");
    return NextResponse.json({
      ...result,
      message: result.ok ? "Test row Google Sheet mein save ho gayi!" : "Webhook check karein",
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 200 });
  }
}