import { useListDueDiligenceRooms, useCreateDueDiligenceRoom, getListDueDiligenceRoomsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import { FolderSearch, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function DueDiligence() {
  const { data: rooms, isLoading } = useListDueDiligenceRooms();
  const [isNewRoomOpen, setIsNewRoomOpen] = useState(false);
  const createRoom = useCreateDueDiligenceRoom();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleCreateRoom = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      dealName: formData.get("dealName") as string,
      description: formData.get("description") as string,
    };

    createRoom.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDueDiligenceRoomsQueryKey() });
        setIsNewRoomOpen(false);
        toast({ title: "Data room created" });
      }
    });
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6 animate-in fade-in duration-400">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Due Diligence</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage deal data rooms and track review progress.</p>
        </div>

        <Dialog open={isNewRoomOpen} onOpenChange={setIsNewRoomOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5 text-[13px]">
              <Plus className="w-3.5 h-3.5" />
              New Data Room
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Due Diligence Room</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateRoom} className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Room Name</Label>
                <Input id="name" name="name" required placeholder="e.g. Project Apollo VDR" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dealName">Deal / Matter Name</Label>
                <Input id="dealName" name="dealName" required placeholder="e.g. Meridian Software Acquisition" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="description">Description <span className="text-muted-foreground font-normal">(optional)</span></Label>
                <Textarea id="description" name="description" />
              </div>
              <div className="flex justify-end pt-1">
                <Button type="submit" disabled={createRoom.isPending} size="sm">
                  {createRoom.isPending ? "Creating..." : "Create Room"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 w-full rounded-xl" />)}
        </div>
      ) : rooms && rooms.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rooms.map((room) => {
            const total = room.totalItems || 0;
            const completed = room.completedItems || 0;
            const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

            return (
              <Link key={room.id} href={`/due-diligence/${room.id}`}>
                <Card className="hover:border-foreground/20 transition-all cursor-pointer h-full flex flex-col group border-border">
                  <CardContent className="p-5 flex flex-col h-full">
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                        <FolderSearch className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <span className={cn(
                        "text-[10px] font-semibold uppercase tracking-wide",
                        room.status === 'active' ? 'text-green-600' :
                        room.status === 'closed' ? 'text-muted-foreground' : 'text-amber-600'
                      )}>
                        {room.status}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-[14px] leading-snug line-clamp-1 group-hover:text-foreground transition-colors">{room.name}</h3>
                      <p className="text-[12px] text-muted-foreground mt-1 line-clamp-1">{room.dealName}</p>
                    </div>
                    <div className="mt-4 pt-4 border-t border-border space-y-2">
                      <div className="flex justify-between text-[12px]">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium tabular-nums">{progress}%</span>
                      </div>
                      <Progress value={progress} className="h-1.5" />
                      <div className="text-[11px] text-muted-foreground">{completed} of {total} items reviewed</div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground border border-dashed rounded-xl bg-muted/20">
          <FolderSearch className="w-8 h-8 mx-auto mb-3 opacity-30" />
          <h3 className="text-sm font-medium text-foreground mb-1">No active data rooms</h3>
          <p className="text-[13px]">Create a due diligence room to start tracking checklist items.</p>
        </div>
      )}
    </div>
  );
}
