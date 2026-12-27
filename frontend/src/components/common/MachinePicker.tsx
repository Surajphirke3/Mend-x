"use client";

import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { machineLabel, setMachine, useMachines } from "@/lib/machine";
import { useLanguage } from "@/lib/i18n/context";
import { useMenu } from "@/components/common/useMenu";

/** Chip with the current machine; tap to pick another. */
export default function MachinePicker({ label, plain = false }: { label?: string; plain?: boolean }) {
  const { t } = useLanguage();
  const { machines, machine, ready } = useMachines();
  const { open, setOpen, ref } = useMenu();
  const [q, setQ] = useState("");
  const list = q ? machines.filter((m) => `${m.name} ${m.model ?? ""} ${m.manufacturer ?? ""}`.toLowerCase().includes(q.toLowerCase())) : machines;
  const pick = (id: string | null) => {
    setMachine(id);
    setQ("");
    setOpen(false);
  };

  return (
    <div className={`relative ${plain ? "flex-none" : "min-w-0"}`} ref={ref}>
      <button type="button" className={plain ? "btn btn2 btn-s" : "chip glass"} style={{ maxWidth: "100%" }} onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className={plain ? "" : "mname"}>{label ?? (machine ? machineLabel(machine) : t("ui.p.search.allMachines"))}</span>
        <ChevronDown size={18} aria-hidden="true" />
      </button>
      {open && (
        <div className={`menu${plain ? "" : " left"}`} style={{ width: 300 }}>
          {machines.length > 6 && (
            <input className="inp" style={{ minHeight: 48, marginBottom: 6 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("h.findMachine")} aria-label={t("h.findMachine")} />
          )}
          <button type="button" className={machine ? "" : "on"} onClick={() => pick(null)}>
            <span className="flex-1">{t("ui.p.search.allMachines")}</span>
            {!machine && <Check size={20} aria-hidden="true" />}
          </button>
          {list.map((m) => (
            <button key={m.id} type="button" className={m.id === machine?.id ? "on" : ""} onClick={() => pick(m.id)}>
              <span className="flex-1 min-w-0 break-words">{machineLabel(m)}</span>
              {m.id === machine?.id && <Check size={20} aria-hidden="true" />}
            </button>
          ))}
          {ready && list.length === 0 && <p className="mute m0" style={{ padding: 12 }}>{t("h.noMachines")}</p>}
        </div>
      )}
    </div>
  );
}
