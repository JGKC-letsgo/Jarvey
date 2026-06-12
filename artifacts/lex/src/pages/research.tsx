import { useListMatters, useListResearchQueries, useCreateResearchQuery, getListResearchQueriesQueryKey } from "@workspace/api-client-react";
import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Search, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient, useQueries } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Research() {
  const { data: matters, isLoading: mattersLoading } = useListMatters();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createQuery = useCreateResearchQuery();

  const [isNewQueryOpen, setIsNewQueryOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch queries for all matters
  const queryResults = useQueries({
    queries: (matters || []).map(matter => ({
      queryKey: getListResearchQueriesQueryKey(matter.id),
      queryFn: () => queryClient.getQueryData(getListResearchQueriesQueryKey(matter.id)) // Simplified for now, real app would fetch
    }))
  });

  // Mocking global research queries since the API only supports listing by matterId
  // In a real app, there would be a global /api/research endpoint. 
  // We'll just show the UI for submitting a new one for now.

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
        toast({ title: "Query Submitted", description: "Research generated." });
      }
    });
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 font-serif">Legal Research Hub</h1>
          <p className="text-muted-foreground">AI-powered legal research across your matters.</p>
        </div>
        
        <Dialog open={isNewQueryOpen} onOpenChange={setIsNewQueryOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              New Research Query
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>New Research Query</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleNewQuery} className="space-y-4 pt-4">
              <div className="space-y-2">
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
              <div className="space-y-2">
                <Label htmlFor="query">Question / Query</Label>
                <Textarea id="query" name="query" required className="h-32" placeholder="Ask a specific legal question..." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="jurisdiction">Jurisdiction (Optional)</Label>
                <Input id="jurisdiction" name="jurisdiction" placeholder="e.g. Delaware, UK, California" />
              </div>
              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={createQuery.isPending}>
                  {createQuery.isPending ? "Researching..." : "Submit Query"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
        <Input 
          placeholder="Search past research..." 
          className="pl-10 h-12 text-base"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="text-center py-20 text-muted-foreground border rounded-lg bg-card shadow-sm">
        <Search className="w-12 h-12 mx-auto mb-4 opacity-20" />
        <h3 className="text-lg font-medium text-foreground mb-1">Research Database</h3>
        <p className="max-w-md mx-auto">Select a matter to view its research history, or submit a new query to generate AI-assisted legal analysis.</p>
      </div>
    </div>
  );
}
