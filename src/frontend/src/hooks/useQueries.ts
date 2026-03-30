import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { MediaPost } from "../backend";
import { useActor } from "./useActor";

export function useMediaPosts() {
  const { actor, isFetching } = useActor();
  return useQuery<MediaPost[]>({
    queryKey: ["mediaPosts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllMediaPosts();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30000,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isCallerAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useDeletePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (mediaId: number) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteMediaPost(mediaId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mediaPosts"] });
    },
  });
}

export function useSetAdmin() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.setAdmin();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["isAdmin"] });
      queryClient.invalidateQueries({ queryKey: ["isCallerAdmin"] });
    },
  });
}
