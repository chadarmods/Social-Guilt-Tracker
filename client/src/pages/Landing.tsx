import { motion } from "framer-motion";
import { LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Landing() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-12 text-center relative overflow-hidden bg-mesh">
      {/* Decorative blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-72 h-72 bg-primary/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob" />
      <div className="absolute top-[-10%] right-[-10%] w-72 h-72 bg-accent/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000" />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="z-10 w-full max-w-sm"
      >
        <div className="w-20 h-20 bg-gradient-to-tr from-primary to-accent rounded-3xl mx-auto mb-8 shadow-2xl shadow-primary/30 flex items-center justify-center transform rotate-3">
          <span className="text-4xl font-bold text-white -rotate-3">+1</span>
        </div>

        <h1 className="text-5xl font-display font-extrabold mb-4 text-gradient leading-tight">
          Guilt Counter
        </h1>
        
        <p className="text-lg text-muted-foreground mb-12 font-medium">
          The manual tracker for when you accidentally open Instagram again. Hold yourself accountable.
        </p>

        <div className="glass-card p-6 rounded-3xl w-full">
          <Button 
            className="w-full h-14 text-lg rounded-2xl bg-foreground hover:bg-foreground/90 text-background font-semibold shadow-lg transition-all active:scale-95"
            onClick={() => window.location.href = "/api/login"}
          >
            <LogIn className="w-5 h-5 mr-2" />
            Continue with Replit
          </Button>
          <p className="mt-4 text-xs text-muted-foreground">
            No automatic tracking. Honor system only.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
