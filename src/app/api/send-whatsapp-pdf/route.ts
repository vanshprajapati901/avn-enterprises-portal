import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const caption = (formData.get("caption") as string) || "Naya B2B Order PDF";

    const idInstance = process.env.GREEN_API_ID_INSTANCE;
    const apiToken = process.env.GREEN_API_TOKEN;
    const mediaUrl = process.env.GREEN_API_MEDIA_URL || "https://7107.api.greenapi.com";

    if (!file || !idInstance || !apiToken) {
      return NextResponse.json(
        { error: "PDF file ya Green-API credentials (.env.local) missing hain." },
        { status: 400 }
      );
    }

    const outbound = new FormData();
    outbound.append("chatId", "917417362273@c.us");
    outbound.append("file", file, file.name);
    outbound.append("fileName", file.name);
    outbound.append("caption", caption);

    const res = await fetch(
      `${mediaUrl}/waInstance${idInstance}/sendFileByUpload/${apiToken}`,
      {
        method: "POST",
        body: outbound,
      }
    );

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.message || "Green-API se PDF send fail ho gaya." },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error("WhatsApp PDF Error:", err);
    return NextResponse.json({ error: "Server error while sending PDF." }, { status: 500 });
  }
}