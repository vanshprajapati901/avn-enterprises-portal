"use client";
import { useEffect } from "react";

const WEBHOOK_URL =
  "https://script.google.com/macros/s/AKfycbw0kZ1gtu-gR18v6SGYhCEXNZSEFBa4RkGC3i0EEC4ci9IsSuoDmripKFo9Ici8WQfv/exec";

let lastSignature = "";
let lastTimestamp = 0;

function showToast(text: string, isError = false) {
  if (typeof document === "undefined") return;
  const old = document.getElementById("avn-sheet-toast");
  if (old) old.remove();
  const el = document.createElement("div");
  el.id = "avn-sheet-toast";
  el.textContent = text;
  el.style.cssText = `position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:99999;padding:10px 18px;border-radius:9999px;font-size:13px;font-weight:700;color:#fff;background:${
    isError ? "#dc2626" : "#16a34a"
  };box-shadow:0 8px 24px rgba(0,0,0,0.35);pointer-events:none;white-space:nowrap;`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 4000);
}

async function syncPartnerToSheet(name: string, digits: string, address: string) {
  const sig = `${name.toLowerCase()}|${digits}|${address.toLowerCase()}`;
  const now = Date.now();
  if (sig === lastSignature && now - lastTimestamp < 8000) return;
  lastSignature = sig;
  lastTimestamp = now;

  const payload = JSON.stringify({
    name,
    phone: "'+91 " + digits,
    address: address || "Sardhana",
  });

  try {
    await fetch(WEBHOOK_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: payload,
      keepalive: true,
    });
    showToast("✓ Partner ID Sheet mein save ho gayi");
  } catch {
    fetch("/api/save-partner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  }
}

export default function PartnerSheetSync() {
  useEffect(() => {
    const attachLogoutButton = () => {
      if (document.getElementById("avn-logout-btn")) return;
      const buttons = Array.from(document.querySelectorAll("button"));
      const editBtn = buttons.find((b) => (b.innerText || "").trim().includes("Edit ID"));
      if (!editBtn || !editBtn.parentElement) return;

      const wrapper = document.createElement("div");
      wrapper.id = "avn-id-actions";
      wrapper.style.cssText = "display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex-shrink:0;";

      editBtn.parentElement.insertBefore(wrapper, editBtn);
      wrapper.appendChild(editBtn);

      const logoutBtn = document.createElement("button");
      logoutBtn.id = "avn-logout-btn";
      logoutBtn.type = "button";
      logoutBtn.innerHTML = "&#x21AA; Log Out";
      logoutBtn.style.cssText =
        "background:#fee2e2;color:#dc2626;border:1px solid #fca5a5;border-radius:9999px;padding:5px 12px;font-size:12px;font-weight:700;cursor:pointer;line-height:1.2;";
      logoutBtn.onclick = () => {
        if (window.confirm("Kya aap is Partner ID se Log Out karna chahte hain?")) {
          localStorage.clear();
          sessionStorage.clear();
          window.location.href = "/";
        }
      };
      wrapper.appendChild(logoutBtn);
    };

    attachLogoutButton();
    const observer = new MutationObserver(() => attachLogoutButton());
    observer.observe(document.body, { childList: true, subtree: true });

    const origSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key: string, value: string) {
      origSetItem.call(this, key, value);
      try {
        if (this === window.localStorage && typeof value === "string" && value.trim().startsWith("{")) {
          const obj = JSON.parse(value);
          const rawName = obj.name || obj.partnerName || obj.shopName || obj.customerName || "";
          const rawPhone = String(obj.phone || obj.mobile || obj.partnerPhone || obj.whatsapp || obj.number || "");
          const rawAddr = obj.address || obj.deliveryAddress || obj.partnerAddress || obj.city || "";
          const digits = rawPhone.replace(/\D/g, "").slice(-10);
          if (rawName && digits.length === 10) {
            syncPartnerToSheet(String(rawName).trim(), digits, String(rawAddr || "Sardhana").trim());
          }
        }
      } catch {}
    };

    const extractFromScope = (scope: ParentNode) => {
      const inputs = Array.from(scope.querySelectorAll("input")).filter(
        (el) => !["hidden", "checkbox", "radio", "file"].includes(el.type) && getComputedStyle(el).display !== "none"
      );
      const textarea = Array.from(scope.querySelectorAll("textarea")).find(
        (el) => getComputedStyle(el).display !== "none"
      );

      let name = "";
      let digits = "";
      let extraAddr = "";

      for (const inp of inputs) {
        const val = inp.value.trim();
        if (!val) continue;
        const ph = (inp.placeholder || "").toLowerCase();
        const onlyDigits = val.replace(/\D/g, "");
        if (
          ph.includes("10-digit") ||
          ph.includes("mobile") ||
          ph.includes("phone") ||
          ph.includes("number") ||
          inp.type === "tel" ||
          (onlyDigits.length >= 10 && onlyDigits.length <= 13 && !/[a-zA-Z]/.test(val))
        ) {
          digits = onlyDigits.slice(-10);
        } else if (!name) {
          name = val;
        } else if (!extraAddr) {
          extraAddr = val;
        }
      }

      const address = (textarea ? textarea.value.trim() : "") || extraAddr || "Sardhana";
      if (name && digits.length === 10) {
        syncPartnerToSheet(name, digits, address);
      }
    };

    const handleCaptureClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest("button");
      if (!btn) return;
      const label = (btn.innerText || btn.textContent || "").toLowerCase();
      if (!label.includes("id save") && !label.includes("save karein")) return;
      const scope = btn.closest("form, [role='dialog'], .fixed") || document.body;
      extractFromScope(scope);
    };

    const handleFormSubmit = (e: Event) => {
      const form = e.target as HTMLFormElement | null;
      if (form) extractFromScope(form);
    };

    document.addEventListener("click", handleCaptureClick, true);
    document.addEventListener("submit", handleFormSubmit, true);

    return () => {
      observer.disconnect();
      Storage.prototype.setItem = origSetItem;
      document.removeEventListener("click", handleCaptureClick, true);
      document.removeEventListener("submit", handleFormSubmit, true);
    };
  }, []);

  return null;
}