import { useGetDueDiligenceRoom, useListDueDiligenceItems, useCreateDueDiligenceItem, useUpdateDueDiligenceItem, getGetDueDiligenceRoomQueryKey, getListDueDiligenceItemsQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
        toast({ title: "Item Added", description: "Checklist item added." });
      }
    });
  };

  const handleStatusUpdate = (itemId: number, status: string) => {
    updateItem.mutate({
      itemId,
      data: { status }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDueDiligenceItemsQueryKey(roomId) });
        queryClient.invalidateQueries({ queryKey: getGetDueDiligenceRoomQueryKey(roomId) });
      }
    });
  };

  if (roomLoading) return <div className="p-8"><Skeleton className="h-32 w-full" /></div>;
  if (!room) return <div className="p-8">Room not found.</div>;

  const total = room.totalItems || 0;
  const completed = room.completedItems || 0;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Group items by category
  const itemsByCategory = items?.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, typeof items>) || {};

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <Link href={`/due-diligence`} className="hover:text-primary transition-colors flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> Back to Rooms
        </Link>
      </div>

      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-serif mb-2">{room.name}</h1>
          <p className="text-muted-foreground">Deal: {room.dealName}</p>
        </div>
        <Dialog open={isNewItemOpen} onOpenChange={setIsNewItemOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="w-4 h-4" /> Add Item</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Checklist Item</DialogTitle></DialogHeader>
            <form onSubmit={handleCreateItem} className="space-y-4 pt-4">
              <div className="space-y-2">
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
              <div className="space-y-2">
                <Label htmlFor="title">Title / Request</Label>
                <Input id="title" name="title" required />
              </div>
              <div className="space-y-2">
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
              <Button type="submit" className="w-full" disabled={createItem.isPending}>Add Item</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-primary text-primary-foreground border-none">
        <CardContent className="p-6">
          <div className="flex justify-between items-end mb-4">
            <div>
              <div className="text-3xl font-bold">{progress}% Complete</div>
              <div className="text-primary-foreground/80 text-sm">{completed} of {total} items reviewed</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium bg-primary-foreground/20 px-3 py-1 rounded-full uppercase tracking-wider">
                {room.status}
              </div>
            </div>
          </div>
          <Progress value={progress} className="h-3 bg-primary-foreground/20" /> {/* Needs custom coloring in dark mode maybe, but default works */}
        </CardContent>
      </Card>

      {itemsLoading ? (
        <div className="space-y-4"><Skeleton className="h-32 w-full" /></div>
      ) : Object.keys(itemsByCategory).length > 0 ? (
        <div className="space-y-8 mt-8">
          {Object.entries(itemsByCategory).map(([category, catItems]) => (
            <div key={category} className="space-y-4">
              <h2 className="text-xl font-semibold border-b pb-2">{category}</h2>
              <div className="grid gap-3">
                {catItems.map(item => (
                  <Card key={item.id} className="overflow-hidden">
                    <div className="flex items-center p-4">
                      <div className="mr-4">
                        {item.status === 'approved' ? <CheckCircle className="w-6 h-6 text-green-500" /> :
                         item.status === 'flagged' ? <AlertTriangle className="w-6 h-6 text-destructive" /> :
                         <Clock className="w-6 h-6 text-muted-foreground" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{item.title}</h4>
                          {item.priority === 'high' && <span className="px-2 py-0.5 text-[10px] uppercase font-bold bg-destructive/10 text-destructive rounded-sm">High Priority</span>}
                        </div>
                        <div className="text-sm text-muted-foreground mt-1 flex items-center gap-4">
                          <span>Status: <span className="font-medium text-foreground capitalize">{item.status.replace('-', ' ')}</span></span>
                          {item.documentId && (
                            <Link href={`/documents/${item.documentId}`} className="flex items-center gap-1 text-primary hover:underline">
                              <FileText className="w-3 h-3" /> View Doc
                            </Link>
                          )}
                        </div>
                      </div>
                      <div className="ml-4 flex gap-2">
                        <Select 
                          value={item.status} 
                          onValueChange={(val) => handleStatusUpdate(item.id, val)}
                        >
                          <SelectTrigger className="w-[140px] h-8 text-xs">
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
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Card><CardContent className="p-12 text-center text-muted-foreground">No items in this data room yet.</CardContent></Card>
      )}
    </div>
  );
}
