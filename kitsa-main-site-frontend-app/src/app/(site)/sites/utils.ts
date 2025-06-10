// Get the top position and height based on mobile status
// Define interfaces for better type structure
interface PositionStyles {
  height: string;
}

// Get the top position and height based on mobile status
export const getPositionStyles = (isMobile: boolean): PositionStyles => {
  const headerHeight = isMobile ? "44px" : "64px";
  const filterMenuHeight = isMobile ? "64px" : "72px";

  return {
    height: `calc(100vh - ${headerHeight} - ${filterMenuHeight})`, // Adjust map height
  };
};
