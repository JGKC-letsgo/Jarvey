import { useListMatters, useCreateMatter, getListMattersQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Link } from "wouter";
import { Briefcase, Plus, Search, FileText, ShieldAlert } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Matters() {
  const { data: matters, isLoading } = useListMatters();
  const [searchTerm, setSearchTerm] = useState("");
  const [isNewMatterOpen, setIsNewMatterOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const createMatter = useCreateMatter();

  const filteredMatters = matters?.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.clientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateMatter = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      clientName: formData.get("clientName") as string,
      type: formData.get("type") as string,
      description: formData.get("description") as string,
    };

    createMatter.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMattersQueryKey() });
        setIsNewMatterOpen(false);
        toast({ title: "Matter Created", description: "The new matter has been successfully created." });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to create matter.", variant: "destructive" });
      }
    });
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 font-serif">Matters</h1>
          <p className="text-muted-foreground">Manage active legal matters and associated documents.</p>
        </div>
        
        <Dialog open={isNewMatterOpen} onOpenChange={setIsNewMatterOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="btn-new-matter">
              <Plus className="w-4 h-4" />
              New Matter
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Matter</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateMatter} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Matter Name</Label>
                <Input id="name" name="name" required placeholder="e.g. Project Apollo M&A" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="clientName">Client Name</Label>
                <Input id="clientName" name="clientName" required placeholder="e.g. Acme Corp" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Matter Type</Label>
                <Select name="type" required defaultValue="Corporate">
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Corporate">Corporate</SelectItem>
                    <SelectItem value="Litigation">Litigation</SelectItem>
                    <SelectItem value="M&A">M&A</SelectItem>
                    <SelectItem value="IP">IP</SelectItem>
                    <SelectItem value="Employment">Employment</SelectItem>
                    <SelectItem value="Real Estate">Real Estate</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" placeholder="Brief description of the matter..." />
              </div>
              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={createMatter.isPending}>
                  {createMatter.isPending ? "Creating..." : "Create Matter"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-2 max-w-md">
        <Search className="w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Search matters by name or client..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-48 w-full" />)}
        </div>
      ) : filteredMatters && filteredMatters.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMatters.map((matter, index) => (
            <Link key={matter.id} href={`/matters/${matter.id}`}>
              <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full flex flex-col hover-elevate">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs font-medium px-2 py-1 bg-secondary text-secondary-foreground rounded-md">
                      {matter.type}
                    </span>
                    <span className={`text-xs font-medium px-2 py-1 rounded-md ${
                      matter.status === 'active' ? 'bg-blue-500/10 text-blue-600' :
                      matter.status === 'closed' ? 'bg-muted text-muted-foreground' :
                      'bg-amber-500/10 text-amber-600'
                    }`}>
                      {matter.status.toUpperCase()}
                    </span>
                  </div>
                  <CardTitle className="line-clamp-1">{matter.name}</CardTitle>
                  <CardDescription className="line-clamp-1">{matter.clientName}</CardDescription>
                </CardHeader>
                <CardContent className="mt-auto pt-4 border-t border-border/50">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <FileText className="w-4 h-4" />
                      <span>{matter.documentCount || 0} Docs</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <ShieldAlert className={`w-4 h-4 ${(matter.riskFlagCount || 0) > 0 ? 'text-destructive' : ''}`} />
                      <span className={(matter.riskFlagCount || 0) > 0 ? 'text-destructive font-medium' : ''}>
                        {matter.riskFlagCount || 0} Risks
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground border rounded-lg bg-card">
          <Briefcase className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <h3 className="text-lg font-medium text-foreground mb-1">No matters found</h3>
          <p>Create a new matter to get started.</p>
        </div>
      )}
    </div>
  );
}
