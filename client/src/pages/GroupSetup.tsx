import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, UserPlus, Plus, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCreateGroup, useJoinGroup } from "@/hooks/use-groups";
import { useAuth } from "@/hooks/use-auth";

export function GroupSetup() {
  const { user } = useAuth();
  const [mode, setMode] = useState<"choose" | "create" | "join">("choose");
  const [groupName, setGroupName] = useState("");
  const [joinCode, setJoinCode] = useState("");

  const createGroup = useCreateGroup();
  const joinGroup = useJoinGroup();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    createGroup.mutate({ name: groupName.trim() });
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    joinGroup.mutate({ joinCode: joinCode.trim() });
  };

  return (
    <div className="flex flex-col min-h-screen p-6 relative overflow-hidden bg-mesh justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm mx-auto"
      >
        <div className="text-center mb-10">
          <h1 className="text-3xl font-display font-bold mb-2">Welcome, {user?.firstName || 'Friend'}</h1>
          <p className="text-muted-foreground">You aren't in a group yet.</p>
        </div>

        <AnimatePresence mode="wait">
          {mode === "choose" && (
            <motion.div
              key="choose"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              <button
                onClick={() => setMode("create")}
                className="w-full p-6 glass-card rounded-3xl text-left flex items-center justify-between group hover:shadow-primary/5 transition-all duration-300 active:scale-95"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                    <Plus className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Create Group</h3>
                    <p className="text-sm text-muted-foreground">Start a new friend group</p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </button>

              <button
                onClick={() => setMode("join")}
                className="w-full p-6 glass-card rounded-3xl text-left flex items-center justify-between group hover:shadow-accent/5 transition-all duration-300 active:scale-95"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-accent/10 text-accent flex items-center justify-center">
                    <UserPlus className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Join Group</h3>
                    <p className="text-sm text-muted-foreground">Enter an invite code</p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-accent transition-colors" />
              </button>
            </motion.div>
          )}

          {mode === "create" && (
            <motion.form
              key="create"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              onSubmit={handleCreate}
              className="glass-card p-6 rounded-3xl space-y-6"
            >
              <div className="space-y-2">
                <label className="text-sm font-semibold ml-1">Group Name</label>
                <Input
                  autoFocus
                  placeholder="e.g. The Distracted Ones"
                  className="h-14 rounded-2xl bg-white/50 dark:bg-black/50 border-0 focus-visible:ring-2 focus-visible:ring-primary shadow-inner"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  disabled={createGroup.isPending}
                />
              </div>
              <div className="flex gap-3">
                <Button 
                  type="button" 
                  variant="ghost" 
                  className="h-14 rounded-2xl flex-1"
                  onClick={() => setMode("choose")}
                  disabled={createGroup.isPending}
                >
                  Back
                </Button>
                <Button 
                  type="submit" 
                  className="h-14 rounded-2xl flex-1 bg-gradient-to-r from-primary to-primary/80 hover:shadow-lg hover:shadow-primary/25"
                  disabled={!groupName.trim() || createGroup.isPending}
                >
                  {createGroup.isPending ? "Creating..." : "Create"}
                </Button>
              </div>
            </motion.form>
          )}

          {mode === "join" && (
            <motion.form
              key="join"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              onSubmit={handleJoin}
              className="glass-card p-6 rounded-3xl space-y-6"
            >
              <div className="space-y-2">
                <label className="text-sm font-semibold ml-1">Join Code</label>
                <Input
                  autoFocus
                  placeholder="Paste 6-character code"
                  className="h-14 rounded-2xl bg-white/50 dark:bg-black/50 border-0 focus-visible:ring-2 focus-visible:ring-accent shadow-inner text-center text-xl tracking-widest uppercase"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  disabled={joinGroup.isPending}
                  maxLength={10}
                />
              </div>
              <div className="flex gap-3">
                <Button 
                  type="button" 
                  variant="ghost" 
                  className="h-14 rounded-2xl flex-1"
                  onClick={() => setMode("choose")}
                  disabled={joinGroup.isPending}
                >
                  Back
                </Button>
                <Button 
                  type="submit" 
                  className="h-14 rounded-2xl flex-1 bg-gradient-to-r from-accent to-accent/80 hover:shadow-lg hover:shadow-accent/25"
                  disabled={!joinCode.trim() || joinGroup.isPending}
                >
                  {joinGroup.isPending ? "Joining..." : "Join"}
                </Button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
