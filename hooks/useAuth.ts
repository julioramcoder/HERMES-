
import { useAuthContext } from "@/context/AuthContext";

// Hook simple para acceder al contexto de autenticación en cualquier componente
export function useAuth() {
  return useAuthContext();
}
