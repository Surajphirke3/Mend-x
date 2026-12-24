"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, Plus } from "lucide-react";
import ConsoleLayout from "@/components/console/ConsoleLayout";
import PageHead from "@/components/console/PageHead";
import { useAuth } from "@/lib/auth-context";
import { createMachine, deactivateMachine, getMachines, getUsers } from "@/lib/api";
import type { Machine, User } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";

const ROLE_LABEL: Record<User["role"], string> = {
  admin: "ui.p.login.demoAdmin",
  manager: "adm.role.manager",
  technician: "ui.con.technician",
};
const EMPTY = { name: "", manufacturer: "", model: "", category: "" };

export default function AdminPage() {
  const { user, isLoading } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [machines, setMachines] = useState<Machine[] | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState<typeof EMPTY | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLoading && user?.role !== "admin") router.replace("/dashboard");
  }, [user, isLoading, router]);

  const load = useCallback(() => {
    getMachines()
      .then(setMachines)
      .catch(() => {
        setMachines([]);
        setError("fx.errText");
      });
    getUsers().then(setUsers).catch(console.error);
  }, []);

  useEffect(() => {
    if (user?.role === "admin") load();
  }, [user, load]);

  const attempt = async (job: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await job();
    } catch {
      setError("adm.fail");
    } finally {
      setBusy(false);
    }
  };

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!form?.name.trim()) return;
    attempt(async () => {
      await createMachine({
        name: form.name.trim(),
        manufacturer: form.manufacturer.trim() || undefined,
        model: form.model.trim() || undefined,
        category: form.category.trim() || undefined,
      });
      setForm(null);
      load();
    });
  };

  const remove = (m: Machine) => {
    if (!window.confirm(`${t("adm.remove")}: ${m.name}?`)) return;
    attempt(async () => {
      await deactivateMachine(m.id);
      setMachines((prev) => prev?.filter((x) => x.id !== m.id) ?? prev);
    });
  };

  if (user?.role !== "admin") return null;

  return (
    <ConsoleLayout>
      <PageHead title={t("nav.team")} lead={t("adm.lead")} />

      {error && (
        <div className="mx-note stop mb-6" role="alert">
          <CircleAlert />
          <span>{t(error)}</span>
        </div>
      )}

      <section className="flex flex-col gap-4 mb-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="mx-h3" style={{ fontSize: 24 }}>
            {t("adm.machines")}
          </h2>
          {!form && (
            <button type="button" className="mx-btn mx-btn-primary" onClick={() => setForm(EMPTY)}>
              <Plus />
              {t("adm.add")}
            </button>
          )}
        </div>

        {form && (
          <form onSubmit={add} className="mx-card mx-pad grid sm:grid-cols-2 gap-5">
            {(
              [
                ["name", "adm.name", "adm.nameHint"],
                ["manufacturer", "ui.p.doc.maker", ""],
                ["model", "ui.p.doc.model", ""],
                ["category", "ui.p.doc.category", ""],
              ] as const
            ).map(([key, label, hint]) => (
              <div key={key} className="mx-field">
                <label htmlFor={`m-${key}`}>
                  {t(label)} {key !== "name" && <span className="mx-muted" style={{ fontWeight: 400 }}>({t("adm.optional")})</span>}
                </label>
                <input
                  id={`m-${key}`}
                  className="mx-input"
                  required={key === "name"}
                  autoFocus={key === "name"}
                  placeholder={hint ? t(hint) : undefined}
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              </div>
            ))}
            <div className="flex gap-3 sm:col-span-2">
              <button type="submit" className="mx-btn mx-btn-primary" disabled={busy || !form.name.trim()}>
                {t("adm.add")}
              </button>
              <button type="button" className="mx-btn mx-btn-quiet" onClick={() => setForm(null)}>
                {t("adm.cancel")}
              </button>
            </div>
          </form>
        )}

        {machines === null ? (
          <span className="mx-spin" role="status" />
        ) : machines.length === 0 ? (
          <div className="mx-card mx-empty">{t("adm.noMachines")}</div>
        ) : (
          <ul className="mx-rows">
            {machines.map((m) => (
              <li key={m.id}>
                <div className="grow">
                  <b>{m.name}</b>
                  <span className="block mx-muted">{[m.manufacturer, m.model, m.category].filter(Boolean).join(", ")}</span>
                </div>
                <button type="button" className="mx-btn mx-btn-stop" disabled={busy} onClick={() => remove(m)} aria-label={`${t("adm.remove")}: ${m.name}`}>
                  {t("adm.remove")}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {users.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="mx-h3" style={{ fontSize: 24 }}>
            {t("adm.people")}
          </h2>
          <ul className="mx-rows">
            {users.map((u) => (
              <li key={u.id}>
                <div className="grow">
                  <b>{u.full_name || u.email}</b>
                  <span className="block mx-muted">{u.email}</span>
                </div>
                <span style={{ fontWeight: 600 }}>{t(ROLE_LABEL[u.role])}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </ConsoleLayout>
  );
}
