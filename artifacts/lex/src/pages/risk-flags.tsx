import { useListRiskFlags } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldAlert, AlertTriangle, Info, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { Link } from "wouter";
import { Button } from "react-day-picker";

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

  const getSeverityIcon = (sev: string) => {
    switch(sev) {
      case 'critical': return <ShieldAlert className="w-5 h-5 text-destructive" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-amber-600" />;
      default: return <Info className="w-5 h-5 text-blue-600" />;
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 font-serif">Global Risk Flags</h1>
          <p className="text-muted-foreground">Comprehensive view of all identified risks across your matters.</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input 
            placeholder="Search risks by description, document, or matter..." 
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <div className="flex bg-muted p-1 rounded-md">
            {['all', 'critical', 'warning', 'info'].map(sev => (
              <button
                key={sev}
                className={`px-3 py-1 text-sm rounded-sm transition-colors ${filterSeverity === sev ? 'bg-background shadow-sm font-medium' : 'text-muted-foreground hover:text-foreground'}`}
                onClick={() => setFilterSeverity(sev)}
              >
                {sev.charAt(0).toUpperCase() + sev.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-4">
              {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : filteredFlags && filteredFlags.length > 0 ? (
            <div className="divide-y border-t-0">
              {filteredFlags.map((flag) => (
                <div key={flag.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-muted/30 transition-colors">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="mt-1">{getSeverityIcon(flag.severity)}</div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="uppercase text-[10px]">{flag.type}</Badge>
                        <Badge variant="secondary" className={
                          flag.severity === 'critical' ? 'bg-destructive/10 text-destructive' : 
                          flag.severity === 'warning' ? 'bg-amber-500/10 text-amber-600' : 
                          'bg-blue-500/10 text-blue-600'
                        }>
                          {flag.severity.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-sm font-medium leading-snug mb-1">{flag.description}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {flag.matterName && <span className="font-medium">{flag.matterName}</span>}
                        {flag.matterName && flag.documentName && <span>•</span>}
                        {flag.documentName && (
                          <Link href={`/documents/${flag.documentId}`} className="hover:text-primary hover:underline transition-colors truncate max-w-[300px]">
                            {flag.documentName}
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <Link href={`/documents/${flag.documentId}`}>
                      <Button variant="outline" size="sm">View Document</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-16 text-center text-muted-foreground flex flex-col items-center">
              <ShieldAlert className="w-10 h-10 opacity-20 mb-3" />
              <p>No risk flags match your criteria.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
