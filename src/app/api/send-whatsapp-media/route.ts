import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const rawPhone = (formData.get("phone") as string) || "";
    const caption = (formData.get("caption") as string) || "";
    const files = formData.getAll("files") as File[];

    const digits = rawPhone.replace(/\D/g, "");
    const formattedPhone =
      digits.length === 10
        ? `91${digits}`
        : digits.startsWith("0") && digits.length === 11
        ? `91${digits.slice(1)}`
        : digits;

    const idInstance = process.env.GREEN_API_ID_INSTANCE;
    const apiToken = process.env.GREEN_API_TOKEN;
    const mediaUrl = process.env.GREEN_API_MEDIA_URL || "https://7107.api.greenapi.com";

    if (!formattedPhone || formattedPhone.length < 10) {
      return NextResponse.json(
        { error: "Sahi 10-digit WhatsApp number enter karein." },
        { status: 400 }
      );
    }

    if (!idInstance || !apiToken) {
      return NextResponse.json(
        { error: "Green-API credentials (.env.local) missing hain." },
        { status: 400 }
      );
    }

    const chatId = `${formattedPhone}@c.us`;

    // Agar files attached hain toh har file (Photo + Video) send karein; pehli file ke saath full message caption jayega
    if (files.length > 0) {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const outbound = new FormData();
        outbound.append("chatId", chatId);
        outbound.append("file", file, file.name);
        outbound.append("fileName", file.name);
        if (i === 0 && caption) {
          outbound.append("caption", caption);
        }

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
            { error: data?.message || `${file.name} send nahi ho paya.` },
            { status: 502 }
          );
        }
      }

      return NextResponse.json({ success: true, sentFiles: files.length });
    }

    // Sirf text message bhejne ke liye fallback
    const res = await fetch(
      `${mediaUrl}/waInstance${idInstance}/sendMessage/${apiToken}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId, message: caption }),
      }
    );

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.message || "Message send fail ho gaya." },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true, sentFiles: 0 });
  } catch (err) {
    console.error("WhatsApp Media Outreach Error:", err);
    return NextResponse.json(
      { error: "Server error while sending WhatsApp media." },
      { status: 500 }
    );
  }
}