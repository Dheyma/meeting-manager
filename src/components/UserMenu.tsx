"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** The user at the right of the top bar; a click opens the name and what stands in `children`. */
export default function UserMenu({ name, role, children }: { name: string; role?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative ml-auto flex shrink-0">
      <button type="button" aria-expanded={open} aria-label={`${name}: sign out and more`} onClick={() => setOpen(!open)} className="flex cursor-pointer items-center gap-2 px-3 text-sm hover:bg-black/10">
        <span className="hidden max-w-48 truncate 2xl:inline">{name}</span>
        <span aria-hidden className="grid size-7 place-items-center rounded bg-[#017e84] text-xs font-semibold text-white">
          {name.trim().charAt(0).toUpperCase()}
        </span>
      </button>
      {open && (
        <div className="absolute right-2 top-full z-50 mt-1 max-h-[calc(100dvh-4rem)] w-72 overflow-y-auto rounded-lg border border-line bg-white text-gray-900 shadow-lg">
          <p className="px-3 py-3 text-sm font-medium">
            {name}
            {role && <span className="block text-xs font-normal text-gray-500">{role}</span>}
          </p>
          <div onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>{children}</div>
        </div>
      )}
    </div>
  );
}
