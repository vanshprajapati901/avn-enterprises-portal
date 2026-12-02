"use client";
import { useEffect } from "react";

const WEBHOOK_URL =
  "https://script.google.com/macros/s/AKfycbx8L48d_BCgRfHhC9HCEX7e6YntWHsjA2zRU52TjQDreAQiLQUbp1SDYBCPDiIhfHBT/exec";

const phoneOwnerCache: Record<string, string> = {};
let lastRegSig = "";
let lastRegTime = 0;
let lastOrderSig = "";
let lastOrderTime = 0;

function showToast(text: string, isError = false) {
  if (typeof document === "undefined") return;
  const old = document.getElementById("avn-sheet-toast");
  if (old) old.remove();
  const el = document.createElement("div");
  el.id = "avn-sheet-toast";
  el.textContent = text;
  el.style.cssText = `position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:99999;padding:10px 18px;border-radius:9999px;font-size:13px;font-weight:700;color:#fff;background:${
    isError ? "#dc2626" : "#16a34a"
  };box-shadow:0 8px 24px rgba(0,0,0,0.35);pointer-events:none;max-width:92vw;text-align:center;`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 4500);
}

async function checkPhoneOwner(digits: string): Promise<string> {
  if (digits.length !== 10) return "";
  if (phoneOwnerCache[digits] !== undefined) return phoneOwnerCache[digits];
  try {
    const res = await fetch("/api/save-partner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "check", phone: digits }),
    });
    const data = await res.json();
    const owner = data?.exists && data?.existingName ? String(data.existingName).trim() : "";
    phoneOwnerCache[digits] = owner;
    return owner;
  } catch {
    return "";
  }
}

function getSavedPartner() {
  let name = "";
  let digits = "";
  let address = "";
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      const val = localStorage.getItem(k) || "";
      if (!val.trim().startsWith("{")) continue;
      const obj = JSON.parse(val);
      const rawPhone = String(obj.phone || obj.mobile || obj.partnerPhone || obj.whatsapp || obj.number || "");
      const d = rawPhone.replace(/\D/g, "").slice(-10);
      const n = String(obj.name || obj.partnerName || obj.shopName || obj.customerName || "").trim();
      const a = String(obj.address || obj.deliveryAddress || obj.partnerAddress || obj.city || "").trim();
      if (d.length === 10) {
        digits = d;
        if (n) name = n;
        if (a) address = a;
        break;
      }
    }
  } catch {}
  return { name, digits, address: address || "Sardhana" };
}

function extractRupeeAmount(text: string): number {
  const totalRegex = /(?:grand\s*total|total\s*amount|net\s*total|payable|bill\s*amount|total)[^0-9₹]{0,15}(?:₹|rs\.?|inr)?\s*([0-9][0-9,]*(?:\.[0-9]+)?)/gi;
  let bestTotal = 0;
  for (const m of Array.from(text.matchAll(totalRegex))) {
    const num = Number((m[1] || "").replace(/,/g, ""));
    if (!isNaN(num) && num > bestTotal && num < 10000000) bestTotal = num;
  }
  if (bestTotal > 0) return bestTotal;

  const rupeeRegex = /(?:₹|rs\.?|inr)\s*([0-9][0-9,]*(?:\.[0-9]+)?)/gi;
  let maxVal = 0;
  for (const m of Array.from(text.matchAll(rupeeRegex))) {
    const num = Number((m[1] || "").replace(/,/g, ""));
    if (!isNaN(num) && num > maxVal && num < 10000000) maxVal = num;
  }
  return maxVal;
}

async function sendPayload(payload: Record<string, unknown>, toastMsg: string) {
  const bodyStr = JSON.stringify(payload);
  try {
    const res = await fetch("/api/save-partner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: bodyStr,
      keepalive: true,
    });
    const data = await res.json();
    if (data?.duplicate && data?.existingName) {
      showToast(`⚠ Yeh number pehle se "${data.existingName}" ke naam se registered hai`, true);
      return;
    }
    showToast(toastMsg);
  } catch {
    fetch(WEBHOOK_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: bodyStr,
      keepalive: true,
    }).catch(() => {});
    showToast(toastMsg);
  }
}

async function syncRegister(name: string, digits: string, address: string) {
  const existingOwner = await checkPhoneOwner(digits);
  if (existingOwner && existingOwner.toLowerCase() !== name.toLowerCase()) {
    showToast(`⚠ Yeh number pehle se "${existingOwner}" ke naam se registered hai`, true);
    return;
  }

  const sig = `${name.toLowerCase()}|${digits}|${address.toLowerCase()}`;
  const now = Date.now();
  if (sig === lastRegSig && now - lastRegTime < 8000) return;
  lastRegSig = sig;
  lastRegTime = now;
  phoneOwnerCache[digits] = name;

  await sendPayload(
    {
      action: "register",
      name,
      phone: "'+91 " + digits,
      address: address || "Sardhana",
    },
    "✓ Partner ID Sheet mein save ho gayi"
  );
}

async function syncOrder(amount: number, overridePartner?: { name?: string; digits?: string; address?: string }) {
  if (!amount || amount <= 0) return;
  const saved = getSavedPartner();
  const digits = overridePartner?.digits || saved.digits;
  const name = overridePartner?.name || saved.name || "Customer";
  const address = overridePartner?.address || saved.address || "Sardhana";
  if (!digits || digits.length !== 10) return;

  const sig = `${digits}|${amount}`;
  const now = Date.now();
  if (sig === lastOrderSig && now - lastOrderTime < 10000) return;
  lastOrderSig = sig;
  lastOrderTime = now;

  await sendPayload(
    {
      action: "order",
      name,
      phone: "'+91 " + digits,
      address,
      orderAmount: amount,
    },
    `✓ ₹${amount.toLocaleString("en-IN")} Sheet mein add ho gaya`
  );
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

    const handlePhoneInput = (e: Event) => {
      const inp = e.target as HTMLInputElement | null;
      if (!inp || inp.tagName !== "INPUT") return;
      const digits = (inp.value || "").replace(/\D/g, "").slice(-10);
      if (digits.length === 10) {
        checkPhoneOwner(digits).then((owner) => {
          if (owner) {
            const scope = inp.closest("form, [role='dialog'], .fixed") || document.body;
            const nameInput = Array.from(scope.querySelectorAll("input")).find(
              (el) => el !== inp && !["hidden", "checkbox", "radio", "file", "tel"].includes(el.type)
            );
            const typedName = (nameInput?.value || "").trim();
            if (typedName && typedName.toLowerCase() !== owner.toLowerCase()) {
              showToast(`⚠ Yeh number pehle se "${owner}" ke naam se registered hai`, true);
            }
          }
        });
      }
    };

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
            syncRegister(String(rawName).trim(), digits, String(rawAddr || "Sardhana").trim());
          }
        }
      } catch {}
    };

    const origOpen = window.open;
    window.open = function (url?: string | URL, ...rest: unknown[]) {
      try {
        const urlStr = String(url || "");
        if (urlStr.includes("wa.me") || urlStr.includes("whatsapp.com")) {
          const parsed = new URL(urlStr);
          const msgText = parsed.searchParams.get("text") || "";
          const amt = extractRupeeAmount(msgText) || extractRupeeAmount(document.body.textContent || "");
          if (amt > 0) syncOrder(amt);
        }
      } catch {}
      return origOpen.apply(window, [url, ...(rest as [string?, string?])]);
    };

    const handleCaptureClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a") as HTMLAnchorElement | null;
      if (anchor?.href && (anchor.href.includes("wa.me") || anchor.href.includes("whatsapp.com"))) {
        try {
          const parsed = new URL(anchor.href);
          const msgText = parsed.searchParams.get("text") || "";
          const amt = extractRupeeAmount(msgText) || extractRupeeAmount(document.body.textContent || "");
          if (amt > 0) syncOrder(amt);
        } catch {}
      }

      const btn = target?.closest("button");
      if (!btn) return;
      const label = (btn.innerText || btn.textContent || "").toLowerCase();

      if (label.includes("id save") || label.includes("save karein")) {
        const scope = btn.closest("form, [role='dialog'], .fixed") || document.body;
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

        if (digits.length === 10 && phoneOwnerCache[digits] && name && phoneOwnerCache[digits].toLowerCase() !== name.toLowerCase()) {
          e.preventDefault();
          e.stopImmediatePropagation();
          showToast(`⚠ Yeh number pehle se "${phoneOwnerCache[digits]}" ke naam se registered hai`, true);
          return;
        }

        const address = (textarea ? textarea.value.trim() : "") || extraAddr || "Sardhana";
        if (name && digits.length === 10) {
          syncRegister(name, digits, address);
        }
        return;
      }

      if (
        label.includes("order") ||
        label.includes("whatsapp") ||
        label.includes("checkout") ||
        label.includes("bhejein") ||
        label.includes("confirm") ||
        label.includes("book")
      ) {
        const scope = btn.closest("[role='dialog'], .fixed, form, section, main") || document.body;
        const amount = extractRupeeAmount(scope.textContent || "") || extractRupeeAmount(document.body.textContent || "");
        if (amount > 0) {
          syncOrder(amount);
        }
      }
    };

    document.addEventListener("input", handlePhoneInput, true);
    document.addEventListener("click", handleCaptureClick, true);
    return () => {
      observer.disconnect();
      Storage.prototype.setItem = origSetItem;
      window.open = origOpen;
      document.removeEventListener("input", handlePhoneInput, true);
      document.removeEventListener("click", handleCaptureClick, true);
    };
  }, []);

  return null;
}