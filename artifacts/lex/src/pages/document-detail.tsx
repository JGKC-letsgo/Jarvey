import { useGetDocument, useGetDocumentAnalysis, getGetDocumentQueryKey, getGetDocumentAnalysisQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShieldAlert, CheckCircle, FileText, AlertTriangle, Info, ArrowLeft } from "lucide-react";

export default function DocumentDetail() {
  const { documentId: docIdStr } = useParams();
  const documentId = parseInt(docIdStr || "0");

  const { data: document, isLoading: docLoading } = useGetDocument(documentId, { query: { enabled: !!documentId, queryKey: getGetDocumentQueryKey(documentId) } });
  const { data: analysis, isLoading: analysisLoading } = useGetDocumentAnalysis(documentId, { query: { enabled: !!documentId, queryKey: getGetDocumentAnalysisQueryKey(documentId) } });

  if (docLoading || analysisLoading) {
    return <div className="p-8 space-y-4"><Skeleton className="h-12 w-1/3" /><Skeleton className="h-64 w-full" /></div>;
  }

  if (!document) {
    return <div className="p-8">Document not found.</div>;
  }

  const getRiskColor = (level: string) => {
    switch(level) {
      case 'critical': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'high': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'medium': return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
      case 'low': return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getSeverityIcon = (sev: string) => {
    switch(sev) {
      case 'critical': return <ShieldAlert className="w-5 h-5 text-destructive" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-amber-600" />;
      default: return <Info className="w-5 h-5 text-blue-600" />;
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <Link href={`/matters/${document.matterId}`} className="hover:text-primary transition-colors flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> Back to Matter
        </Link>
      </div>

      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline">{document.type}</Badge>
            <Badge variant="secondary" className={getRiskColor(analysis?.overallRisk || document.riskLevel)}>
              {(analysis?.overallRisk || document.riskLevel).toUpperCase()} RISK
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight font-serif">{document.name}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {analysis && (
            <Card>
              <CardHeader className="bg-muted/20 border-b pb-4">
                <CardTitle className="text-lg">Executive Summary</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <p className="leading-relaxed text-sm md:text-base">{analysis.summary}</p>
              </CardContent>
            </Card>
          )}

          <Tabs defaultValue="flags">
            <TabsList>
              <TabsTrigger value="flags" className="gap-2">
                <ShieldAlert className="w-4 h-4" /> Risk Flags ({analysis?.riskFlags?.length || 0})
              </TabsTrigger>
              <TabsTrigger value="playbook" className="gap-2">
                <CheckCircle className="w-4 h-4" /> Playbook Checks
              </TabsTrigger>
              <TabsTrigger value="content" className="gap-2">
                <FileText className="w-4 h-4" /> Original Text
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="flags" className="space-y-4 pt-4">
              {analysis?.riskFlags && analysis.riskFlags.length > 0 ? (
                analysis.riskFlags.map((flag) => (
                  <Card key={flag.id} className="border-l-4 overflow-hidden" style={{ borderLeftColor: flag.severity === 'critical' ? 'hsl(var(--destructive))' : flag.severity === 'warning' ? '#d97706' : '#2563eb' }}>
                    <CardHeader className="py-3 bg-muted/10">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          {getSeverityIcon(flag.severity)}
                          <CardTitle className="text-base font-semibold capitalize">{flag.type} Risk</CardTitle>
                        </div>
                        <Badge variant="outline" className="uppercase text-xs">{flag.severity}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="py-4 space-y-4">
                      <div>
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Issue</h4>
                        <p className="text-sm font-medium">{flag.description}</p>
                      </div>
                      {flag.clauseText && (
                        <div className="bg-muted/30 p-3 rounded-md border border-border/50 font-mono text-xs overflow-x-auto">
                          "{flag.clauseText}"
                        </div>
                      )}
                      {flag.recommendation && (
                        <div>
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">Recommendation</h4>
                          <p className="text-sm text-muted-foreground">{flag.recommendation}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card><CardContent className="p-8 text-center text-muted-foreground">No risk flags found in this document.</CardContent></Card>
              )}
            </TabsContent>

            <TabsContent value="playbook" className="pt-4">
              <Card>
                <CardContent className="p-0">
                  <div className="divide-y">
                    {analysis?.playbookResults?.map((check) => (
                      <div key={check.id} className="p-4 flex items-start gap-4">
                        {check.result === 'pass' ? <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" /> :
                         check.result === 'flag' ? <ShieldAlert className="w-5 h-5 text-destructive mt-0.5" /> :
                         <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />}
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <h4 className="font-medium text-sm">{check.checkName || check.category}</h4>
                            <span className="text-xs uppercase font-medium">{check.result}</span>
                          </div>
                          {check.detail && <p className="text-sm text-muted-foreground mt-1">{check.detail}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="content" className="pt-4">
              <Card>
                <CardContent className="p-6">
                  <div className="font-mono text-sm whitespace-pre-wrap">
                    {document.content || "No original text available."}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="bg-muted/20 border-b pb-4">
              <CardTitle className="text-lg">Recommendations</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {analysis?.recommendations && analysis.recommendations.length > 0 ? (
                <ul className="space-y-3">
                  {analysis.recommendations.map((rec, i) => (
                    <li key={i} className="flex gap-2 text-sm">
                      <span className="text-primary font-bold">•</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No specific recommendations.</p>
              )}
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="bg-muted/20 border-b pb-4">
              <CardTitle className="text-lg">Metadata</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <span className="font-medium capitalize">{document.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Type</span>
                <span className="font-medium">{document.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Uploaded</span>
                <span className="font-medium">{new Date(document.uploadedAt).toLocaleDateString()}</span>
              </div>
              {document.analyzedAt && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Analyzed</span>
                  <span className="font-medium">{new Date(document.analyzedAt).toLocaleDateString()}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
