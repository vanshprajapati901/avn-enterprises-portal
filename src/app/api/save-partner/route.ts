import { NextResponse } from "next/server";

const FALLBACK_URL =
  "https://script.google.com/macros/s/AKfycbw0kZ1gtu-gR18v6SGYhCEXNZSEFBa4RkGC3i0EEC4ci9IsSuoDmripKFo9Ici8WQfv/exec";

function getCleanWebhookUrl() {
  const raw = process.env.PARTNER_SHEET_WEBHOOK_URL || "";
  const match = raw.match(/https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec/);
  return match ? match[0] : FALLBACK_URL;
}

async function sendToSheet(payload: Record<string, unknown>) {
  const res = await fetch(getCleanWebhookUrl(), {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
    redirect: "follow",
  });
  const text = await res.text();
  return { ok: res.ok, status: res.status, detail: text.slice(0, 150) };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const action = String(body.action || "register").trim();
    const name = String(body.name || "").trim();
    const rawPhone = String(body.phone || "").trim();
    const phone = rawPhone.startsWith("+") ? "'" + rawPhone : rawPhone;
    const address = String(body.address || "").trim();
    const orderAmount = Number(body.orderAmount || body.amount || 0);

    if (!name && !phone) {
      return NextResponse.json({ ok: false, error: "Name ya phone missing hai" }, { status: 400 });
    }
    const result = await sendToSheet({
      action,
      name,
      phone,
      address: address || "Sardhana",
      orderAmount: isNaN(orderAmount) ? 0 : orderAmount,
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 200 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, status: "Partner & Order sync active" });
}