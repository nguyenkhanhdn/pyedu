import type { User } from "../types";

export function canViewAlgorithmSolution(
  user: Partial<Pick<User, "role" | "status">> | null | undefined
): boolean {
  if (!user) return false;
  if (user.status === "pending" || user.status === "blocked") return false;
  return user.role === "teacher" || user.role === "admin";
}
