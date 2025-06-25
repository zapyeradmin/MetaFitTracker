import { useQuery } from "@tanstack/react-query";
import { useAuth } from "./useAuth";

export function useProfile() {
  const { isAuthenticated } = useAuth();
  
  const { data: profile, isLoading, error } = useQuery({
    queryKey: ["/api/profile"],
    retry: false,
    enabled: isAuthenticated,
  });

  // Profile exists if we have data and no error
  const hasProfile = !!profile && !error;

  return {
    profile,
    isLoading,
    hasProfile,
    error,
  };
}