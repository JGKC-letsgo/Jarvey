import { useGetDueDiligenceRoom, useListDueDiligenceItems, useCreateDueDiligenceItem, useUpdateDueDiligenceItem, getGetDueDiligenceRoomQueryKey, getListDueDiligenceItemsQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Plus, CheckCircle, Clock, AlertTriangle, FileText } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function DueDiligenceRoomDetail() {
  const { roomId: roomIdStr } = useParams();
  const roomId = parseInt(roomIdStr || "0");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: room, isLoading: roomLoading } = useGetDueDiligenceRoom(roomId, { query: { enabled: !!roomId, queryKey: getGetDueDiligenceRoomQueryKey(roomId) } });
  const { data: items, isLoading: itemsLoading } = useListDueDiligenceItems(roomId, { query: { enabled: !!roomId, queryKey: getListDueDiligenceItemsQueryKey(roomId) } });

  const createItem = useCreateDueDiligenceItem();
  const updateItem = useUpdateDueDiligenceItem();
  const [isNewItemOpen, setIsNewItemOpen] = useState(false);

  const handleCreateItem = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createItem.mutate({
      roomId,
      data: {
        category: formData.get("category") as string,
        title: formData.get("title") as string,
        priority: formData.get("priority") as string,
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDueDiligenceItemsQueryKey(roomId) });
        queryClient.invalidateQueries({ queryKey: getGetDueDiligenceRoomQueryKey(roomId) });
        setIsNewItemOpen(false);
        toast({ title: "Item added" });
      }
    });
  };

  const handleStatusUpdate = (itemId: number, status: string) => {
    updateItem.mutate({ roomId, itemId, data: { status } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDueDiligenceItemsQueryKey(roomId) });
        queryClient.invalidateQueries({ queryKey: getGetDueDiligenceRoomQueryKey(roomId) });
      }
    });
  };

  if (roomLoading) return <div className="p-8"><Skeleton className="h-32 w-full" /></div>;
  if (!room) return <div className="p-8 text-sm text-muted-foreground">Room not found.</div>;

  const total = room.totalItems || 0;
  const completed = room.completedItems || 0;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  const itemsByCategory = items?.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, typeof items>) || {};

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6 animate-in fade-in duration-400">
      <Link href="/due-diligence" className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" /> Due Diligence
      </Link>

      <div className="flex justify-between items-start gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{room.name}</h1>
          <p className="text-[13px] text-muted-foreground mt-1">{room.dealName}</p>
        </div>
        <Dialog open={isNewItemOpen} onOpenChange={setIsNewItemOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5 text-[13px]">
              <Plus className="w-3.5 h-3.5" /> Add Item
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Checklist Item</DialogTitle></DialogHeader>
            <form onSubmit={handleCreateItem} className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label htmlFor="category">Category</Label>
                <Select name="category" required defaultValue="Corporate">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Corporate">Corporate</SelectItem>
                    <SelectItem value="Financial">Financial</SelectItem>
                    <SelectItem value="Legal">Legal</SelectItem>
                    <SelectItem value="IP">IP</SelectItem>
                    <SelectItem value="Employment">Employment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="title">Request / Title</Label>
                <Input id="title" name="title" required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="priority">Priority</Label>
                <Select name="priority" required defaultValue="medium">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" size="sm" className="w-full" disabled={createItem.isPending}>Add Item</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Progress bar */}
      <Card className="border-border">
        <CardContent className="p-5">
          <div className="flex items-end justify-between mb-3">
            <div>
              <div className="text-2xl font-semibold tabular-nums">{progress}%</div>
              <div className="text-[12px] text-muted-foreground mt-0.5">{completed} of {total} items reviewed</div>
            </div>
            <span className={cn(
              "text-[10px] font-semibold uppercase tracking-wide",
              room.status === 'active' ? 'text-green-600' : 'text-muted-foreground'
            )}>
              {room.status}
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </CardContent>
      </Card>

      {itemsLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : Object.keys(itemsByCategory).length > 0 ? (
        <div className="space-y-8">
          {Object.entries(itemsByCategory).map(([category, catItems]) => (
            <div key={category}>
              <div className="flex items-center gap-3 mb-3">
                <h2 className="text-[13px] font-semibold">{category}</h2>
                <div className="flex-1 border-t border-border" />
                <span className="text-[11px] text-muted-foreground">{catItems.length} items</span>
              </div>
              <Card className="border-border">
                <CardContent className="p-0">
                  <div className="divide-y divide-border">
                    {catItems.map(item => (
                      <div key={item.id} className="flex items-center gap-3.5 px-5 py-3.5 hover:bg-muted/30 transition-colors">
                        <div className="shrink-0">
                          {item.status === 'approved' ? <CheckCircle className="w-4 h-4 text-green-500" /> :
                           item.status === 'flagged' ? <AlertTriangle className="w-4 h-4 text-destructive" /> :
                           <Clock className="w-4 h-4 text-muted-foreground/50" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-medium line-clamp-1">{item.title}</span>
                            {item.priority === 'high' && (
                              <span className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 bg-red-50 text-red-600 border border-red-100 rounded shrink-0">High</span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 mt-0.5 text-[11px] text-muted-foreground">
                            <span className="capitalize">{item.status.replace('-', ' ')}</span>
                            {item.documentId && (
                              <Link href={`/documents/${item.documentId}`} className="flex items-center gap-1 text-blue-600 hover:underline">
                                <FileText className="w-3 h-3" /> View Doc
                              </Link>
                            )}
                          </div>
                        </div>
                        <div className="shrink-0">
                          <Select
                            value={item.status}
                            onValueChange={(val) => handleStatusUpdate(item.id, val)}
                          >
                            <SelectTrigger className="w-[130px] h-7 text-[12px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="uploaded">Uploaded</SelectItem>
                              <SelectItem value="under-review">Under Review</SelectItem>
                              <SelectItem value="approved">Approved</SelectItem>
                              <SelectItem value="flagged">Flagged</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      ) : (
        <Card className="border-border">
          <CardContent className="py-16 text-center text-muted-foreground">
            <p className="text-[13px]">No items in this data room yet.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
