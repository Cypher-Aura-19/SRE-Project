"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutGrid,
  Users,
  ShoppingBag,
  RotateCcw,
  LogOut,
  Store,
  Receipt,
} from "lucide-react";

interface SidebarProps {
  user: { name: string; position: string } | null;
  onLogout: () => void;
}

export function Sidebar({ user, onLogout }: SidebarProps) {
  const pathname = usePathname();
  const isAdmin = user?.position === "Admin";

  // Admin links match legacy system: Dashboard + Employee Management only
  // Note: Item/Coupon management removed - legacy system only read from database files
  const adminLinks = [
    { href: "/admin", label: "Dashboard", icon: LayoutGrid },
    { href: "/admin/employees", label: "Employees", icon: Users },
  ];

  const cashierLinks = [
    { href: "/cashier", label: "Dashboard", icon: LayoutGrid },
    { href: "/cashier/sale", label: "New Sale", icon: ShoppingBag },
    { href: "/cashier/rental", label: "New Rental", icon: Receipt },
    { href: "/cashier/return", label: "Returns", icon: RotateCcw },
  ];

  const links = isAdmin ? adminLinks : cashierLinks;

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-white border-r border-olive-100">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 border-b border-olive-100 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-olive text-cream">
            <Store className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-olive">SG Tech</p>
            <p className="text-xs text-olive-400">POS System</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          <p className="text-[10px] font-semibold text-olive-400 uppercase tracking-wider px-3 mb-3">
            Menu
          </p>
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-olive text-cream"
                    : "text-olive-400 hover:bg-olive-50 hover:text-olive"
                )}
              >
                <link.icon className="h-[18px] w-[18px]" />
                {link.label}
              </Link>
            );
          })}

          {isAdmin && (
            <>
              <div className="my-4 border-t border-olive-100" />
              <p className="text-[10px] font-semibold text-olive-400 uppercase tracking-wider px-3 mb-3">
                Quick Access
              </p>
              <Link
                href="/cashier"
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-olive-400 hover:bg-olive-50 hover:text-olive transition-colors"
              >
                <ShoppingBag className="h-[18px] w-[18px]" />
                Cashier View
              </Link>
            </>
          )}
        </nav>

        {/* User Section */}
        <div className="border-t border-olive-100 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-olive-50 text-olive font-medium text-sm">
              {user?.name?.split(" ").map((n) => n[0]).join("") || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-olive truncate">{user?.name}</p>
              <p className="text-xs text-olive-400">{user?.position}</p>
            </div>
            <button
              onClick={onLogout}
              className="p-2 rounded-lg hover:bg-olive-50 text-olive-400 hover:text-olive transition-colors"
              title="Logout"
            >
              <LogOut className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
