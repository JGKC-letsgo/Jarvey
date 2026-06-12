import {
  useGetMatter,
  useListMatterDocuments,
  useListResearchQueries,
  useCreateDocument,
  useCreateResearchQuery,
  useAnalyzeDocument,
  getGetMatterQueryKey,
  getListMatterDocumentsQueryKey,
  getListResearchQueriesQueryKey
} from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Search, Plus, Upload, Play, ShieldAlert, CheckCircle, ArrowLeft, BookOpen } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const TYPE_COLORS: Record<string, string> = {
  'M&A': 'bg-violet-50 text-violet-700 border-violet-100',
  'Corporate': 'bg-blue-50 text-blue-700 border-blue-100',
  'Litigation': 'bg-red-50 text-red-700 border-red-100',
  'IP': 'bg-amber-50 text-amber-700 border-amber-100',
  'Employment': 'bg-green-50 text-green-700 border-green-100',
  'Real Estate': 'bg-teal-50 text-teal-700 border-teal-100',
};

export default function MatterDetail() {
  const { matterId: matterIdStr } = useParams();
  const matterId = parseInt(matterIdStr || "0");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: matter, isLoading: matterLoading } = useGetMatter(matterId, { query: { enabled: !!matterId, queryKey: getGetMatterQueryKey(matterId) } });
  const { data: documents, isLoading: docsLoading } = useListMatterDocuments(matterId, { query: { enabled: !!matterId, queryKey: getListMatterDocumentsQueryKey(matterId) } });
  const { data: queries, isLoading: queriesLoading } = useListResearchQueries(matterId, { query: { enabled: !!matterId, queryKey: getListResearchQueriesQueryKey(matterId) } });

  const createDocument = useCreateDocument();
  const createQuery = useCreateResearchQuery();
  const analyzeDoc = useAnalyzeDocument();

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isResearchOpen, setIsResearchOpen] = useState(false);

  const handleUploadDocument = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createDocument.mutate({
      matterId,
      data: {
        name: formData.get("name") as string,
        type: formData.get("type") as string,
        content: formData.get("content") as string,
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMatterDocumentsQueryKey(matterId) });
        setIsUploadOpen(false);
        toast({ title: "Document uploaded" });
      }
    });
  };

  const handleResearchQuery = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createQuery.mutate({
      matterId,
      data: {
        query: formData.get("query") as string,
        jurisdiction: formData.get("jurisdiction") as string,
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListResearchQueriesQueryKey(matterId) });
        setIsResearchOpen(false);
        toast({ title: "Query submitted", description: "AI is generating the answer." });
      }
    });
  };

  const handleAnalyze = (docId: number) => {
    analyzeDoc.mutate({ documentId: docId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMatterDocumentsQueryKey(matterId) });
        toast({ title: "Analysis complete" });
      }
    });
  };

  if (matterLoading) {
    return (
      <div className="p-8 max-w-6xl mx-auto space-y-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!matter) return <div className="p-8 text-sm text-muted-foreground">Matter not found.</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6 animate-in fade-in duration-400">
      <Link href="/matters" className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" /> Matters
      </Link>

      <div>
        <div className="flex items-center gap-2.5 mb-2">
          <span className={cn(
            "text-[11px] font-semibold px-2 py-0.5 rounded-md border",
            TYPE_COLORS[matter.type] || 'bg-muted text-muted-foreground border-border'
          )}>
            {matter.type}
          </span>
          <span className="text-[12px] text-muted-foreground">{matter.clientName}</span>
          <span className={cn(
            "text-[10px] font-semibold uppercase tracking-wide ml-auto",
            matter.status === 'active' ? 'text-green-600' :
            matter.status === 'closed' ? 'text-muted-foreground' : 'text-amber-600'
          )}>
            {matter.status}
          </span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">{matter.name}</h1>
        {matter.description && <p className="text-[13px] text-muted-foreground mt-2 max-w-2xl leading-relaxed">{matter.description}</p>}
      </div>

      <Tabs defaultValue="documents">
        <TabsList className="h-9 p-1">
          <TabsTrigger value="documents" className="gap-1.5 text-[13px] h-7">
            <FileText className="w-3.5 h-3.5" /> Documents
          </TabsTrigger>
          <TabsTrigger value="research" className="gap-1.5 text-[13px] h-7">
            <Search className="w-3.5 h-3.5" /> Research
          </TabsTrigger>
        </TabsList>

        <TabsContent value="documents" className="space-y-4 mt-4">
          <div className="flex justify-between items-center">
            <h2 className="text-[14px] font-semibold">Documents</h2>
            <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="gap-1.5 text-[13px]">
                  <Upload className="w-3.5 h-3.5" /> Upload
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Upload Document</DialogTitle></DialogHeader>
                <form onSubmit={handleUploadDocument} className="space-y-4 pt-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="name">Document Name</Label>
                    <Input id="name" name="name" required />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="type">Document Type</Label>
                    <Select name="type" required defaultValue="NDA">
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NDA">NDA</SelectItem>
                        <SelectItem value="Service Agreement">Service Agreement</SelectItem>
                        <SelectItem value="LOI">LOI</SelectItem>
                        <SelectItem value="Employment">Employment</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="content">Text Content</Label>
                    <Textarea id="content" name="content" className="h-28 text-[13px]" required placeholder="Paste contract text here..." />
                  </div>
                  <Button type="submit" size="sm" className="w-full" disabled={createDocument.isPending}>
                    {createDocument.isPending ? "Uploading..." : "Upload"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="border-border">
            <CardContent className="p-0">
              {docsLoading ? (
                <div className="p-5 space-y-3">
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                </div>
              ) : documents && documents.length > 0 ? (
                <div className="divide-y divide-border">
                  {documents.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between px-5 py-4 hover:bg-muted/30 transition-colors">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <FileText className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                        <div className="min-w-0">
                          <Link href={`/documents/${doc.id}`} className="text-[13px] font-medium hover:underline line-clamp-1">{doc.name}</Link>
                          <div className="flex items-center gap-2 mt-0.5 text-[11px] text-muted-foreground">
                            <span>{doc.type}</span>
                            <span>·</span>
                            <span className={doc.status === 'analyzed' ? 'text-green-600 font-medium' : 'text-amber-600'}>
                              {doc.status}
                            </span>
                            {doc.riskLevel !== 'none' && (
                              <>
                                <span>·</span>
                                <span className={cn("flex items-center gap-1", doc.riskLevel === 'critical' || doc.riskLevel === 'high' ? 'text-destructive' : 'text-amber-600')}>
                                  <ShieldAlert className="w-3 h-3" /> {doc.riskLevel} risk
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="shrink-0 ml-4">
                        {doc.status === 'pending' || doc.status === 'under-review' ? (
                          <Button size="sm" variant="outline" className="h-7 text-[12px] px-2.5 gap-1" onClick={() => handleAnalyze(doc.id)} disabled={analyzeDoc.isPending}>
                            <Play className="w-3 h-3" /> Analyze
                          </Button>
                        ) : (
                          <Link href={`/documents/${doc.id}`}>
                            <Button size="sm" variant="outline" className="h-7 text-[12px] px-2.5">View</Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-16 text-center text-muted-foreground">
                  <p className="text-[13px]">No documents yet. Upload one to get started.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="research" className="space-y-4 mt-4">
          <div className="flex justify-between items-center">
            <h2 className="text-[14px] font-semibold">Research Queries</h2>
            <Dialog open={isResearchOpen} onOpenChange={setIsResearchOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="gap-1.5 text-[13px]">
                  <Search className="w-3.5 h-3.5" /> New Query
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Submit Research Query</DialogTitle></DialogHeader>
                <form onSubmit={handleResearchQuery} className="space-y-4 pt-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="query">Question</Label>
                    <Textarea id="query" name="query" required className="h-28 text-[13px]" placeholder="e.g. What are the standard indemnification carve-outs in Delaware?" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="jurisdiction">Jurisdiction <span className="text-muted-foreground font-normal">(optional)</span></Label>
                    <Input id="jurisdiction" name="jurisdiction" placeholder="e.g. Delaware, UK, California" />
                  </div>
                  <Button type="submit" size="sm" className="w-full" disabled={createQuery.isPending}>
                    {createQuery.isPending ? "Generating..." : "Ask AI"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-4">
            {queriesLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>
            ) : queries && queries.length > 0 ? (
              queries.map((q) => (
                <Card key={q.id} className="border-border">
                  <CardHeader className="pb-3 border-b border-border">
                    <CardTitle className="text-[14px] font-semibold leading-snug">{q.query}</CardTitle>
                    {q.jurisdiction && (
                      <div className="text-[11px] text-muted-foreground mt-1">
                        Jurisdiction: <span className="font-medium text-foreground">{q.jurisdiction}</span>
                      </div>
                    )}
                  </CardHeader>
                  <CardContent className="pt-4">
                    <p className="text-[13px] leading-relaxed text-muted-foreground">{q.answer}</p>
                    {q.citations && q.citations.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-border">
                        <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60 mb-2">Citations</div>
                        <ul className="space-y-1">
                          {q.citations.map((cit, i) => (
                            <li key={i} className="text-[12px] text-blue-600 font-medium">{cit}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="py-16 text-center text-muted-foreground border border-dashed rounded-xl bg-muted/20">
                <BookOpen className="w-7 h-7 opacity-30 mx-auto mb-2" />
                <p className="text-[13px]">No research queries yet for this matter.</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
