"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ScanSearch, FileText, BriefcaseBusiness, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "ATS Checker", href: "/ats-checker", icon: ScanSearch },
  { label: "Resume Builder", href: "/resume-builder", icon: FileText },
  { label: "Application Tracker", href: "/application-tracker", icon: BriefcaseBusiness },
];

export default function Sidebar({ onNavClick }: { onNavClick?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex flex-col h-full py-4">
      <div className="px-4 mb-6">
      </div>

      <nav className="flex-1 px-2 space-y-1">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavClick}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="size-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
