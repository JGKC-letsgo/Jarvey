import { useListDueDiligenceRooms, useCreateDueDiligenceRoom, getListDueDiligenceRoomsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import { FolderSearch, Plus, Activity } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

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
        toast({ title: "Data Room Created", description: "The new due diligence room has been created." });
      }
    });
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 font-serif">Due Diligence</h1>
          <p className="text-muted-foreground">Manage deal data rooms and track review progress.</p>
        </div>
        
        <Dialog open={isNewRoomOpen} onOpenChange={setIsNewRoomOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              New Data Room
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Due Diligence Room</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateRoom} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Room Name</Label>
                <Input id="name" name="name" required placeholder="e.g. Project Apollo VDR" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dealName">Associated Deal/Matter Name</Label>
                <Input id="dealName" name="dealName" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea id="description" name="description" />
              </div>
              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={createRoom.isPending}>
                  {createRoom.isPending ? "Creating..." : "Create Room"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 w-full" />)}
        </div>
      ) : rooms && rooms.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map((room) => {
            const total = room.totalItems || 0;
            const completed = room.completedItems || 0;
            const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
            
            return (
              <Link key={room.id} href={`/due-diligence/${room.id}`}>
                <Card className="hover:border-primary/50 transition-all cursor-pointer h-full flex flex-col hover-elevate">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start mb-2">
                      <div className="p-2 bg-primary/10 text-primary rounded-md">
                        <FolderSearch className="w-5 h-5" />
                      </div>
                      <span className={`text-xs font-medium px-2 py-1 rounded-md ${
                        room.status === 'active' ? 'bg-blue-500/10 text-blue-600' :
                        room.status === 'closed' ? 'bg-muted text-muted-foreground' :
                        'bg-amber-500/10 text-amber-600'
                      }`}>
                        {room.status.toUpperCase()}
                      </span>
                    </div>
                    <CardTitle className="line-clamp-1">{room.name}</CardTitle>
                    <CardDescription className="line-clamp-1">Deal: {room.dealName}</CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto pt-4 space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{progress}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                      <div className="text-xs text-muted-foreground text-right">
                        {completed} of {total} items reviewed
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 text-muted-foreground border rounded-lg bg-card">
          <Activity className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <h3 className="text-lg font-medium text-foreground mb-1">No active data rooms</h3>
          <p>Create a due diligence room to start tracking checklist items.</p>
        </div>
      )}
    </div>
  );
}
