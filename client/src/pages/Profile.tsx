import { useAuth } from "@/hooks/use-auth";
import { useCurrentGroup, useLeaveGroup } from "@/hooks/use-groups";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { LogOut, DoorOpen, ShieldAlert } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function Profile() {
  const { user, logout, isLoggingOut } = useAuth();
  const { data: groupData } = useCurrentGroup();
  const leaveGroup = useLeaveGroup();

  if (!user) return null;

  return (
    <div className="pt-8 pb-32 px-6 flex flex-col min-h-[100dvh]">
      <header className="mb-10 text-center">
        <h1 className="text-3xl font-display font-bold">Profile</h1>
      </header>

      <div className="glass-card rounded-3xl p-8 flex flex-col items-center text-center mb-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-primary/10 to-transparent" />
        
        <Avatar className="w-24 h-24 border-4 border-background shadow-xl z-10 mb-4">
          <AvatarImage src={user.profileImageUrl || ''} />
          <AvatarFallback className="text-3xl bg-secondary text-secondary-foreground font-bold">
            {(user.firstName?.[0] || user.email?.[0] || 'U').toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <h2 className="text-2xl font-bold font-display z-10">{user.firstName} {user.lastName}</h2>
        <p className="text-muted-foreground z-10">{user.email}</p>
      </div>

      <div className="space-y-4 flex-1">
        {groupData && (
          <div className="glass-card p-5 rounded-3xl flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Current Group</p>
              <p className="font-semibold text-lg">{groupData.group.name}</p>
            </div>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" className="text-destructive border-destructive/20 hover:bg-destructive/10 rounded-xl">
                  <DoorOpen className="w-4 h-4 mr-2" />
                  Leave
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-[2rem] p-6 sm:max-w-md">
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-display text-2xl flex items-center gap-2">
                    <ShieldAlert className="text-destructive w-6 h-6" />
                    Leave Group?
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-base">
                    You will no longer be able to see your friends' counts, and they won't see yours. Your history remains.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="mt-6 sm:justify-between sm:flex-row-reverse gap-3">
                  <AlertDialogAction 
                    onClick={() => leaveGroup.mutate()}
                    className="rounded-xl w-full sm:w-auto bg-destructive hover:bg-destructive/90 text-white"
                  >
                    Yes, Leave Group
                  </AlertDialogAction>
                  <AlertDialogCancel className="rounded-xl w-full sm:w-auto m-0 mt-0">
                    Cancel
                  </AlertDialogCancel>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>

      <Button 
        variant="ghost" 
        className="w-full h-14 rounded-2xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors mt-auto"
        onClick={() => logout()}
        disabled={isLoggingOut}
      >
        <LogOut className="w-5 h-5 mr-2" />
        {isLoggingOut ? "Logging out..." : "Log out"}
      </Button>
    </div>
  );
}
