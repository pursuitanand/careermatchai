"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  FileText,
  Github,
  LayoutDashboard,
  MessageSquareText,
  Sparkles,
  Target,
  TrendingUp,
  Wand2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/resumes", label: "Resumes", icon: FileText },
  { href: "/job-match", label: "Job Match", icon: Target },
  { href: "/cover-letter", label: "Cover Letter", icon: Wand2 },
  { href: "/interview", label: "Interview Prep", icon: MessageSquareText },
  { href: "/star-generator", label: "STAR Generator", icon: Sparkles },
  { href: "/skill-gap", label: "Skill Gap", icon: TrendingUp },
  { href: "/ats-optimizer", label: "ATS Optimizer", icon: FileText },
  { href: "/github-analysis", label: "GitHub Analysis", icon: Github },
  { href: "/schedule", label: "Schedule", icon: CalendarClock },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 border-r bg-card md:block">
      <div className="flex h-14 items-center border-b px-6 font-semibold">CareerMatchAI</div>
      <nav className="flex flex-col gap-1 p-3">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname?.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
