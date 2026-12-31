"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, ClipboardList, LayoutDashboard, ListChecks, Users } from "lucide-react";

const LINKS = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard", color: "#1d5a8c" },
  { href: "/meetings", icon: CalendarDays, label: "Meetings", color: "#d9661f" },
  { href: "/action-items", icon: ListChecks, label: "Action Items", color: "#218838" },
  { href: "/people", icon: Users, label: "People", color: "#8560d8" },
  { href: "/system-log", icon: ClipboardList, label: "System Log", color: "#7a5c91" },
];

/** In the top bar: every section on wide screens, the open section's name on phones. */
export default function NavLinks() {
  const pathname = usePathname();
  const here = LINKS.find((l) => (l.href === "/" ? pathname === "/" : pathname.startsWith(l.href)));
  return (
    <>
      <span className="flex min-w-0 items-center truncate px-2 text-[17px] font-medium md:hidden">{here?.label}</span>
      <nav aria-label="Sections" className="hidden min-w-0 overflow-x-auto [scrollbar-width:none] md:flex">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={l === here ? "page" : undefined}
            className={`flex shrink-0 items-center whitespace-nowrap px-3 text-sm hover:bg-black/10 ${l === here ? "bg-black/15 font-medium" : ""}`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </>
  );
}

/** The home menu: an icon for every section. */
export function HomeGrid() {
  return (
    <nav aria-label="Home menu" className="mx-auto grid max-w-3xl grid-cols-3 gap-x-3 gap-y-7 px-3 md:grid-cols-5">
      {LINKS.map(({ href, label, icon: Icon, color }) => (
        <Link key={href} href={href} className="group flex flex-col items-center gap-2 text-center text-sm leading-tight text-gray-900">
          <span className="grid size-[72px] place-items-center rounded-[10px] bg-white shadow-md transition group-hover:-translate-y-0.5 group-hover:shadow-lg md:size-[78px]" style={{ color }}>
            <Icon size={38} strokeWidth={1.8} aria-hidden />
          </span>
          {label}
        </Link>
      ))}
    </nav>
  );
}
