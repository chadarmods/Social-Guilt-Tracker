import { Link, useLocation } from "wouter";
import { Home, BarChart3, User } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const [location] = useLocation();

  const navItems = [
    { path: "/", icon: Home, label: "Home" },
    { path: "/history", icon: BarChart3, label: "History" },
    { path: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <div className="fixed bottom-0 w-full max-w-md mx-auto pb-safe z-50">
      <div className="mx-4 mb-4 px-6 py-4 glass-card rounded-3xl flex justify-between items-center shadow-2xl">
        {navItems.map((item) => {
          const isActive = location === item.path;
          return (
            <Link 
              key={item.path} 
              href={item.path}
              className="relative flex flex-col items-center justify-center w-16 h-12 tap-highlight-transparent group"
            >
              <item.icon 
                className={cn(
                  "w-6 h-6 transition-all duration-300",
                  isActive ? "text-primary scale-110" : "text-muted-foreground group-hover:text-foreground"
                )} 
              />
              {isActive && (
                <motion.div
                  layoutId="nav-pill"
                  className="absolute -bottom-2 w-1.5 h-1.5 rounded-full bg-primary"
                  initial={false}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
