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
import { FileText, Search, Plus, Upload, Play, ShieldAlert, CheckCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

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
        toast({ title: "Document Uploaded", description: "The document is now available for analysis." });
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
        toast({ title: "Query Submitted", description: "AI is analyzing the research query." });
      }
    });
  };

  const handleAnalyze = (docId: number) => {
    analyzeDoc.mutate({ documentId: docId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMatterDocumentsQueryKey(matterId) });
        toast({ title: "Analysis Complete", description: "Document analysis finished." });
      }
    });
  };

  if (matterLoading) {
    return <div className="p-8 space-y-4"><Skeleton className="h-12 w-1/3" /><Skeleton className="h-32 w-full" /></div>;
  }

  if (!matter) {
    return <div className="p-8">Matter not found.</div>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs font-medium px-2 py-1 bg-secondary text-secondary-foreground rounded-md">
              {matter.type}
            </span>
            <span className="text-sm text-muted-foreground">{matter.clientName}</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight font-serif">{matter.name}</h1>
          {matter.description && <p className="text-muted-foreground mt-2 max-w-2xl">{matter.description}</p>}
        </div>
      </div>

      <Tabs defaultValue="documents">
        <TabsList className="mb-4">
          <TabsTrigger value="documents" className="gap-2"><FileText className="w-4 h-4" /> Documents</TabsTrigger>
          <TabsTrigger value="research" className="gap-2"><Search className="w-4 h-4" /> Research</TabsTrigger>
        </TabsList>
        
        <TabsContent value="documents" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Documents</h2>
            <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2"><Upload className="w-4 h-4" /> Upload Document</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Upload Document</DialogTitle></DialogHeader>
                <form onSubmit={handleUploadDocument} className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Document Name</Label>
                    <Input id="name" name="name" required />
                  </div>
                  <div className="space-y-2">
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
                  <div className="space-y-2">
                    <Label htmlFor="content">Text Content (Simulated upload)</Label>
                    <Textarea id="content" name="content" className="h-32" required />
                  </div>
                  <Button type="submit" className="w-full" disabled={createDocument.isPending}>
                    {createDocument.isPending ? "Uploading..." : "Upload"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardContent className="p-0">
              {docsLoading ? (
                <div className="p-4 space-y-3"><Skeleton className="h-12 w-full"/><Skeleton className="h-12 w-full"/></div>
              ) : documents && documents.length > 0 ? (
                <div className="divide-y">
                  {documents.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                      <div className="flex items-start gap-4">
                        <FileText className="w-8 h-8 text-primary mt-1" />
                        <div>
                          <Link href={`/documents/${doc.id}`} className="font-medium hover:underline text-lg">{doc.name}</Link>
                          <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                            <span>{doc.type}</span>
                            <span>•</span>
                            <span className={doc.status === 'analyzed' ? 'text-green-600' : 'text-amber-600'}>
                              {doc.status.toUpperCase()}
                            </span>
                            {doc.riskLevel !== 'none' && (
                              <>
                                <span>•</span>
                                <span className={`flex items-center gap-1 ${doc.riskLevel === 'critical' || doc.riskLevel === 'high' ? 'text-destructive' : 'text-amber-600'}`}>
                                  <ShieldAlert className="w-3 h-3" /> {doc.riskLevel} risk
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {doc.status === 'pending' || doc.status === 'under-review' ? (
                          <Button size="sm" variant="outline" onClick={() => handleAnalyze(doc.id)} disabled={analyzeDoc.isPending}>
                            <Play className="w-4 h-4 mr-2" /> Analyze
                          </Button>
                        ) : (
                          <Link href={`/documents/${doc.id}`}>
                            <Button size="sm" variant="secondary">View Analysis</Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center text-muted-foreground">
                  No documents found. Upload one to get started.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="research" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">AI Research Queries</h2>
            <Dialog open={isResearchOpen} onOpenChange={setIsResearchOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2"><Search className="w-4 h-4" /> New Query</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Submit Research Query</DialogTitle></DialogHeader>
                <form onSubmit={handleResearchQuery} className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="query">Question / Query</Label>
                    <Textarea id="query" name="query" required className="h-32" placeholder="e.g. What are the standard indemnification carve-outs in Delaware for this type of SaaS agreement?" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="jurisdiction">Jurisdiction (Optional)</Label>
                    <Input id="jurisdiction" name="jurisdiction" placeholder="e.g. Delaware, UK, California" />
                  </div>
                  <Button type="submit" className="w-full" disabled={createQuery.isPending}>
                    {createQuery.isPending ? "Generating Answer..." : "Ask AI"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-4">
            {queriesLoading ? (
              <div className="space-y-4"><Skeleton className="h-32 w-full"/><Skeleton className="h-32 w-full"/></div>
            ) : queries && queries.length > 0 ? (
              queries.map((q) => (
                <Card key={q.id}>
                  <CardHeader className="pb-2 bg-muted/20">
                    <CardTitle className="text-md font-medium leading-snug">{q.query}</CardTitle>
                    {q.jurisdiction && <div className="text-xs text-muted-foreground mt-1">Jurisdiction: {q.jurisdiction}</div>}
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      {q.answer}
                    </div>
                    {q.citations && q.citations.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-border/50">
                        <h4 className="text-xs font-semibold uppercase tracking-wider mb-2 text-muted-foreground">Citations</h4>
                        <ul className="text-xs space-y-1">
                          {q.citations.map((cit, i) => <li key={i} className="text-primary">{cit}</li>)}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="p-12 text-center text-muted-foreground">
                  No research queries yet for this matter.
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
