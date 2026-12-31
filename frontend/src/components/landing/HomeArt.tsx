"use client";

import { BookOpen, Camera, Check } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

/** What the screen shows at each of the four steps. */
export function StepScreen({ step }: { step: number }) {
  const { t } = useLanguage();
  return (
    <div className="stage" aria-hidden="true">
      <div key={step} className="card pane in">
        {step === 0 && (
          <>
            <b>{t("h.codeOrSee")}</b>
            <span className="fakein">
              {t("h.s1q")}
              <span className="ic ic-s"><Camera /></span>
            </span>
            <span className="fakebtn">{t("ui.fix")}</span>
          </>
        )}
        {step === 1 && (
          <>
            <span className="mute">{t("h.yourMachine")}</span>
            <span className="flex items-center" style={{ gap: 14 }}>
              <span className="ic sage"><BookOpen /></span>
              <b style={{ fontSize: 22, lineHeight: 1.2 }}>Haas VF-4</b>
            </span>
            <span className="tag ok" style={{ alignSelf: "flex-start" }}><Check size={16} />{t("h.manualReady")}</span>
            {[92, 78, 86].map((w) => <span key={w} className="lineb" style={{ width: `${w}%` }} />)}
          </>
        )}
        {step === 2 && (
          <>
            <span className="flex items-center mute" style={{ gap: 10 }}><BookOpen size={20} />{t("ui.home.source")}</span>
            {[96, 84].map((w) => <span key={w} className="lineb" style={{ width: `${w}%` }} />)}
            <span className="hit">102 · {t("h.s1t")}</span>
            {[90, 97, 72, 88].map((w) => <span key={w} className="lineb" style={{ width: `${w}%` }} />)}
          </>
        )}
        {step === 3 && (
          <>
            <b style={{ fontSize: 22, lineHeight: 1.2 }}>{t("h.s1t")}</b>
            {["ui.home.step1", "ui.home.step2", "ui.home.step3"].map((k, i) => (
              <span key={k} className="flex items-start" style={{ gap: 12, lineHeight: 1.4, fontWeight: 500 }}>
                <span className={`numdot${i === 0 ? " ok" : ""}`}>{i === 0 ? <Check size={18} /> : i + 1}</span>
                <span style={{ paddingTop: 4 }}>{t(k)}</span>
              </span>
            ))}
            <span className="flex items-center mute" style={{ gap: 10, paddingTop: 12, borderTop: "1px solid var(--line)" }}><BookOpen size={20} style={{ flex: "none" }} />{t("ui.home.source")}</span>
          </>
        )}
      </div>
    </div>
  );
}

/** What the technician sends: a code, a photo of a drive, or a sentence. */
export function AskArt({ kind }: { kind: number }) {
  const { t } = useLanguage();
  return (
    <svg viewBox="0 0 320 170" aria-hidden="true" style={{ display: "block", width: "100%", maxWidth: 340, height: "auto", margin: "auto auto 0" }}>
      <ellipse cx="160" cy="160" rx="132" ry="8" fill="#DCCCB4" opacity=".7" />
      {kind === 0 && (
        <>
          <rect x="72" y="14" width="176" height="146" rx="18" fill="#FBFBFA" /><path d="M226 14h4a18 18 0 0 1 18 18v110a18 18 0 0 1-18 18h-4z" fill="#D8DFE4" />
          <rect x="88" y="30" width="124" height="62" rx="9" fill="#203240" /><text x="150" y="54" textAnchor="middle" fontSize="14" fontWeight="600" fill="#EFD5AA">{t("h.alarm")}</text><text x="150" y="80" textAnchor="middle" fontSize="24" fontWeight="700" fill="#EFD5AA">102</text>
          <g fill="#C1CDD6"><rect x="88" y="104" width="24" height="16" rx="4" /><rect x="120" y="104" width="24" height="16" rx="4" /><rect x="152" y="104" width="24" height="16" rx="4" /><rect x="88" y="128" width="24" height="16" rx="4" /><rect x="120" y="128" width="24" height="16" rx="4" /><rect x="152" y="128" width="24" height="16" rx="4" /></g>
          <circle cx="198" cy="124" r="13" fill="#B9634F" /><circle cx="196" cy="122" r="8" fill="#CC8170" />
        </>
      )}
      {kind === 1 && (
        <>
          <rect x="26" y="10" width="112" height="150" rx="12" fill="#1D4869" /><path d="M122 10h4a12 12 0 0 1 12 12v126a12 12 0 0 1-12 12h-4z" fill="#143751" /><rect x="42" y="28" width="68" height="34" rx="6" fill="#F5E5CC" /><text x="76" y="50" textAnchor="middle" fontSize="13" fontWeight="700" fill="#6F4C13">F30002</text>
          <g stroke="#8FA5B6" strokeWidth="4" strokeLinecap="round"><path d="M44 84h64M44 98h64M44 112h64M44 126h64" /></g>
          <rect x="176" y="4" width="96" height="156" rx="18" fill="#182734" /><rect x="183" y="12" width="82" height="140" rx="12" fill="#E9F0F5" /><rect x="196" y="34" width="56" height="66" rx="7" fill="#1D4869" /><rect x="204" y="43" width="36" height="17" rx="4" fill="#F5E5CC" /><path d="M206 72h32M206 80h32M206 88h32" stroke="#8FA5B6" strokeWidth="3" strokeLinecap="round" />
          <path d="M190 42V28h14M258 42V28h-14M190 92v14h14M258 92v14h-14" fill="none" stroke="#0F7F72" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><circle cx="224" cy="130" r="12" fill="#FFFFFF" stroke="#153D5C" strokeWidth="4" />
        </>
      )}
      {kind === 2 && (
        <>
          <Worker x={40} y={8} /><path d="M150 26h122a14 14 0 0 1 14 14v52a14 14 0 0 1-14 14H172l-20 18 4-18h-6a14 14 0 0 1-14-14V40a14 14 0 0 1 14-14z" fill="#FFFFFF" /><g stroke="#8FA5B6" strokeWidth="6" strokeLinecap="round"><path d="M156 50h108M156 66h84M156 82h96" /></g>
        </>
      )}
    </svg>
  );
}

function Worker({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M22 98h14v52H20zM42 98h14l2 52H44z" fill="#203240" />
      <path d="M12 62a18 18 0 0 1 18-18h18a18 18 0 0 1 18 18v42H12z" fill="#1D4869" /><path d="M24 44h8v60h-8zM46 44h8v60h-8z" fill="#DEA74D" />
      <path d="M62 58l20 20-10 10" fill="none" stroke="#1D4869" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" /><rect x="60" y="68" width="16" height="26" rx="4" fill="#182734" /><rect x="62.5" y="71" width="11" height="19" rx="2" fill="#CFE7E3" />
      <rect x="33" y="34" width="12" height="14" fill="#A9744F" /><circle cx="39" cy="24" r="15" fill="#BD8660" /><path d="M22 21a17 17 0 0 1 34 0z" fill="#DEA74D" /><rect x="19" y="19" width="42" height="5" rx="2.5" fill="#C48F38" />
    </g>
  );
}

/** A factory floor: conveyor, robot arm, technician and milling machine. */
export function FactoryScene() {
  return (
    <svg className="scene" viewBox="0 0 1140 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect width="1140" height="220" fill="#DCE8F1" />
      <g fill="#EEF4F8"><rect x="40" y="22" width="150" height="74" rx="8" /><rect x="214" y="22" width="150" height="74" rx="8" /><rect x="388" y="22" width="150" height="74" rx="8" /><rect x="562" y="22" width="150" height="74" rx="8" /><rect x="736" y="22" width="150" height="74" rx="8" /><rect x="910" y="22" width="190" height="74" rx="8" /></g>
      <path d="M0 10h1140" stroke="#BBC8D2" strokeWidth="6" /><rect y="190" width="1140" height="30" fill="#C2CED7" /><path d="M0 204h1140" stroke="#DEA74D" strokeWidth="4" strokeDasharray="34 22" opacity=".7" />
      {/* conveyor */}
      <g><rect x="60" y="140" width="330" height="20" rx="10" fill="#203240" /><g fill="#8FA5B6"><circle cx="72" cy="150" r="5" /><circle cx="122" cy="150" r="5" /><circle cx="172" cy="150" r="5" /><circle cx="222" cy="150" r="5" /><circle cx="272" cy="150" r="5" /><circle cx="322" cy="150" r="5" /><circle cx="376" cy="150" r="5" /></g><path d="M96 160v32M214 160v32M340 160v32" stroke="#637582" strokeWidth="9" />
        <g fill="#DDBD89"><rect x="92" y="106" width="44" height="34" rx="4" /><rect x="186" y="98" width="50" height="42" rx="4" /><rect x="284" y="108" width="40" height="32" rx="4" /></g><g fill="#C3A26D"><path d="M110 106h8v14h-8zM207 98h8v17h-8zM300 108h8v13h-8z" /></g></g>
      {/* robot arm */}
      <g><rect x="424" y="172" width="84" height="20" rx="6" fill="#143751" /><path d="M446 172l6-34h28l6 34z" fill="#1D4869" /><path d="M466 136L430 82" stroke="#DEA74D" strokeWidth="20" strokeLinecap="round" /><path d="M430 82l-62-24" stroke="#E4BF85" strokeWidth="16" strokeLinecap="round" /><circle cx="466" cy="136" r="13" fill="#143751" /><circle cx="430" cy="82" r="11" fill="#143751" /><path d="M366 56v24M356 80h20M356 80v14M376 80v14" fill="none" stroke="#637582" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></g>
      <Worker x={560} y={42} />
      {/* milling machine */}
      <g><rect x="690" y="44" width="204" height="148" rx="14" fill="#FFFFFF" /><path d="M860 44h20a14 14 0 0 1 14 14v120a14 14 0 0 1-14 14h-20z" fill="#DCE2E7" /><path d="M690 156h204v22a14 14 0 0 1-14 14H704a14 14 0 0 1-14-14z" fill="#1D4869" /><rect x="708" y="62" width="134" height="80" rx="9" fill="#203240" /><path d="M762 62h28v24h-28z" fill="#8FA5B6" /><path d="M770 86h12v20l-6 7-6-7z" fill="#E9F0F5" /><rect x="748" y="118" width="56" height="12" rx="2" fill="#DDBD89" /><rect x="732" y="130" width="88" height="12" fill="#637582" /><rect x="786" y="20" width="12" height="10" rx="3" fill="#2FA08F" /><rect x="786" y="30" width="12" height="14" fill="#C9D3DA" /><rect x="894" y="86" width="16" height="8" fill="#8FA1B0" /><rect x="908" y="64" width="44" height="60" rx="7" fill="#FBFBFA" /><rect x="914" y="71" width="32" height="20" rx="3" fill="#CFE7E3" /><circle cx="938" cy="108" r="6" fill="#B9634F" /></g>
      {/* cabinet */}
      <g><rect x="994" y="60" width="92" height="132" rx="8" fill="#8FA5B6" /><path d="M1040 60v132" stroke="#768EA1" strokeWidth="3" /><rect x="1006" y="76" width="24" height="16" rx="3" fill="#F5E5CC" /><circle cx="1056" cy="84" r="5" fill="#2FA08F" /><circle cx="1072" cy="84" r="5" fill="#DEA74D" /><path d="M1008 150h20M1008 160h20M1052 150h20M1052 160h20" stroke="#637582" strokeWidth="4" strokeLinecap="round" /></g>
    </svg>
  );
}

/** A pile of thick manuals. */
export function BookPile() {
  return (
    <svg viewBox="0 0 440 150" aria-hidden="true" className="raceart">
      <ellipse cx="220" cy="142" rx="190" ry="7" fill="#C2CED7" opacity=".7" />
      <g><rect x="72" y="106" width="250" height="34" rx="6" fill="#1D4869" /><rect x="80" y="112" width="242" height="22" fill="#FBFBFA" /><path d="M84 118h234M84 123h234M84 128h234" stroke="#C1CDD6" strokeWidth="2" /><rect x="72" y="106" width="40" height="34" rx="6" fill="#143751" /></g>
      <g><rect x="96" y="70" width="228" height="34" rx="6" fill="#C48F38" /><rect x="104" y="76" width="220" height="22" fill="#FBFBFA" /><path d="M108 82h212M108 87h212M108 92h212" stroke="#C1CDD6" strokeWidth="2" /><rect x="96" y="70" width="36" height="34" rx="6" fill="#DEA74D" /></g>
      <g><rect x="80" y="34" width="236" height="34" rx="6" fill="#64867A" /><rect x="88" y="40" width="228" height="22" fill="#FBFBFA" /><path d="M92 46h220M92 51h220M92 56h220" stroke="#C1CDD6" strokeWidth="2" /><rect x="80" y="34" width="38" height="34" rx="6" fill="#4F7065" /></g>
      <g fill="#DEA74D"><path d="M210 62h10v16l-5-5-5 5z" /></g><path d="M250 98h10v16l-5-5-5 5z" fill="#B9634F" />
      <g fill="none" stroke="#637582" strokeWidth="6" strokeLinecap="round"><circle cx="366" cy="60" r="24" fill="#E9F0F5" /><path d="M384 78l20 22" /></g>
    </svg>
  );
}

/** One page, found, on a phone lying sideways. */
export function PageFound() {
  return (
    <svg viewBox="0 0 440 150" aria-hidden="true" className="raceart">
      <ellipse cx="220" cy="142" rx="150" ry="7" fill="#BBC8D2" opacity=".7" />
      <rect x="104" y="6" width="232" height="134" rx="18" fill="#182734" /><rect x="113" y="15" width="214" height="116" rx="11" fill="#F9F8F7" />
      <rect x="125" y="26" width="72" height="94" rx="6" fill="#FFFFFF" stroke="#D1DBE2" strokeWidth="2" /><path d="M134 40h54M134 50h42M134 84h54M134 94h48M134 104h54" stroke="#C1CDD6" strokeWidth="4" strokeLinecap="round" /><rect x="131" y="58" width="60" height="16" rx="4" fill="#EFD5AA" /><path d="M137 66h40" stroke="#6F4C13" strokeWidth="4" strokeLinecap="round" />
      {[28, 60, 92].map((y, i) => (
        <g key={y}><rect x="208" y={y - 2} width="108" height="26" rx="8" fill={i ? "#FFFFFF" : "#D2E2EE"} /><circle cx="222" cy={y + 11} r="7" fill={i ? "#E1E8ED" : "#0F7F72"} /><path d={`M238 ${y + 7}h64M238 ${y + 15}h40`} stroke="#8FA5B6" strokeWidth="4" strokeLinecap="round" /></g>
      ))}
      <path d="M219 39l2.5 2.5 4-5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
