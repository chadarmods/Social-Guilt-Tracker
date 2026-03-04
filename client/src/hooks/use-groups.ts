import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type CurrentGroupResponse } from "@shared/routes";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

export function useCurrentGroup() {
  return useQuery({
    queryKey: [api.groups.current.path],
    queryFn: async () => {
      const res = await fetch(api.groups.current.path, { credentials: "include" });
      if (!res.ok) {
        if (res.status === 401) return null;
        throw new Error("Failed to fetch group");
      }
      const data = await res.json();
      if (!data) return null;
      return api.groups.current.responses[200].parse(data);
    },
  });
}

export function useCreateGroup() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: { name: string }) => {
      const validated = api.groups.create.input.parse(data);
      const res = await fetch(api.groups.create.path, {
        method: api.groups.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to create group");
      }
      return api.groups.create.responses[201].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.setQueryData([api.groups.current.path], data);
      toast({ title: "Group created", description: `Welcome to ${data.group.name}!` });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });
}

export function useJoinGroup() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: { joinCode: string }) => {
      const validated = api.groups.join.input.parse(data);
      const res = await fetch(api.groups.join.path, {
        method: api.groups.join.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to join group");
      }
      return api.groups.join.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.setQueryData([api.groups.current.path], data);
      toast({ title: "Joined!", description: `You're now in ${data.group.name}` });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });
}

export function useLeaveGroup() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.groups.leave.path, {
        method: api.groups.leave.method,
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Failed to leave group");
      }
    },
    onSuccess: () => {
      queryClient.setQueryData([api.groups.current.path], null);
      toast({ title: "Group Left", description: "You have left the group." });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });
}
