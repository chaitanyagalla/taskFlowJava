import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false },
    mutations: { retry: 0 },
  },
});

export const queryKeys = {
  projects: ["projects"] as const,
  project: (id: number) => ["project", id] as const,
  board: (id: number) => ["board", id] as const,
  users: ["users"] as const,
  tasks: (id: number, filters: unknown) => ["tasks", id, filters] as const,
  subtasks: (id: number) => ["subtasks", id] as const,
  comments: (id: number) => ["comments", id] as const,
};
