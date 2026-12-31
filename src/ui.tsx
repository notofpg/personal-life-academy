import type { CSSProperties, ReactNode } from "react";
import { sakaAvatar } from "./assets-data";
import { biboAvatar } from "./assets-data";
import { qoriAvatar } from "./assets-data";

export const TEACHER_AVATAR: Record<string, string> = {
  Saka: sakaAvatar,
  Bibo: biboAvatar,
  Qori: qoriAvatar,
};

export function BigButton(props: {
  children: ReactNode;
  onClick: () => void;
  color?: string;
  edge?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={props.disabled}
      onClick={props.onClick}
      className="btn-chunky font-display min-h-14 w-full rounded-2xl px-5 py-3.5 text-base font-bold leading-tight tracking-wide text-white sm:text-lg"
      style={
        props.disabled
          ? // Nonaktif tetap terbaca: abu permukaan + teks redup gelap,
            // bukan putih di atas warna yang dipudarkan opacity.
            ({
              background: "var(--surface-2)",
              color: "var(--dim)",
              "--btn-edge": "var(--border)",
            } as CSSProperties)
          : ({
              background: props.color ?? "var(--accent)",
              "--btn-edge": props.edge ?? "var(--accent-dark)",
            } as CSSProperties)
      }
    >
      {props.children}
    </button>
  );
}

export function GhostButton(props: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      className="font-display min-h-12 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-5 py-3 text-base font-bold text-[var(--dim)]"
    >
      {props.children}
    </button>
  );
}

export function TeacherBubble(props: { teacher: string; text: string }) {
  return (
    <div className="flex items-start gap-3">
      <img
        src={TEACHER_AVATAR[props.teacher] ?? sakaAvatar}
        alt={`${props.teacher}, gurumu`}
        className="h-12 w-12 shrink-0 rounded-2xl object-cover sm:h-14 sm:w-14"
        width={56}
        height={56}
      />
      <div className="min-w-0 flex-1 rounded-3xl rounded-tl-md bg-[var(--surface)] p-3.5 shadow-sm">
        <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--accent-ink)]">{props.teacher} · gurumu</p>
        <p className="mt-1 text-[15px] font-semibold leading-relaxed">{props.text}</p>
      </div>
    </div>
  );
}

export function Chip(props: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={props.active}
      onClick={props.onClick}
      className={`min-h-11 w-full rounded-3xl border-2 px-1.5 py-2.5 text-center text-sm font-extrabold leading-snug transition-colors ${
        props.active
          ? "border-[var(--accent)] bg-[var(--accent)] text-white"
          : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
      }`}
    >
      {props.active ? "✓ " : ""}{props.label}
    </button>
  );
}
