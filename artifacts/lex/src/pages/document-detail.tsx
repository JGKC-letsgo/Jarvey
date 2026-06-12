import { useGetDocument, useGetDocumentAnalysis, getGetDocumentQueryKey, getGetDocumentAnalysisQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShieldAlert, CheckCircle, FileText, AlertTriangle, Info, ArrowLeft, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function DocumentDetail() {
  const { documentId: docIdStr } = useParams();
  const documentId = parseInt(docIdStr || "0");

  const { data: document, isLoading: docLoading } = useGetDocument(documentId, { query: { enabled: !!documentId, queryKey: getGetDocumentQueryKey(documentId) } });
  const { data: analysis, isLoading: analysisLoading } = useGetDocumentAnalysis(documentId, { query: { enabled: !!documentId, queryKey: getGetDocumentAnalysisQueryKey(documentId) } });

  if (docLoading || analysisLoading) {
    return (
      <div className="p-8 max-w-6xl mx-auto space-y-4">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!document) return <div className="p-8 text-sm text-muted-foreground">Document not found.</div>;

  const riskLevel = analysis?.overallRisk || document.riskLevel;

  const RISK_CONFIG = {
    critical: { label: 'Critical Risk', cls: 'bg-red-50 text-red-700 border-red-200' },
    high:     { label: 'High Risk',     cls: 'bg-red-50 text-red-700 border-red-200' },
    medium:   { label: 'Medium Risk',   cls: 'bg-amber-50 text-amber-700 border-amber-200' },
    low:      { label: 'Low Risk',      cls: 'bg-green-50 text-green-700 border-green-200' },
    none:     { label: 'No Risk',       cls: 'bg-muted text-muted-foreground border-border' },
  };

  const SEV_CONFIG = {
    critical: { icon: ShieldAlert, color: 'text-red-500', bar: 'bg-red-500', badge: 'bg-red-50 text-red-700 border-red-100' },
    warning:  { icon: AlertTriangle, color: 'text-amber-500', bar: 'bg-amber-500', badge: 'bg-amber-50 text-amber-700 border-amber-100' },
    info:     { icon: Info, color: 'text-blue-500', bar: 'bg-blue-500', badge: 'bg-blue-50 text-blue-700 border-blue-100' },
  };

  const riskCfg = RISK_CONFIG[riskLevel as keyof typeof RISK_CONFIG] || RISK_CONFIG.none;

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6 animate-in fade-in duration-400">
      <Link href={`/matters/${document.matterId}`} className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Matter
      </Link>

      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md border bg-muted text-muted-foreground border-border">
              {document.type}
            </span>
            <span className={cn("text-[11px] font-semibold px-2 py-0.5 rounded-md border", riskCfg.cls)}>
              {riskCfg.label}
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{document.name}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {analysis && (
            <Card className="border-border">
              <CardHeader className="pb-3 border-b border-border">
                <CardTitle className="text-[14px] font-semibold">Executive Summary</CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <p className="text-[13px] leading-relaxed text-muted-foreground">{analysis.summary}</p>
              </CardContent>
            </Card>
          )}

          <Tabs defaultValue="flags">
            <TabsList className="h-9 p-1">
              <TabsTrigger value="flags" className="gap-1.5 text-[13px] h-7">
                <ShieldAlert className="w-3.5 h-3.5" /> Risks ({analysis?.riskFlags?.length || 0})
              </TabsTrigger>
              <TabsTrigger value="playbook" className="gap-1.5 text-[13px] h-7">
                <CheckCircle className="w-3.5 h-3.5" /> Playbook
              </TabsTrigger>
              <TabsTrigger value="content" className="gap-1.5 text-[13px] h-7">
                <FileText className="w-3.5 h-3.5" /> Original Text
              </TabsTrigger>
            </TabsList>

            <TabsContent value="flags" className="space-y-3 mt-4">
              {analysis?.riskFlags && analysis.riskFlags.length > 0 ? (
                analysis.riskFlags.map((flag) => {
                  const cfg = SEV_CONFIG[flag.severity as keyof typeof SEV_CONFIG] || SEV_CONFIG.info;
                  const FlagIcon = cfg.icon;
                  return (
                    <Card key={flag.id} className={cn("border-l-[3px] border-border", `border-l-[${cfg.bar}]`)} style={{ borderLeftColor: flag.severity === 'critical' ? '#ef4444' : flag.severity === 'warning' ? '#f59e0b' : '#3b82f6' }}>
                      <CardContent className="p-5 space-y-3">
                        <div className="flex items-center gap-2">
                          <FlagIcon className={cn("w-4 h-4 shrink-0", cfg.color)} />
                          <span className="text-[13px] font-semibold capitalize">{flag.type} Risk</span>
                          <span className={cn("ml-auto text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded border", cfg.badge)}>
                            {flag.severity}
                          </span>
                        </div>
                        <div>
                          <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60 mb-1">Issue</div>
                          <p className="text-[13px] font-medium leading-snug">{flag.description}</p>
                        </div>
                        {flag.clauseText && (
                          <div className="bg-muted/50 rounded-lg border border-border p-3 font-mono text-[11px] text-muted-foreground overflow-x-auto">
                            "{flag.clauseText}"
                          </div>
                        )}
                        {flag.recommendation && (
                          <div>
                            <div className="text-[10px] font-semibold uppercase tracking-widest text-blue-500/80 mb-1">Recommendation</div>
                            <p className="text-[13px] text-muted-foreground leading-relaxed">{flag.recommendation}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })
              ) : (
                <Card className="border-border">
                  <CardContent className="py-16 text-center text-muted-foreground">
                    <CheckCircle className="w-7 h-7 opacity-30 mx-auto mb-2" />
                    <p className="text-[13px]">No risk flags found in this document.</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="playbook" className="mt-4">
              <Card className="border-border">
                <CardContent className="p-0">
                  <div className="divide-y divide-border">
                    {analysis?.playbookResults?.map((check) => (
                      <div key={check.id} className="px-5 py-3.5 flex items-start gap-3">
                        {check.result === 'pass' ?
                          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 shrink-0" /> :
                         check.result === 'flag' ?
                          <ShieldAlert className="w-4 h-4 text-red-500 mt-0.5 shrink-0" /> :
                          <XCircle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                        }
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <span className="text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-widest">{check.category}</span>
                              <h4 className="text-[13px] font-medium">{check.checkName}</h4>
                            </div>
                            <span className={cn(
                              "text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded border shrink-0",
                              check.result === 'pass' ? 'bg-green-50 text-green-700 border-green-100' :
                              check.result === 'flag' ? 'bg-red-50 text-red-700 border-red-100' :
                              'bg-amber-50 text-amber-700 border-amber-100'
                            )}>
                              {check.result === 'missing' ? 'missing' : check.result}
                            </span>
                          </div>
                          {check.detail && <p className="text-[12px] text-muted-foreground mt-0.5 leading-relaxed">{check.detail}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="content" className="mt-4">
              <Card className="border-border">
                <CardContent className="p-5">
                  <div className="font-mono text-[12px] whitespace-pre-wrap text-muted-foreground leading-relaxed">
                    {document.content || "No original text available."}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-4">
          <Card className="border-border">
            <CardHeader className="pb-3 border-b border-border">
              <CardTitle className="text-[14px] font-semibold">Recommendations</CardTitle>
            </CardHeader>
            <CardContent className="p-5">
              {analysis?.recommendations && analysis.recommendations.length > 0 ? (
                <ul className="space-y-3">
                  {analysis.recommendations.map((rec, i) => (
                    <li key={i} className="flex gap-2.5 text-[13px] text-muted-foreground leading-relaxed">
                      <span className="text-foreground font-bold mt-0.5 shrink-0">·</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[13px] text-muted-foreground">No specific recommendations.</p>
              )}
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-3 border-b border-border">
              <CardTitle className="text-[14px] font-semibold">Details</CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-3 text-[13px]">
              {[
                { label: 'Status', value: document.status },
                { label: 'Type', value: document.type },
                { label: 'Uploaded', value: new Date(document.uploadedAt).toLocaleDateString() },
                ...(document.analyzedAt ? [{ label: 'Analyzed', value: new Date(document.analyzedAt).toLocaleDateString() }] : []),
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-medium capitalize">{value}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
