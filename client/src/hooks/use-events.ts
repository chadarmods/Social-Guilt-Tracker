import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type WeeklyHistory } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useLogEvent() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.events.create.path, {
        method: api.events.create.method,
        credentials: "include",
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to log event");
      }
      return await res.json();
    },
    onSuccess: () => {
      // Invalidate both current group stats and history
      queryClient.invalidateQueries({ queryKey: [api.groups.current.path] });
      queryClient.invalidateQueries({ queryKey: [api.events.history.path] });
    },
    onError: (err) => {
      toast({ title: "Oops!", description: err.message, variant: "destructive" });
    }
  });
}

export function useEventHistory() {
  return useQuery({
    queryKey: [api.events.history.path],
    queryFn: async () => {
      const res = await fetch(api.events.history.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch history");
      const data = await res.json();
      return api.events.history.responses[200].parse(data);
    },
  });
}
