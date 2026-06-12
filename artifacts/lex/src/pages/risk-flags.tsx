import { useListRiskFlags } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldAlert, AlertTriangle, Info, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function RiskFlags() {
  const { data: flags, isLoading } = useListRiskFlags();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSeverity, setFilterSeverity] = useState<string>("all");

  const filteredFlags = flags?.filter(f => {
    const matchesSearch = f.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (f.documentName && f.documentName.toLowerCase().includes(searchTerm.toLowerCase())) ||
                          (f.matterName && f.matterName.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesSev = filterSeverity === "all" || f.severity === filterSeverity;
    return matchesSearch && matchesSev;
  });

  const SEV_CONFIG = {
    critical: { icon: ShieldAlert, color: 'text-red-500', dot: 'bg-red-500', badge: 'bg-red-50 text-red-700 border-red-100' },
    warning:  { icon: AlertTriangle, color: 'text-amber-500', dot: 'bg-amber-500', badge: 'bg-amber-50 text-amber-700 border-amber-100' },
    info:     { icon: Info, color: 'text-blue-500', dot: 'bg-blue-500', badge: 'bg-blue-50 text-blue-700 border-blue-100' },
  };

  const filters = ['all', 'critical', 'warning', 'info'];

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6 animate-in fade-in duration-400">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Risk Flags</h1>
        <p className="text-sm text-muted-foreground mt-1">All identified risks across your matters.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search risks..."
            className="pl-8 h-9 text-[13px]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center bg-muted/60 p-0.5 rounded-lg border border-border h-9">
          {filters.map(sev => (
            <button
              key={sev}
              className={cn(
                "px-3 py-1 text-[12px] font-medium rounded-md transition-all capitalize",
                filterSeverity === sev
                  ? 'bg-background shadow-sm text-foreground border border-border'
                  : 'text-muted-foreground hover:text-foreground'
              )}
              onClick={() => setFilterSeverity(sev)}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      <Card className="border-border">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-5 space-y-3">
              {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : filteredFlags && filteredFlags.length > 0 ? (
            <div className="divide-y divide-border">
              {filteredFlags.map((flag) => {
                const cfg = SEV_CONFIG[flag.severity as keyof typeof SEV_CONFIG] || SEV_CONFIG.info;
                const SevIcon = cfg.icon;
                return (
                  <div key={flag.id} className="px-5 py-4 flex items-start gap-4 hover:bg-muted/30 transition-colors">
                    <SevIcon className={cn("w-4 h-4 mt-0.5 shrink-0", cfg.color)} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={cn("text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded border", cfg.badge)}>
                          {flag.severity}
                        </span>
                        <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide border border-border px-1.5 py-0.5 rounded">
                          {flag.type}
                        </span>
                      </div>
                      <p className="text-[13px] font-medium leading-snug">{flag.description}</p>
                      <div className="flex items-center gap-1.5 mt-1 text-[11px] text-muted-foreground">
                        {flag.matterName && <span className="font-medium">{flag.matterName}</span>}
                        {flag.matterName && flag.documentName && <span>·</span>}
                        {flag.documentName && (
                          <Link href={`/documents/${flag.documentId}`} className="hover:text-foreground hover:underline truncate max-w-[240px] transition-colors">
                            {flag.documentName}
                          </Link>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0">
                      <Link href={`/documents/${flag.documentId}`}>
                        <Button variant="outline" size="sm" className="h-7 text-[12px] px-2.5">View</Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-20 text-center text-muted-foreground flex flex-col items-center">
              <ShieldAlert className="w-8 h-8 opacity-20 mb-2" />
              <p className="text-sm">No risk flags match your criteria.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
