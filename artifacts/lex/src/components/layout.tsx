import { Link, useLocation } from "wouter";
import {
  Briefcase,
  LayoutDashboard,
  Search,
  ShieldAlert,
  FolderSearch,
  Scale
} from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/matters", label: "Matters", icon: Briefcase },
    { href: "/research", label: "Research", icon: Search },
    { href: "/due-diligence", label: "Due Diligence", icon: FolderSearch },
    { href: "/risk-flags", label: "Risk Flags", icon: ShieldAlert },
  ];

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside className="w-56 border-r border-border bg-sidebar flex flex-col hidden md:flex shrink-0">
        {/* Logo */}
        <div className="h-14 flex items-center px-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 bg-foreground rounded-md flex items-center justify-center">
              <Scale className="w-3.5 h-3.5 text-background" />
            </div>
            <span className="font-semibold text-sm tracking-tight text-sidebar-foreground">Jarvey</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-3 space-y-px">
          <div className="px-2 pt-1 pb-2">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">Workspace</span>
          </div>
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            const Icon = item.icon;

            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] font-medium transition-all cursor-pointer",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
                  )}
                  data-testid={`nav-${item.label.toLowerCase().replace(" ", "-")}`}
                >
                  <Icon className={cn("w-4 h-4 shrink-0", isActive ? "opacity-100" : "opacity-60")} />
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-2.5 px-2.5 py-1.5">
            <div className="w-7 h-7 rounded-full bg-foreground text-background text-[11px] font-semibold flex items-center justify-center shrink-0">
              JD
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-medium text-sidebar-foreground leading-none truncate">Jane Doe</div>
              <div className="text-[11px] text-muted-foreground mt-0.5 truncate">Partner</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-background">
        <header className="h-14 border-b border-border flex items-center px-6 md:hidden bg-sidebar">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 bg-foreground rounded-md flex items-center justify-center">
              <Scale className="w-3.5 h-3.5 text-background" />
            </div>
            <span className="font-semibold text-sm tracking-tight">Jarvey</span>
          </div>
        </header>
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
