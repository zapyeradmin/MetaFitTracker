import { useQuery } from "@tanstack/react-query";
import { useAuth } from "./useAuth";

export function useAnamnesis() {
  const { isAuthenticated } = useAuth();
  
  const { data: activeAnamnesis, isLoading, error } = useQuery({
    queryKey: ["/api/anamneses/active"],
    retry: false,
    enabled: isAuthenticated,
  });

  // Anamnesis exists if we have data and no error
  const hasAnamnesis = !!activeAnamnesis && !error;

  return {
    activeAnamnesis,
    isLoading,
    hasAnamnesis,
    error,
  };
}