import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useCurrentGroup } from "@/hooks/use-groups";
import { useLogEvent } from "@/hooks/use-events";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Trophy, Copy, Check } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export function Home() {
  const { user } = useAuth();
  const { data: groupData } = useCurrentGroup();
  const logEvent = useLogEvent();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  if (!groupData) return null;

  const copyCode = () => {
    navigator.clipboard.writeText(groupData.group.joinCode);
    setCopied(true);
    toast({ title: "Copied!", description: "Join code copied to clipboard" });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGuiltTap = () => {
    if (logEvent.isPending) return;
    // Vibrate if supported
    if ('vibrate' in navigator) navigator.vibrate(50);
    logEvent.mutate();
  };

  // Sort members by count descending
  const sortedMembers = [...groupData.members].sort((a, b) => b.weeklyCount - a.weeklyCount);

  return (
    <div className="pt-8 pb-32 px-6 flex flex-col min-h-[100dvh]">
      {/* Header */}
      <header className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-muted-foreground font-medium mb-1">{groupData.group.name}</h2>
          <h1 className="text-3xl font-display font-bold">Hi, {user?.firstName || 'Friend'}</h1>
        </div>
        <button 
          onClick={copyCode}
          className="flex items-center gap-2 bg-white/50 dark:bg-black/20 px-3 py-1.5 rounded-full text-sm font-medium border border-black/5 dark:border-white/10 active:scale-95 transition-transform"
        >
          <span className="tracking-wider uppercase text-primary">{groupData.group.joinCode}</span>
          {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
        </button>
      </header>

      {/* Main Big Button */}
      <div className="flex-1 flex flex-col items-center justify-center py-8 relative">
        <div className="absolute inset-0 bg-primary/5 rounded-full blur-3xl scale-150 -z-10" />
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleGuiltTap}
          disabled={logEvent.isPending}
          className="relative group tap-highlight-transparent"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-primary to-accent rounded-[3rem] blur-xl opacity-40 group-hover:opacity-60 transition-opacity" />
          <div className="w-56 h-56 rounded-[3rem] bg-gradient-to-br from-primary to-accent shadow-[inset_0_4px_20px_rgba(255,255,255,0.4)] flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
            <div className="text-white text-center z-10">
              <span className="block text-7xl font-display font-black tracking-tighter shadow-black/20 drop-shadow-lg">
                +1
              </span>
              <span className="block text-sm font-medium opacity-90 mt-2">
                I opened it.
              </span>
            </div>
          </div>
        </motion.button>

        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">Your week so far</p>
          <p className="text-4xl font-display font-bold text-foreground mt-1">
            {groupData.currentUserWeeklyCount}
          </p>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="mt-8">
        <div className="flex items-center gap-2 mb-4 px-2">
          <Trophy className="w-5 h-5 text-accent" />
          <h3 className="font-semibold text-lg">Group Leaderboard</h3>
        </div>
        
        <div className="glass-card rounded-3xl p-2 flex flex-col gap-1">
          {sortedMembers.map((member, index) => (
            <div 
              key={member.userId}
              className={`flex items-center gap-4 p-3 rounded-2xl transition-colors ${
                member.userId === user?.id ? 'bg-primary/5' : 'hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              <div className="w-6 text-center font-bold text-muted-foreground text-sm">
                #{index + 1}
              </div>
              <Avatar className="w-10 h-10 border border-black/5 dark:border-white/10">
                <AvatarImage src={member.profileImageUrl || ''} />
                <AvatarFallback className="bg-gradient-to-br from-secondary to-muted text-secondary-foreground font-semibold">
                  {(member.firstName?.[0] || 'U').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-semibold text-sm">
                  {member.userId === user?.id ? 'You' : (member.firstName || 'Unknown')}
                </p>
              </div>
              <div className="text-right">
                <span className="text-xl font-display font-bold text-foreground">
                  {member.weeklyCount}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
