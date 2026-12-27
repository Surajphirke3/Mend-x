"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getMachines } from "@/lib/api";
import type { Machine } from "@/lib/types";

/**
 * The machine the person is working on. Picked once, remembered on this device,
 * and shared by every app page. The list is fetched once per visit.
 */
const KEY = "mendx_machine";
interface State {
  machines: Machine[];
  id: string | null;
  ready: boolean;
  failed: boolean;
}
const EMPTY: State = { machines: [], id: null, ready: false, failed: false };
let state = EMPTY;
let loading: Promise<void> | null = null;
const subs = new Set<() => void>();
const put = (next: Partial<State>) => {
  state = { ...state, ...next };
  subs.forEach((f) => f());
};

export function reloadMachines(): Promise<void> {
  loading = getMachines()
    .then((machines) => {
      let id = state.id;
      try {
        id = id ?? localStorage.getItem(KEY);
      } catch {}
      put({ machines, id: machines.some((m) => m.id === id) ? id : null, ready: true, failed: false });
    })
    .catch(() => {
      loading = null;
      put({ ready: true, failed: true });
    });
  return loading;
}

export function setMachine(id: string | null) {
  try {
    if (id) localStorage.setItem(KEY, id);
    else localStorage.removeItem(KEY);
  } catch {}
  put({ id });
}

export function useMachines(enabled = true) {
  const s = useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => state,
    () => EMPTY
  );
  useEffect(() => {
    if (enabled && !loading) reloadMachines();
  }, [enabled]);
  return { ...s, machine: s.machines.find((m) => m.id === s.id) ?? null };
}

export const machineLabel = (m: Machine) =>
  m.manufacturer && !m.name.toLowerCase().includes(m.manufacturer.toLowerCase()) ? `${m.manufacturer} ${m.name}` : m.name;
