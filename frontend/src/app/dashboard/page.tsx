"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  FileText,
  UploadCloud,
  Search,
  Cpu,
  Activity,
  Sliders,
  BookOpen,
  Settings,
  Layers,
  Wrench,
  ChevronRight,
  Plus,
  AlertTriangle,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Monitor,
  Smartphone,
  Columns,
  Trash2,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { getMachines, createConversation, listConversations, deleteConversation } from "@/lib/api";
import type { Machine } from "@/lib/types";
import MachineSelector from "@/components/chat/MachineSelector";
import ChatInterface from "@/components/chat/ChatInterface";
import MobileDeviceSimulator from "@/components/mobile/MobileDeviceSimulator";
import Spinner from "@/components/ui/Spinner";
import ThemeToggle from "@/components/ui/ThemeToggle";
import LanguageSelector from "@/components/common/LanguageSelector";
import { useTheme } from "@/lib/theme-context";
import { useLanguage } from "@/lib/i18n/context";
import { useSpaceWarp } from "@/components/common/SpaceWarpPortal";
import ManufacturerLogo from "@/components/common/ManufacturerLogo";

interface ConvEntry {
  id: string;
  label: string;
}

const COMMON_FAULT_PROBES = [
  {
    title: "Spindle Overheat & Thermal Drift",
    machine: "HAAS VF-4 CNC",
    code: "Alarm 102",
    tag: "Thermal",
  },
  {
    title: "PROFINET Bus Communication Timeout",
    machine: "SIEMENS S7-1500",
    code: "Event 0x80",
    tag: "Bus Fault",
  },
  {
    title: "Axis 3 Resolver Feedback Drift",
    machine: "KUKA KR210 Arm",
    code: "KRC4 1024",
    tag: "Kinematics",
  },
  {
    title: "Pulse Coder Voltage Failure",
    machine: "FANUC M20iA",
    code: "SRVO-062",
    tag: "Encoders",
  },
];

export default function DashboardPage() {
  const { user, isLoading: authLoading, logout } = useAuth();
  const { theme } = useTheme();
  const { t } = useLanguage();
  const isLight = theme === "light";
  const router = useRouter();
  const { triggerWarp } = useSpaceWarp();

  const [machines, setMachines] = useState<Machine[]>([]);
  const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);
  const [conversations, setConversations] = useState<ConvEntry[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [viewMode, setViewMode] = useState<"desktop" | "mobile" | "split">("desktop");

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      getMachines().then(setMachines).catch(console.error);

      listConversations()
        .then((items) => {
          if (items && items.length > 0) {
            const mapped: ConvEntry[] = items.map((item) => ({
              id: item.id || item.conversation_id,
              label: item.title || "Diagnostic Session",
            }));
            setConversations(mapped);

            const savedConvId = typeof window !== "undefined" ? localStorage.getItem("mendx_active_conv") : null;
            if (savedConvId && mapped.some((c) => c.id === savedConvId)) {
              setActiveConvId(savedConvId);
            } else if (mapped.length > 0) {
              setActiveConvId(mapped[0].id);
            }
          }
        })
        .catch(console.error);
    }
  }, [user]);

  const selectConversation = (id: string | null) => {
    setActiveConvId(id);
    if (typeof window !== "undefined") {
      if (id) {
        localStorage.setItem("mendx_active_conv", id);
      } else {
        localStorage.removeItem("mendx_active_conv");
      }
    }
  };

  const startNewConversation = async (machine?: Machine): Promise<string | null> => {
    try {
      if (machine) setSelectedMachine(machine);
      const conv = await createConversation();
      const label = machine
        ? `${machine.name} Session`
        : `Diagnostic Session ${conversations.length + 1}`;
      const newEntry = { id: conv.conversation_id, label };
      setConversations((prev) => [newEntry, ...prev.filter((c) => c.id !== conv.conversation_id)]);
      selectConversation(conv.conversation_id);
      return conv.conversation_id;
    } catch (err) {
      console.error("Failed to create conversation", err);
      return null;
    }
  };

  const handleDeleteConversation = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConvId === id) {
        const remaining = conversations.filter((c) => c.id !== id);
        const nextId = remaining.length > 0 ? remaining[0].id : null;
        selectConversation(nextId);
      }
    } catch (err) {
      console.error("Failed to delete conversation", err);
    }
  };

  const handleFirstMessage = (query: string) => {
    if (!activeConvId) return;
    const short = query.length > 40 ? query.slice(0, 40) + "…" : query;
    setConversations((prev) =>
      prev.map((c) => (c.id === activeConvId ? { ...c, label: short } : c))
    );
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-base)]">
        <div className="flex flex-col items-center gap-4">
          <Spinner size="lg" />
          <p className="text-sm text-[var(--text-muted)] tracking-widest uppercase">
            Authenticating Console...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen h-[100dvh] max-h-screen max-h-[100dvh] w-full max-w-full overflow-hidden bg-[var(--bg-base)] text-[var(--text-primary)] transition-colors duration-200">
      {/* ── SIDEBAR ── */}
      <aside
        className="shrink-0 flex flex-col transition-all duration-300 border-r border-[var(--border)] relative z-20 select-none h-full max-h-full overflow-hidden"
        style={{
          width: sidebarOpen ? "280px" : "0px",
          background: "var(--bg-surface)",
          backdropFilter: "blur(20px)",
        }}
      >
        <div
          style={{ width: "280px", opacity: sidebarOpen ? 1 : 0 }}
          className="flex flex-col h-full min-h-0 max-h-full overflow-hidden transition-opacity duration-300"
        >
          {/* Logo & Console Indicator */}
          <div className="px-5 py-4 flex items-center justify-between border-b border-[var(--border)]">
            <Link
              href="/dashboard"
              className="flex items-center gap-2.5 group"
              title="MEND-X Diagnostics Console"
            >
              <div className="relative shrink-0">
                <Image
                  src={isLight ? "/brand-icon-light.png" : "/brand-icon-dark.png"}
                  alt="MEND-X"
                  width={32}
                  height={32}
                  className="w-8 h-8 object-contain group-hover:scale-105 transition-transform"
                  priority
                />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-sm tracking-tight text-[var(--text-primary)]">
                    MEND<span className="text-teal-600 dark:text-teal-400">-X</span>
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 uppercase">
                    {t("nav.console", "CONSOLE")}
                  </span>
                </div>
                <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 uppercase tracking-wider font-semibold flex items-center gap-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {t("nav.systemOnline", "SYSTEM ONLINE")}
                </span>
              </div>
            </Link>

            <Link
              href="/"
              className="text-[10px] font-mono text-slate-400 hover:text-indigo-500 transition-colors px-1.5 py-1 rounded hover:bg-slate-100 dark:hover:bg-white/[0.05]"
              title="Return to Public Website"
            >
              {t("nav.portal", "Portal ↗")}
            </Link>
          </div>

          {/* Machine Selector */}
          <div className="px-4 py-3.5 border-b border-[var(--border)] relative z-30">
            <p className="text-[10px] font-mono font-bold uppercase tracking-widest mb-2 px-1 text-slate-400 dark:text-slate-500">
              {t("dashboard.activeMachineFilter", "Active Machine Filter")}
            </p>
            <MachineSelector
              machines={machines}
              selected={selectedMachine}
              onChange={setSelectedMachine}
            />
          </div>

          {/* Grounded Document & Equipment References */}
          <div className="px-3 py-3 border-b border-[var(--border)]">
            <p className="text-[10px] font-mono font-bold uppercase tracking-widest mb-2 px-2 text-slate-400 dark:text-slate-500">
              {t("dashboard.groundedDocumentation", "Grounded Documentation")}
            </p>
            <div className="space-y-1 text-xs">
              <Link
                href="/documents"
                className="flex items-center justify-between px-2.5 py-2 rounded-xl text-slate-300 hover:bg-white/[0.05] hover:text-white transition-colors border border-transparent hover:border-white/10"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                    <FileText className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="font-semibold block">{t("dashboard.selectManuals", "Select Manuals")}</span>
                    <span className="text-[10px] font-mono text-slate-500">{t("dashboard.inspectSchematics", "Inspect OEM Schematics")}</span>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 font-bold">
                  PDFs
                </span>
              </Link>

              {user?.role === "admin" && (
                <Link
                  href="/admin"
                  className="flex items-center justify-between px-2.5 py-2 mt-1 rounded-xl text-indigo-300 bg-indigo-500/10 border border-indigo-500/25 hover:bg-indigo-500/20 transition-all font-semibold"
                >
                  <div className="flex items-center gap-2">
                    <Settings className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <div>
                      <span className="block text-xs font-bold">{t("dashboard.adminManagement", "Admin Management")}</span>
                      <span className="text-[10px] font-mono text-indigo-400/70">{t("dashboard.uploadsAndConfig", "Uploads & Fleet Config")}</span>
                    </div>
                  </div>
                  <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                    ADMIN
                  </span>
                </Link>
              )}
            </div>
          </div>

          {/* Active Troubleshooting Sessions */}
          <div className="flex-1 min-h-0 px-3 py-3 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between mb-2 px-2 shrink-0">
              <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                {t("dashboard.diagnosticSessions", "Diagnostic Sessions")}
              </p>
              <button
                onClick={() => startNewConversation(selectedMachine ?? undefined)}
                className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-lg font-bold bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 text-indigo-600 dark:text-indigo-400 transition-all cursor-pointer"
                title="Start a new diagnostic session"
              >
                <Plus className="w-3 h-3" />
                <span>{t("dashboard.newSession", "New")}</span>
              </button>
            </div>

            <div className="flex-1 min-h-0 space-y-1.5 overflow-y-auto px-0.5">
              {conversations.length === 0 ? (
                <div className="px-3 py-6 text-center text-[11px] text-slate-500 border border-dashed border-white/10 rounded-xl">
                  {t("dashboard.noActiveSessions", "No active sessions. Click '+ New' to initiate diagnostic intake.")}
                </div>
              ) : (
                conversations.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => selectConversation(c.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition-all duration-200 truncate flex items-center justify-between group cursor-pointer border ${
                      activeConvId === c.id
                        ? "bg-gradient-to-r from-cyan-50 via-indigo-50 to-slate-50 dark:from-cyan-950/70 dark:via-indigo-950/60 dark:to-slate-900 border-cyan-500/40 text-cyan-950 dark:text-white font-bold shadow-sm dark:shadow-[0_0_15px_rgba(6,182,212,0.15)]"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.04] border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          activeConvId === c.id
                            ? "bg-cyan-500 dark:bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.9)]"
                            : "bg-emerald-500"
                        }`}
                      />
                      <span className="truncate">{c.label}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => handleDeleteConversation(e, c.id)}
                        className={`p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-black/10 dark:hover:bg-black/30 transition-opacity ${
                          activeConvId === c.id ? "text-slate-600 dark:text-white/80 hover:text-rose-600" : "text-slate-400 hover:text-rose-500"
                        }`}
                        title="Delete Session"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                      <ChevronRight
                        className={`w-3.5 h-3.5 transition-transform ${
                          activeConvId === c.id ? "text-cyan-600 dark:text-cyan-400 translate-x-0.5" : "opacity-0 group-hover:opacity-100 text-slate-400 dark:text-slate-500"
                        }`}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Telemetry Station Health Indicator */}
          <div className="px-3 py-2.5 mx-3 mb-2 rounded-xl bg-slate-100/90 dark:bg-slate-900/80 border border-cyan-500/30 dark:border-cyan-500/20 text-[10px] font-mono space-y-1.5 text-slate-600 dark:text-slate-400 shadow-sm">
            <div className="flex items-center justify-between text-cyan-700 dark:text-cyan-400 font-bold">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 dark:bg-cyan-400 animate-pulse" />
                NEURAL RAG ENGINE
              </span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 font-bold">
                LOCAL MINI-LM
              </span>
            </div>
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-slate-500">Vector Index</span>
              <span className="text-slate-900 dark:text-slate-200 font-bold">49,210 Chunks</span>
            </div>
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-slate-500">Grounding Scope</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Zero-Hallucination</span>
            </div>
          </div>

          {/* User Footer */}
          <div className="mt-auto px-4 py-3 border-t border-[var(--border)] flex items-center justify-between bg-slate-50/50 dark:bg-white/[0.02]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-md shadow-cyan-500/20">
                {(user?.full_name ?? user?.email ?? "T")[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold truncate text-[var(--text-primary)]">
                  {user?.full_name ?? user?.email?.split("@")[0] ?? "Technician"}
                </p>
                <p className="text-[10px] font-mono uppercase text-cyan-500 dark:text-cyan-400 truncate font-semibold">
                  {user?.role ?? "OPERATOR L3"}
                </p>
              </div>
            </div>

            <button
              onClick={logout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* ── MAIN WORKSPACE ── */}
      <main className="flex-1 flex flex-col min-h-0 min-w-0 h-full max-h-full overflow-hidden bg-[var(--bg-base)] relative">
        <div className="absolute inset-0 bg-grid opacity-25 pointer-events-none z-0" />

        {/* Top SCADA Flight Deck Header */}
        <header
          className="flex items-center justify-between px-3 sm:px-6 h-14 shrink-0 border-b border-[var(--border)] backdrop-blur-xl relative z-30 bg-[var(--bg-surface)]/90 gap-2 min-w-0"
        >
          <div className="flex items-center gap-2.5 min-w-0 truncate">
            <button
              onClick={() => setSidebarOpen((v) => !v)}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
              title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <div className="flex items-center gap-2 min-w-0 truncate">
              <span className="font-mono font-bold text-xs uppercase tracking-wider text-slate-900 dark:text-slate-100 hidden sm:inline">
                Diagnostics Console
              </span>

              {selectedMachine ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 truncate min-w-0 max-w-[200px] sm:max-w-[260px]">
                  <ManufacturerLogo name={selectedMachine.name} manufacturer={selectedMachine.manufacturer} size="xs" />
                  <span className="truncate">{selectedMachine.name}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedMachine(null)}
                    className="hover:text-rose-500 transition-colors ml-1 font-bold text-xs cursor-pointer shrink-0"
                    title="Clear machine filter"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/25 flex items-center gap-1.5 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  <span>Fleet Wide Intake</span>
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* View Mode Switcher: Desktop | Mobile | Split */}
            <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] text-xs font-mono">
              <button
                type="button"
                onClick={() => setViewMode("desktop")}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  viewMode === "desktop"
                    ? "bg-white dark:bg-white/20 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
                title="Desktop Console View"
              >
                <Monitor className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Desktop</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("mobile")}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  viewMode === "mobile"
                    ? "bg-white dark:bg-white/20 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
                title="Mobile Field Device Simulator"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Mobile</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("split")}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  viewMode === "split"
                    ? "bg-white dark:bg-white/20 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
                title="Split View: Desktop Console + Mobile Device"
              >
                <Columns className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Dual Split</span>
              </button>
            </div>

            {/* Modbus live indicator */}
            <div className="hidden 2xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Modbus 502 Live</span>
            </div>

            {user?.role === "admin" && (
              <Link
                href="/admin"
                className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 text-xs font-mono font-bold text-indigo-600 dark:text-indigo-300 transition-all"
                title="Switch to Administrative Management Console"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Admin</span>
              </Link>
            )}

            <LanguageSelector variant="header-pill" />
            <ThemeToggle />
          </div>
        </header>

        {/* ── WORKSPACE CONTENT ── */}
        {viewMode === "mobile" ? (
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 flex flex-col items-center relative z-10 animate-fade-in">
            <div className="my-auto py-4 flex justify-center w-full">
              <MobileDeviceSimulator
                initialMachine={selectedMachine ?? undefined}
                availableMachines={machines}
                onMachineChange={(m) => setSelectedMachine(m)}
              />
            </div>
          </div>
        ) : viewMode === "split" ? (
          <div className="flex-1 min-h-0 min-w-0 overflow-hidden relative z-10 grid grid-cols-1 xl:grid-cols-12 gap-0 animate-fade-in h-full max-h-full">
            {/* Left Column: Desktop Console */}
            <div className="xl:col-span-7 h-full max-h-full min-h-0 min-w-0 overflow-hidden border-r border-[var(--border)] flex flex-col">
              {activeConvId === null ? (
                <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 lg:p-8 relative z-10 flex flex-col items-center">
                  <div className="max-w-xl w-full mx-auto space-y-6 text-center animate-fade-in my-auto py-6">
                    <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-white dark:bg-white/[0.05] border border-slate-200/90 dark:border-white/10 shadow-lg">
                      <Image
                        src={isLight ? "/brand-icon-light.png" : "/brand-icon-dark.png"}
                        alt="MEND-X Industrial Core"
                        width={40}
                        height={40}
                        className="w-10 h-10 object-contain"
                        priority
                      />
                    </div>
                    <div className="space-y-2">
                      <h2 className="text-xl font-bold text-[var(--text-primary)]">
                        Dual Diagnostic Console
                      </h2>
                      <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto leading-relaxed">
                        Desktop engineering workstation paired alongside field technician mobile scanner.
                      </p>
                    </div>
                    <div className="pt-2">
                      <button
                        onClick={() => startNewConversation(selectedMachine ?? undefined)}
                        className="px-6 py-3 rounded-xl bg-gradient-to-r from-teal-600 to-indigo-600 hover:from-teal-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Launch Desktop Troubleshooting</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden relative z-10 h-full max-h-full">
                  <ChatInterface
                    conversationId={activeConvId}
                    machineId={selectedMachine?.id ?? null}
                    onMachineSelect={(id) => {
                      if (!id) {
                        setSelectedMachine(null);
                      } else {
                        const found = machines.find((m) => m.id === id);
                        setSelectedMachine(found || null);
                      }
                    }}
                    onFirstMessage={handleFirstMessage}
                  />
                </div>
              )}
            </div>

            {/* Right Column: Mobile Field Device Simulator */}
            <div className="xl:col-span-5 h-full min-h-0 overflow-y-auto p-4 sm:p-6 bg-slate-950/40 backdrop-blur-sm flex flex-col items-center">
              <div className="my-auto py-4 flex justify-center w-full">
                <MobileDeviceSimulator
                  initialMachine={selectedMachine ?? undefined}
                  availableMachines={machines}
                  onMachineChange={(m) => setSelectedMachine(m)}
                />
              </div>
            </div>
          </div>
        ) : activeConvId === null ? (
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 lg:p-10 relative z-10 flex flex-col items-center">
            <div className="max-w-4xl w-full mx-auto space-y-6 sm:space-y-8 animate-slide-up my-auto py-6">
              
              {/* Center Hero Banner */}
              <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-white dark:bg-white/[0.05] border border-slate-200/90 dark:border-white/10 shadow-lg mb-1">
                  <Image
                    src={isLight ? "/brand-icon-light.png" : "/brand-icon-dark.png"}
                    alt="MEND-X Industrial Core"
                    width={52}
                    height={52}
                    className="w-12 h-12 object-contain"
                    priority
                  />
                </div>

                <div className="space-y-1">
                  <h2 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">
                    MEND-X Diagnostic Operations Center
                  </h2>
                  <p className="text-sm text-[var(--text-muted)] max-w-xl mx-auto leading-relaxed">
                    AI-assisted troubleshooting engine directly grounded on verified OEM documentation, electrical schematics, and live machine telemetry.
                  </p>
                </div>

                {/* Primary Action Button */}
                <div className="pt-2 flex items-center justify-center gap-3">
                  <button
                    onClick={() => startNewConversation(selectedMachine ?? undefined)}
                    className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-teal-600 via-indigo-600 to-indigo-700 hover:from-teal-500 hover:via-indigo-500 hover:to-indigo-600 text-white font-bold text-sm shadow-xl shadow-indigo-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Launch New Diagnostic Session</span>
                    <span className="ml-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-white/20">
                      Enter ↵
                    </span>
                  </button>
                </div>
              </div>

              {/* Connected Machine Selector Grid */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-indigo-500" />
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Target Equipment Fleet
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">
                    {machines.length} Units Indexed
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {machines.slice(0, 4).map((m) => {
                    const isSelected = selectedMachine?.id === m.id;
                    return (
                      <button
                        key={m.id}
                        onClick={() => setSelectedMachine(isSelected ? null : m)}
                        className={`p-3.5 rounded-2xl text-left border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-indigo-500/10 border-indigo-500 shadow-md shadow-indigo-500/10"
                            : "bg-white/80 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/[0.08] hover:border-indigo-300 dark:hover:border-white/20"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2.5">
                          <ManufacturerLogo name={m.name} manufacturer={m.manufacturer} size="xs" />
                          <span className="flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[9px] font-mono text-emerald-500 font-bold">ONLINE</span>
                          </span>
                        </div>
                        <div className="font-bold text-sm text-slate-900 dark:text-white truncate" title={m.name}>
                          {m.name}
                        </div>
                        <div className="text-xs text-slate-500 font-mono mt-0.5 truncate">
                          {m.model || m.manufacturer || "Industrial OEM"}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Common Diagnostic Queries / Fault Trees */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Common Industrial Fault Inquiries
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {COMMON_FAULT_PROBES.map((probe, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        const matched = machines.find((m) =>
                          probe.machine.toLowerCase().includes(m.name.toLowerCase())
                        );
                        startNewConversation(matched ?? undefined);
                      }}
                      className="p-3.5 rounded-2xl bg-white/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] hover:border-amber-400 dark:hover:border-amber-500/40 text-left transition-all flex items-center justify-between group cursor-pointer"
                    >
                      <div className="min-w-0 pr-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                            {probe.code}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {probe.machine}
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {probe.title}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Pipeline Telemetry Strip */}
              <div className="pt-2 border-t border-[var(--border)] grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-white/[0.02] border border-slate-200/60 dark:border-white/[0.05]">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Vector Index</div>
                  <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>pgvector Online</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-white/[0.02] border border-slate-200/60 dark:border-white/[0.05]">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Edge Routing</div>
                  <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 mt-0.5 flex items-center justify-center gap-1">
                    <Zap className="w-3 h-3" />
                    <span>Mini &lt;100ms</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-white/[0.02] border border-slate-200/60 dark:border-white/[0.05]">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Procedural Synthesis</div>
                  <div className="text-xs font-bold text-teal-600 dark:text-cyan-400 mt-0.5">
                    GPT-OSS Active
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-white/[0.02] border border-slate-200/60 dark:border-white/[0.05]">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Hallucination Gate</div>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5 flex items-center justify-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-500" />
                    <span>100% Deterministic</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden relative z-10 h-full max-h-full">
            <ChatInterface
              conversationId={activeConvId}
              machineId={selectedMachine?.id ?? null}
              onMachineSelect={(id) => {
                if (!id) {
                  setSelectedMachine(null);
                } else {
                  const found = machines.find((m) => m.id === id);
                  setSelectedMachine(found || null);
                }
              }}
              onFirstMessage={handleFirstMessage}
            />
          </div>
        )}
      </main>
    </div>
  );
}
