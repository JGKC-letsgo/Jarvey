import { useListMatters, useListResearchQueries, useCreateResearchQuery, getListResearchQueriesQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Search, Plus, BookOpen } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Research() {
  const { data: matters } = useListMatters();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createQuery = useCreateResearchQuery();

  const [isNewQueryOpen, setIsNewQueryOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const handleNewQuery = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const matterId = parseInt(formData.get("matterId") as string);

    if (!matterId) {
      toast({ title: "Error", description: "Please select a matter.", variant: "destructive" });
      return;
    }

    createQuery.mutate({
      matterId,
      data: {
        query: formData.get("query") as string,
        jurisdiction: formData.get("jurisdiction") as string,
      }
    }, {
      onSuccess: () => {
        setIsNewQueryOpen(false);
        toast({ title: "Query submitted", description: "AI research generated." });
      }
    });
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-400">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Legal Research</h1>
          <p className="text-sm text-muted-foreground mt-1">AI-powered legal research across your matters.</p>
        </div>

        <Dialog open={isNewQueryOpen} onOpenChange={setIsNewQueryOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5 text-[13px]">
              <Plus className="w-3.5 h-3.5" />
              New Query
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[560px]">
            <DialogHeader>
              <DialogTitle>New Research Query</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleNewQuery} className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label htmlFor="matterId">Associated Matter</Label>
                <Select name="matterId" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a matter" />
                  </SelectTrigger>
                  <SelectContent>
                    {matters?.map(m => (
                      <SelectItem key={m.id} value={m.id.toString()}>{m.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="query">Question</Label>
                <Textarea id="query" name="query" required className="h-28 text-[13px]" placeholder="Ask a specific legal question..." />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="jurisdiction">Jurisdiction <span className="text-muted-foreground font-normal">(optional)</span></Label>
                <Input id="jurisdiction" name="jurisdiction" placeholder="e.g. Delaware, UK, California" />
              </div>
              <div className="flex justify-end pt-1">
                <Button type="submit" disabled={createQuery.isPending} size="sm">
                  {createQuery.isPending ? "Researching..." : "Submit Query"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input
          placeholder="Search research..."
          className="pl-8 h-9 text-[13px]"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="text-center py-20 text-muted-foreground border border-dashed rounded-xl bg-muted/20">
        <BookOpen className="w-8 h-8 mx-auto mb-3 opacity-30" />
        <h3 className="text-sm font-medium text-foreground mb-1">Research Database</h3>
        <p className="text-[13px] max-w-sm mx-auto">Open a matter to view its research history, or submit a new query to generate AI-assisted legal analysis with citations.</p>
      </div>
    </div>
  );
}
