"use client";

import { useLanguage } from "@/lib/i18n/context";

/** Milling machine drawing: stopped on alarm 102, or running again. */
export default function MachineArt({ fixed = false, decorative = false, className }: { fixed?: boolean; decorative?: boolean; className?: string }) {
  const { t } = useLanguage();
  return (
    <svg
      viewBox="14 20 524 392"
      className={className}
      style={{ display: "block", width: "100%", height: "auto" }}
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": t(fixed ? "h.artRun" : "h.artStop") })}
    >
      <circle cx="420" cy="120" r="92" fill="#ffffff"/>
      <ellipse cx="280" cy="388" rx="232" ry="18" fill="#d5d0c8"/>
      <g><rect x="250" y="34" width="22" height="16" rx="4" fill="#e4e1dc"/><rect x="250" y="50" width="22" height="18" className={fixed ? undefined : "lamp"} fill={fixed ? "#128a61" : "#e0a52e"}/><rect x="250" y="68" width="22" height="16" fill="#dcd8d3"/><rect x="257" y="84" width="8" height="18" fill="#a9a39e"/></g>
      <rect x="92" y="100" width="300" height="284" rx="22" fill="#FFFFFF"/><path d="M340 100h30a22 22 0 0 1 22 22v240a22 22 0 0 1-22 22h-30z" fill="#e9e6e1"/>
      <path d="M92 318h300v44a22 22 0 0 1-22 22H114a22 22 0 0 1-22-22z" fill="#2b2724"/><path d="M340 318h52v44a22 22 0 0 1-22 22h-30z" fill="#13110f"/>
      <rect x="118" y="134" width="204" height="164" rx="14" fill="#d8d4ce"/><rect x="126" y="142" width="188" height="148" rx="9" fill="#1b1816"/>
      <g className={fixed ? "cut" : undefined}><path d="M196 142h48v44h-48z" fill="#a9a39e"/><path d="M228 142h16v44h-16z" fill="#8c857f" /><path d="M206 186h28v18h-28z" fill="#dedad4"/><path d="M216 204h8v28l-4 6-4-6z" fill="#faf9f6"/></g>
      <rect x="176" y="240" width="88" height="24" rx="3" fill="#DDBD89"/><path d="M240 240h21a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3h-21z" fill="#C3A26D"/><rect x="146" y="264" width="148" height="26" fill="#726c67"/>
      <path d="M126 151a9 9 0 0 1 9-9h40l-49 92z" fill="#FFFFFF" opacity=".12"/><rect x="300" y="196" width="7" height="44" rx="3.5" fill="#f1efeb"/>
      <path d="M392 190h40" stroke="#a9a39e" strokeWidth="12"/><rect x="420" y="146" width="104" height="136" rx="14" fill="#FBFBFA"/><path d="M506 146a14 14 0 0 1 18 14v108a14 14 0 0 1-18 14z" fill="#e4e1dc"/>
      <rect x="432" y="160" width="66" height="48" rx="6" fill={fixed ? "#cdebca" : "#f0e1be"}/><text x="465" y="181" textAnchor="middle" fontSize="12" fontWeight="600" fill={fixed ? "#0b5c40" : "#5b4307"}>{fixed ? t("ui.tab.status") : t("h.alarm")}</text><text x="465" y="200" textAnchor="middle" fontSize="18" fontWeight="700" fill={fixed ? "#0b5c40" : "#5b4307"}>{fixed ? "OK" : "102"}</text>
      <g fill="#d5d1cb"><rect x="432" y="220" width="16" height="12" rx="3"/><rect x="457" y="220" width="16" height="12" rx="3"/><rect x="482" y="220" width="16" height="12" rx="3"/><rect x="432" y="240" width="16" height="12" rx="3"/><rect x="457" y="240" width="16" height="12" rx="3"/></g><circle cx="490" cy="256" r="11" fill="#d2452f"/><circle cx="488" cy="254" r="7" fill="#f0806c"/>
      <g><path d="M34 336h44l-6 52H40z" fill="#C9A272"/><path d="M62 336h16l-6 52H60z" fill="#B08A5B"/><path d="M56 338C20 318 18 288 24 268c22 10 34 34 32 70z" fill="#83ca76"/><path d="M56 338c-6-40 6-76 26-92 12 32 2 70-26 92z" fill="#a5dc9a"/></g>
    </svg>
  );
}

/** A thick manual turning into three short steps on a phone. */
export function BookArt() {
  const { t } = useLanguage();
  return (
    <svg role="img" aria-label={t("h.artBook")} viewBox="0 0 520 330" style={{ display: "block", width: "100%", height: "auto" }}>
      <ellipse cx="260" cy="300" rx="236" ry="14" fill="#d5d0c8"/>
      <path d="M34 96l148-26v196L34 292z" fill="#2b2724"/><path d="M182 70l44 18v194l-44-16z" fill="#FBFBFA"/><path d="M34 96l148-26 44 18-146 27z" fill="#efece7"/>
      <g stroke="#d5d1cb" strokeWidth="2"><path d="M190 88v176M198 91v176M206 94v177M214 98v176"/></g><path d="M34 96l12 5v189l-12 2z" fill="#13110f"/>
      <path d="M66 134l84-15v40l-84 15z" fill="#f0d9a0"/><path d="M78 145l58-10M78 156l40-7" stroke="#5b4307" strokeWidth="4" strokeLinecap="round"/><path d="M150 72l16-3v52l-8-6-8 9z" fill="#e0a52e"/>
      <path d="M250 176h46M282 162l15 14-15 14" fill="none" stroke="#13110f" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="326" y="34" width="150" height="262" rx="26" fill="#13110f"/><path d="M456 38a26 26 0 0 1 20 22v210a26 26 0 0 1-20 22z" fill="#1b1816"/><rect x="335" y="43" width="132" height="244" rx="18" fill="#F9F8F7"/>
      <rect x="348" y="62" width="62" height="20" rx="7" fill="#f0e1be"/><path d="M356 72h44" stroke="#5b4307" strokeWidth="4" strokeLinecap="round"/><path d="M349 98h84" stroke="#13110f" strokeWidth="7" strokeLinecap="round"/>
      <rect x="346" y="116" width="110" height="42" rx="12" fill="#ccf1f6"/><circle cx="364" cy="137" r="10" fill="#128a61"/><path d="M359.5 137l3.5 3.5 6-7" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="346" y="166" width="110" height="42" rx="12" fill="#FFFFFF"/><circle cx="364" cy="187" r="10" fill="#eceae6"/><rect x="346" y="216" width="110" height="42" rx="12" fill="#FFFFFF"/><circle cx="364" cy="237" r="10" fill="#eceae6"/>
      <g stroke="#a9a39e" strokeWidth="5" strokeLinecap="round"><path d="M384 132h58M384 143h36M384 182h52M384 193h42M384 232h58M384 243h28"/></g>
    </svg>
  );
}
