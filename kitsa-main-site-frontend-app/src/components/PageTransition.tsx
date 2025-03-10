// src/components/PageTransition.tsx
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useNavigation } from "@/context/NavigationContext";

const PageTransition: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const location = useLocation();
  const { isNavigating, setIsNavigating } = useNavigation();

  // Reset navigation state when location changes
  useEffect(() => {
    if (isNavigating) {
      // Add a small delay to simulate loading for better UX
      const timer = setTimeout(() => {
        setIsNavigating(false);
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [location.pathname, isNavigating, setIsNavigating]);

  return (
    <>
      {isNavigating && (
        <div className="fixed top-0 left-0 w-full z-50">
          <div className="h-1 bg-primary animate-pulse"></div>
        </div>
      )}
      {children}
    </>
  );
};

export default PageTransition;
