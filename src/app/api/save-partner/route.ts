import { NextResponse } from "next/server";

const WEBHOOK_URL = process.env.PARTNER_SHEET_WEBHOOK_URL || "https://script.google.com/macros/s/AKfycbw0kZ1gtu-gR18v6SGYhCEXNZSEFBa4RkGC3i0EEC4ci9IsSuoDmripKFo9Ici8WQfv/exec";

async function sendToSheet(name: string, phone: string, address: string) {
  const res = await fetch(WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ name, phone, address }),
    redirect: "follow",
  });
  return res.ok;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const address = String(body.address || "").trim();
    if (!name || !phone) {
      return NextResponse.json({ ok: false, error: "Missing fields" }, { status: 400 });
    }
    const ok = await sendToSheet(name, phone, address || "Not specified");
    return NextResponse.json({ ok });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  if (searchParams.get("test") === "1") {
    const ok = await sendToSheet("Test Partner (AVN)", "+91 9999999999", "Sardhana, Meerut");
    return NextResponse.json({ ok, message: ok ? "Test row sent to Google Sheet" : "Failed" });
  }
  return NextResponse.json({ ok: true, status: "Partner sync active" });
}