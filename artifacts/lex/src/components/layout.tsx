import { Link, useLocation } from "wouter";
import { 
  Briefcase, 
  FileText, 
  LayoutDashboard, 
  Search, 
  ShieldAlert, 
  FolderSearch,
  Scale
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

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
    <div className="flex min-h-screen bg-background text-foreground dark:bg-[#080d19]">
      {/* Sidebar */}
      <aside className="w-64 border-r bg-sidebar text-sidebar-foreground flex flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-sidebar-border font-bold text-xl tracking-tight gap-2">
          <div className="bg-primary text-primary-foreground p-1.5 rounded flex items-center justify-center">
            <Scale className="w-5 h-5" />
          </div>
          LEX
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            const Icon = item.icon;
            
            return (
              <Link key={item.href} href={item.href}>
                <div 
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer",
                    isActive 
                      ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                      : "hover:bg-sidebar-accent/50 text-sidebar-foreground/80 hover:text-sidebar-foreground"
                  )}
                  data-testid={`nav-${item.label.toLowerCase().replace(" ", "-")}`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-sidebar-accent border border-sidebar-border flex items-center justify-center text-xs font-bold text-sidebar-primary">
              JD
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium leading-none">Jane Doe</span>
              <span className="text-xs text-sidebar-foreground/60 mt-0.5">Partner</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b bg-card flex items-center px-8 md:hidden">
          <div className="font-bold text-xl tracking-tight flex items-center gap-2">
            <Scale className="w-5 h-5 text-primary" />
            LEX
          </div>
        </header>
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
