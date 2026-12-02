"use client";
import { useEffect } from "react";

export default function PartnerSheetSync() {
  useEffect(() => {
    const handleCaptureClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest("button");
      if (!btn || !btn.innerText.includes("ID Save Karein")) return;

      const inputs = Array.from(document.querySelectorAll("input")).filter(
        (el) => el.offsetParent !== null && (el.type === "text" || el.type === "tel" || !el.type)
      );
      const textarea = Array.from(document.querySelectorAll("textarea")).find(
        (el) => el.offsetParent !== null
      );

      let name = "";
      let phone = "";
      let fallbackAddress = "";
      for (const inp of inputs) {
        const val = inp.value.trim();
        const ph = (inp.placeholder || "").toLowerCase();
        if (ph.includes("10-digit") || ph.includes("number") || inp.type === "tel" || /^\d{10}$/.test(val)) {
          phone = val.replace(/\D/g, "");
        } else if (!name && val) {
          name = val;
        } else if (val) {
          fallbackAddress = val;
        }
      }
      const address = textarea ? textarea.value.trim() : fallbackAddress;

      if (name && phone.length === 10 && address) {
        fetch("/api/save-partner", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, phone: "+91 " + phone, address }),
          keepalive: true,
        }).catch(() => {});
      }
    };

    document.addEventListener("click", handleCaptureClick, true);
    return () => document.removeEventListener("click", handleCaptureClick, true);
  }, []);

  return null;
}