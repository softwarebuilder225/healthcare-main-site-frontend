import { useAuth } from "@/components/contexts/AuthContext";

export const isSponsor = () => {
  const { user } = useAuth();
  return user?.userType === "sponsor";
};

export const isSmo = () => {
  const { user } = useAuth();
  return user?.userType === "smo";
};
