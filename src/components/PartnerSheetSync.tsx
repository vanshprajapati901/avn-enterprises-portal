"use client";
import { useEffect } from "react";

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

    const handleCaptureClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest("button");
      if (!btn) return;

      const label = (btn.innerText || "").toLowerCase();
      if (!label.includes("id save") && !label.includes("save karein")) return;

      const scope = btn.closest("form, [role='dialog'], .fixed") || document.body;
      const inputs = Array.from(scope.querySelectorAll("input")).filter(
        (el) => el.offsetParent !== null && !["hidden", "checkbox", "radio", "file"].includes(el.type)
      );
      const textarea = Array.from(scope.querySelectorAll("textarea")).find(
        (el) => el.offsetParent !== null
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
        fetch("/api/save-partner", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            phone: "+91 " + digits,
            address,
          }),
          keepalive: true,
        }).catch(() => {});
      }
    };

    document.addEventListener("click", handleCaptureClick, true);
    return () => {
      observer.disconnect();
      document.removeEventListener("click", handleCaptureClick, true);
    };
  }, []);

  return null;
}