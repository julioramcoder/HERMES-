import type { AuthUser } from "@/types/auth";

export function isAdmin(user: AuthUser | null) {
  return user?.role === "ADMIN";
}

export function isUser(user: AuthUser | null) {
  return user?.role === "USER";
}

export function canManageEvaluations(user: AuthUser | null) {
  return isAdmin(user);
}

export function canViewAllResults(user: AuthUser | null) {
  return isAdmin(user);
}

export function canDownloadReports(user: AuthUser | null) {
  return isAdmin(user);
}

export function canTakeEvaluation(user: AuthUser | null) {
  return user?.role === "USER" || user?.role === "ADMIN";
}

export function canViewOwnResults(user: AuthUser | null) {
  return user?.role === "USER" || user?.role === "ADMIN";
}