"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getStoredUser, clearStoredUser, AuthUser } from "@/lib/auth";
import { logActionAs } from "@/lib/log";
import Link from "next/link";
import Image from "next/image";
import { Toaster } from "react-hot-toast";
import { LayoutGrid, LogOut } from "lucide-react";
import BrandTile from "@/components/BrandTile";
import NavLinks, { HomeGrid } from "@/components/NavLinks";
import UserMenu from "@/components/UserMenu";
import dheymaLogo from "../../public/dheyma-logo.png";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored && pathname !== "/login") {
      router.replace("/login");
      return;
    }
    setUser(stored);
    setReady(true);
  }, [pathname, router]);

  async function logout() {
    if (user) {
      await logActionAs(user.personId, user.name, "Logged out", "auth");
    }
    clearStoredUser();
    setUser(null);
    router.replace("/login");
  }

  if (!ready && pathname !== "/login") return null;

  if (pathname === "/login") {
    return (
      <>
        <Toaster position="top-right" />
        {children}
      </>
    );
  }

  const userMenu = (
    <UserMenu name={user?.name ?? ""}>
      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={logout}
          className="flex w-full cursor-pointer items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
        >
          <LogOut size={15} aria-hidden />
          Logout
        </button>
      </div>
    </UserMenu>
  );

  if (pathname === "/home") {
    return (
      <>
        <Toaster position="top-right" />
        <div className="relative min-h-dvh bg-[radial-gradient(circle_at_15%_10%,var(--color-tint),transparent_45%),radial-gradient(circle_at_90%_80%,var(--color-tint),transparent_50%)] bg-[#eceff3] pb-12 pt-10">
          <div className="absolute right-0 top-0 z-40 flex h-[46px] text-gray-700">{userMenu}</div>
          <div className="mb-9 flex flex-col items-center px-3 text-center">
            <Image src={dheymaLogo} alt="Dheyma" className="h-[100px] w-auto" priority unoptimized />
            <p className="mt-1 text-sm text-gray-700">Dheyma Global Ventures Pvt. Ltd.</p>
            <h1 className="text-2xl font-semibold text-ink">MMS</h1>
            <p className="text-sm text-gray-700">Meeting Management System</p>
          </div>
          <HomeGrid />
        </div>
      </>
    );
  }

  // Frame in the style of Odoo (same as EXPERTS and FABS): a slim top bar, the page below over the full width.
  return (
    <>
      <Toaster position="top-right" />
      <header className="sticky top-0 z-40 flex h-[46px] items-stretch bg-primary text-white print:hidden">
        <BrandTile />
        <Link href="/home" aria-label="Home menu" title="Home menu" className="flex w-12 shrink-0 items-center justify-center hover:bg-black/10">
          <LayoutGrid size={19} aria-hidden />
        </Link>
        <NavLinks />
        {userMenu}
      </header>
      <main className="min-w-0 overflow-x-clip px-3 py-4 md:px-4">
        <div className="page">{children}</div>
      </main>
    </>
  );
}
