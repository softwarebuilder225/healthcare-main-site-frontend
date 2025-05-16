import { useState, useRef, useEffect } from "react";
import { Search, Loader2 } from "lucide-react";

interface NLQFilterProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSubmit?: (query: string) => void;
  fullwidth?: boolean;
  isSearchLoading?: boolean; // New prop to track search loading state
}

const NLQFilter = ({
  searchQuery,
  setSearchQuery,
  onSubmit,
  fullwidth = false,
  isSearchLoading = false, // Default to false if not provided
}: NLQFilterProps) => {
  // State for filter drawer
  const [filterDrawerOpen, setFilterDrawerOpen] = useState<boolean>(false);
  const filterDrawerRef = useRef<HTMLDivElement | null>(null);
  
  // Internal loading state as fallback if prop isn't provided
  const [internalLoading, setInternalLoading] = useState<boolean>(false);
  
  // Combined loading state - use prop if available, otherwise use internal state
  const isLoading = isSearchLoading || internalLoading;

  // Handle search submission
  const handleSearch = () => {
    if (!searchQuery.trim()) return;

    // Close the filter drawer
    setFilterDrawerOpen(false);
    
    // Set internal loading to true
    setInternalLoading(true);

    // Call the onSubmit callback if provided
    if (onSubmit) {
      onSubmit(searchQuery);
      
      // If isSearchLoading prop isn't being used, automatically clear after timeout
      if (isSearchLoading === false) {
        setTimeout(() => {
          setInternalLoading(false);
        }, 2500); // Clear after 2.5 seconds if parent doesn't control loading
      }
    }
  };

  // When isSearchLoading changes to false, clear internal loading too
  useEffect(() => {
    if (!isSearchLoading) {
      setInternalLoading(false);
    }
  }, [isSearchLoading]);

  // Add onKeyDown handler for Enter key
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // Close filter drawer when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent): void {
      // Handle mobile drawer - only close if clicking outside and not on any of its children
      if (
        filterDrawerOpen &&
        filterDrawerRef.current &&
        !filterDrawerRef.current.contains(event.target as Node) &&
        !(event.target as HTMLElement).closest(".mobile-filter-toggle-button")
      ) {
        setFilterDrawerOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [filterDrawerOpen]);

  // NEW: Add useEffect to listen for search completion and clear input field
  useEffect(() => {
    const handleSearchComplete = () => {
      // This will ensure the input field is visually cleared
      // even if the parent component doesn't update its state immediately
      const searchInputs = document.querySelectorAll('input[type="text"][placeholder*="Ask a question"]');
      searchInputs.forEach(input => {
        (input as HTMLInputElement).value = "";
      });
    };

    window.addEventListener('search-results-loaded', handleSearchComplete);
    
    return () => {
      window.removeEventListener('search-results-loaded', handleSearchComplete);
    };
  }, []);

  return (
    <>
      {/* Universal search bar for all desktop sizes */}
      <div className="relative hidden md:block" style={{ zIndex: 100 }}>
        <div
          className={`absolute top-0 left-0 right-0 mx-auto px-4 ${
            fullwidth ? "w-full" : "max-w-lg lg:max-w-xl xl:max-w-4xl"
          } flex items-center h-16`}
        >
          <div className="flex flex-row items-center w-full bg-white rounded-[16px] p-1 shadow-md border border-gray-100 overflow-hidden h-16 dark:bg-gray-800 dark:border-gray-700">
            {/* Search Input */}
            <div className="flex-grow px-4 h-full flex flex-col justify-center relative">
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400">
                  Ask a question
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Type here..."
                  className="w-full outline-none text-gray-600 dark:text-gray-300 placeholder-gray-400 dark:placeholder-gray-500 bg-transparent"
                  onKeyDown={handleKeyDown}
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Search Button with Enhanced Loading State */}
            <div className="px-2 h-full flex items-center">
              <button
                className={`text-white p-3 rounded-[10px] flex items-center justify-center h-[42px] w-[42px] transition-all duration-500 ease-in-out ${
                  isLoading 
                    ? "search-button-loading" 
                    : "bg-primary-500 hover:bg-primary-600 active:bg-primary-700"
                } search-button`}
                onClick={handleSearch}
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex-shrink-0 mr-1 flex items-center justify-center">
                    <Loader2 size={16} className="animate-spin text-white" />
                  </div>
                ) : (
                  <Search size={24} />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky top filter toggle button container - only visible on mobile (<768px) */}
      <div
        className={`md:hidden fixed z-50 top-[45px] left-0 right-0 flex justify-center border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm ${
          fullwidth ? "w-full" : ""
        }`}
      >
        <button
          className="mobile-filter-toggle-button py-2 px-4 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white focus:outline-none"
          onClick={() => setFilterDrawerOpen(!filterDrawerOpen)}
          aria-expanded={filterDrawerOpen}
          aria-controls="filter-drawer"
        >
          <div className="flex items-center justify-center">
            <span className="mr-2 text-sm font-medium">Search</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={filterDrawerOpen ? "M5 15l7-7 7 7" : "M19 9l-7 7-7-7"}
              />
            </svg>
          </div>
        </button>
      </div>

      {/* Filter Drawer - Only visible when open on mobile (<768px) */}
      {filterDrawerOpen && (
        <div
          className="fixed top-[77px] left-0 right-0 md:hidden transition-all duration-300 ease-in-out bg-white dark:bg-gray-800 shadow-lg z-50 animate-slide-down"
          ref={filterDrawerRef}
          id="filter-drawer"
          style={{
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)",
            borderBottomLeftRadius: "16px",
            borderBottomRightRadius: "16px",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="w-full max-w-md mx-auto">
            <div className="p-5 space-y-6">
              {/* Search box with beautiful styling */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Ask a question
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-blue-500">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 transition-all duration-300"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </div>
                  <input
                    type="text"
                    id="search-query-mobile"
                    className="w-full pl-12 pr-12 py-3 rounded-xl focus:outline-none text-gray-700 dark:text-white bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 shadow-sm transition-all duration-300"
                    placeholder="Ask a question..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={handleKeyDown}
                    disabled={isLoading}
                  />
                  {/* Right side buttons container - improved vertical alignment */}
                  <div className="absolute inset-y-0 right-3 flex items-center">
                    {/* UPDATED: Loading spinner (shown during loading) - increased size */}
                    {isLoading && (
                      <div className="flex items-center justify-center h-full">
                        <Loader2 size={24} className="animate-spin text-blue-500 mr-2" />
                      </div>
                    )}
                    
                    {/* Clear button (shown when text exists) */}
                    {searchQuery && !isLoading && (
                      <button
                        onClick={() => setSearchQuery("")}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 h-full flex items-center"
                        disabled={isLoading}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Search Button with Enhanced loading animation */}
              <button
                className={`w-full py-3 px-4 rounded-xl flex items-center justify-center transition-all duration-300
                  ${isLoading 
                    ? "mobile-search-button-loading" 
                    : "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"}
                  text-white font-medium shadow-md hover:shadow-lg transform hover:-translate-y-0.5 active:translate-y-0
                  overflow-hidden relative`}
                onClick={handleSearch}
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="mobile-search-loading-container">
                    {/* Animated particles */}
                    <div className="mobile-search-particles">
                      <span></span><span></span><span></span>
                      <span></span><span></span><span></span>
                    </div>
                    
                    {/* Icon Container */}
                    <div className="mobile-search-icon-container">
                      <div className="mobile-search-pulse"></div>
                      <Search size={18} className="mobile-search-icon" />
                    </div>
                    
                    {/* Text */}
                    <span className="ml-3 mobile-search-text">Searching<span className="dots">...</span></span>
                  </div>
                ) : (
                  <>
                    <Search size={18} className="mr-2 animate-pulse" />
                    <span>Search Sites</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Decorative bottom pill handle */}
          <div className="absolute bottom-[-20px] left-1/2 transform -translate-x-1/2 w-16 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full" />
        </div>
      )}

      {/* Add the enhanced keyframe animations and styles to your global CSS */}
      <style jsx global>{`
        @keyframes slide-down {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-slide-down {
          animation: slide-down 0.3s ease-out forwards;
        }
        
        /* DESKTOP SEARCH BUTTON STYLES */
        
        /* Base button loading state */
        .search-button-loading {
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          position: relative;
          overflow: hidden;
          cursor: wait;
          box-shadow: 0 0 15px rgba(59, 130, 246, 0.5);
        }
        
        .search-button-loading:before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, 
            rgba(255, 255, 255, 0) 0%, 
            rgba(255, 255, 255, 0.2) 50%, 
            rgba(255, 255, 255, 0) 100%);
          animation: shimmer 2s infinite;
        }
        
        @keyframes shimmer {
          100% {
            left: 100%;
          }
        }
        
        /* Loading container and rings */
        .search-loading-container {
          position: relative;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .search-loading-ring-outer,
        .search-loading-ring-middle,
        .search-loading-ring-inner {
          position: absolute;
          border-radius: 50%;
        }
        
        .search-loading-ring-outer {
          width: 24px;
          height: 24px;
          border: 1.5px solid rgba(255, 255, 255, 0.1);
          border-top: 1.5px solid rgba(255, 255, 255, 0.9);
          animation: spin-outer 1.8s linear infinite;
        }
        
        .search-loading-ring-middle {
          width: 18px;
          height: 18px;
          border: 1.5px solid rgba(255, 255, 255, 0.15);
          border-top: 1.5px solid rgba(255, 255, 255, 0.7);
          animation: spin-middle 1.2s ease-in-out infinite;
        }
        
        .search-loading-ring-inner {
          width: 14px;
          height: 14px;
          background: rgba(255, 255, 255, 0.15);
          display: flex;
          align-items: center;
          justify-content: center;
          animation: pulse 2s ease-in-out infinite;
        }
        
        .search-icon-animated {
          color: white;
          animation: fade-in-out 1.5s ease-in-out infinite;
        }
        
        @keyframes spin-outer {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes spin-middle {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(-360deg); }
        }
        
        @keyframes pulse {
          0%, 100% { transform: scale(0.95); opacity: 0.8; }
          50% { transform: scale(1.05); opacity: 1; }
        }
        
        @keyframes fade-in-out {
          0%, 100% { opacity: 0.7; }
          50% { opacity: 1; }
        }
        
        /* MOBILE SEARCH BUTTON STYLES */
        
        /* Mobile button loading state */
        .mobile-search-button-loading {
          background: linear-gradient(120deg, #3b82f6, #1d4ed8);
          position: relative;
          overflow: hidden;
          cursor: wait;
        }
        
        /* Loading container and components */
        .mobile-search-loading-container {
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }
        
        /* Particles animation */
        .mobile-search-particles {
          position: absolute;
          width: 100%;
          height: 100%;
        }
        
        .mobile-search-particles span {
          position: absolute;
          background: rgba(255, 255, 255, 0.6);
          border-radius: 50%;
          pointer-events: none;
        }
        
        .mobile-search-particles span:nth-child(1) {
          width: 4px;
          height: 4px;
          top: 50%;
          left: 0;
          animation: particle-move 6s linear infinite;
          animation-delay: 0s;
        }
        
        .mobile-search-particles span:nth-child(2) {
          width: 3px;
          height: 3px;
          top: 20%;
          left: 20%;
          animation: particle-move 6s linear infinite;
          animation-delay: 0.5s;
        }
        
        .mobile-search-particles span:nth-child(3) {
          width: 5px;
          height: 5px;
          top: 70%;
          left: 30%;
          animation: particle-move 6s linear infinite;
          animation-delay: 1s;
        }
        
        .mobile-search-particles span:nth-child(4) {
          width: 2px;
          height: 2px;
          top: 30%;
          left: 50%;
          animation: particle-move 6s linear infinite;
          animation-delay: 1.5s;
        }
        
        .mobile-search-particles span:nth-child(5) {
          width: 4px;
          height: 4px;
          top: 60%;
          left: 70%;
          animation: particle-move 6s linear infinite;
          animation-delay: 2s;
        }
        
        .mobile-search-particles span:nth-child(6) {
          width: 3px;
          height: 3px;
          top: 40%;
          left: 90%;
          animation: particle-move 6s linear infinite;
          animation-delay: 2.5s;
        }
        
        @keyframes particle-move {
          0% {
            transform: translateX(-10px) translateY(0) scale(1);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateX(110px) translateY(-10px) scale(0.5);
            opacity: 0;
          }
        }
        
        /* Icon container with pulse */
        .mobile-search-icon-container {
          position: relative;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .mobile-search-pulse {
          position: absolute;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.2);
          animation: mobile-pulse 2s ease-in-out infinite;
        }
        
        .mobile-search-icon {
          position: relative;
          z-index: 2;
          color: white;
          animation: mobile-icon-pulse 2s ease-in-out infinite;
        }
        
        @keyframes mobile-pulse {
          0%, 100% { transform: scale(0.8); opacity: 0.5; }
          50% { transform: scale(1.2); opacity: 0.2; }
        }
        
        @keyframes mobile-icon-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        
        /* Text with animated dots */
        .mobile-search-text {
          position: relative;
          z-index: 2;
        }
        
        .mobile-search-text .dots {
          display: inline-block;
          animation: dots 1.5s steps(4, end) infinite;
          width: 18px;
          overflow: hidden;
        }
        
        @keyframes dots {
          0%, 20% { content: ''; }
          40% { content: '.'; }
          60% { content: '..'; }
          80%, 100% { content: '...'; }
        }
      `}</style>
    </>
  );
};

export default NLQFilter;