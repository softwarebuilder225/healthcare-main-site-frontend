// src/context/NavigationContext.tsx
import React, { createContext, useContext, useState, useEffect } from "react";
import { useLocation } from "react-router-dom";

interface NavigationContextType {
  currentPath: string;
  isNavigating: boolean;
  setIsNavigating: (isNavigating: boolean) => void;
}

const NavigationContext = createContext<NavigationContextType>({
  currentPath: "/",
  isNavigating: false,
  setIsNavigating: () => {},
});

export const useNavigation = () => useContext(NavigationContext);

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const location = useLocation();
  const [currentPath, setCurrentPath] = useState(location.pathname);
  const [isNavigating, setIsNavigating] = useState(false);

  // Update current path when location changes
  useEffect(() => {
    setCurrentPath(location.pathname);
  }, [location.pathname]);

  return (
    <NavigationContext.Provider
      value={{ currentPath, isNavigating, setIsNavigating }}
    >
      {children}
    </NavigationContext.Provider>
  );
};
