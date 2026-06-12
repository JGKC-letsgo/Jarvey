import { useListMatters, useCreateMatter, getListMattersQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { cn } from "@/lib/utils";

const TYPE_COLORS: Record<string, string> = {
  'M&A': 'bg-violet-50 text-violet-700 border-violet-100',
  'Corporate': 'bg-blue-50 text-blue-700 border-blue-100',
  'Litigation': 'bg-red-50 text-red-700 border-red-100',
  'IP': 'bg-amber-50 text-amber-700 border-amber-100',
  'Employment': 'bg-green-50 text-green-700 border-green-100',
  'Real Estate': 'bg-teal-50 text-teal-700 border-teal-100',
};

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
        toast({ title: "Matter created" });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to create matter.", variant: "destructive" });
      }
    });
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-400">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Matters</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage active legal matters and associated documents.</p>
        </div>

        <Dialog open={isNewMatterOpen} onOpenChange={setIsNewMatterOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5 text-[13px]" data-testid="btn-new-matter">
              <Plus className="w-3.5 h-3.5" />
              New Matter
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Matter</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateMatter} className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Matter Name</Label>
                <Input id="name" name="name" required placeholder="e.g. Project Apollo M&A" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="clientName">Client Name</Label>
                <Input id="clientName" name="clientName" required placeholder="e.g. Acme Corp" />
              </div>
              <div className="space-y-1.5">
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
              <div className="space-y-1.5">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" placeholder="Brief description of the matter..." />
              </div>
              <div className="flex justify-end pt-1">
                <Button type="submit" disabled={createMatter.isPending} size="sm">
                  {createMatter.isPending ? "Creating..." : "Create Matter"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input
          placeholder="Search matters..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-8 h-9 text-[13px]"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-40 w-full rounded-xl" />)}
        </div>
      ) : filteredMatters && filteredMatters.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMatters.map((matter) => (
            <Link key={matter.id} href={`/matters/${matter.id}`}>
              <Card className="hover:border-foreground/20 transition-all cursor-pointer h-full flex flex-col group border-border">
                <CardContent className="p-5 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-3">
                    <span className={cn(
                      "text-[11px] font-semibold px-2 py-0.5 rounded-md border",
                      TYPE_COLORS[matter.type] || 'bg-muted text-muted-foreground border-border'
                    )}>
                      {matter.type}
                    </span>
                    <span className={cn(
                      "text-[10px] font-semibold uppercase tracking-wide",
                      matter.status === 'active' ? 'text-green-600' :
                      matter.status === 'closed' ? 'text-muted-foreground' : 'text-amber-600'
                    )}>
                      {matter.status}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-[14px] leading-snug line-clamp-2 group-hover:text-foreground transition-colors">{matter.name}</h3>
                    <p className="text-[12px] text-muted-foreground mt-1 line-clamp-1">{matter.clientName}</p>
                  </div>
                  <div className="flex justify-between text-[12px] text-muted-foreground mt-4 pt-4 border-t border-border">
                    <div className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" />
                      <span>{matter.documentCount || 0} docs</span>
                    </div>
                    <div className={cn("flex items-center gap-1.5", (matter.riskFlagCount || 0) > 0 ? 'text-destructive' : '')}>
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span className={`font-medium`}>{matter.riskFlagCount || 0} risks</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground border border-dashed rounded-xl bg-muted/20">
          <Briefcase className="w-8 h-8 mx-auto mb-3 opacity-30" />
          <h3 className="text-sm font-medium text-foreground mb-1">No matters found</h3>
          <p className="text-[13px]">Create a new matter to get started.</p>
        </div>
      )}
    </div>
  );
}
