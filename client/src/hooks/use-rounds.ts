import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useRounds() {
  return useQuery({
    queryKey: [api.rounds.list.path],
    queryFn: async () => {
      const res = await fetch(api.rounds.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch rounds");
      return api.rounds.list.responses[200].parse(await res.json());
    },
  });
}

export function useGenerateRound() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.rounds.generate.path, {
        method: api.rounds.generate.method,
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to generate round");
      return api.rounds.generate.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.rounds.list.path] });
      toast({ title: "Round Generated!", description: "Pairings have been created." });
    },
    onError: () => {
      toast({ title: "Error", description: "Could not generate round. Maybe not enough active users?", variant: "destructive" });
    }
  });
}

export function useRoundPairings(roundId: number | null) {
  return useQuery({
    queryKey: [api.rounds.getPairings.path, roundId],
    enabled: !!roundId,
    queryFn: async () => {
      if (!roundId) return [];
      const url = buildUrl(api.rounds.getPairings.path, { id: roundId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch pairings");
      return api.rounds.getPairings.responses[200].parse(await res.json());
    },
  });
}
