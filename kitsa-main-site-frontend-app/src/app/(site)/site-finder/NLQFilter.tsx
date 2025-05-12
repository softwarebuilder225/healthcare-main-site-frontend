import { useState, useRef, useEffect } from "react";
import { Search } from "lucide-react";

interface NLQFilterProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSubmit?: (query: string) => void;
  fullwidth?: boolean;
}

const NLQFilter = ({
  searchQuery,
  setSearchQuery,
  onSubmit,
  fullwidth = false,
}: NLQFilterProps) => {
  // State for filter drawer
  const [filterDrawerOpen, setFilterDrawerOpen] = useState<boolean>(false);
  const filterDrawerRef = useRef<HTMLDivElement | null>(null);

  // State to track loading state for showing spinner
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSearchLoading, setIsSearchLoading] = useState<boolean>(false);

  // Listen for loading state changes from Mapbox component
  useEffect(() => {
    const handleMapLoadingStateChanged = (event: CustomEvent) => {
      const { isLoading, source } = event.detail;
      setIsLoading(isLoading);
      if (source === 'search' && isLoading) {
        setIsSearchLoading(true);
      } else {
        setTimeout(() => {
          setIsSearchLoading(false);
        }, 3500);
      }
    };

    window.addEventListener('map-loading-state-changed', handleMapLoadingStateChanged as EventListener);

    return () => {
      window.removeEventListener('map-loading-state-changed', handleMapLoadingStateChanged as EventListener);
    };
  }, []);

  // Handle search submission
  const handleSearch = () => {
    if (!searchQuery.trim()) return;

    console.log("Searching with NLQ:", { searchQuery });

    // Close the filter drawer
    setFilterDrawerOpen(false);

    // Call the onSubmit callback if provided
    if (onSubmit) {
      onSubmit(searchQuery);
    }
  };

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

  // Loading spinner component
  const LoadingSpinner = () => (
    <div className="animate-spin h-5 w-5">
      <div className="h-full w-full rounded-full border-2 border-gray-300 border-t-blue-500"></div>
    </div>
  );

  return (
    <>
      {/* Universal search bar for all desktop sizes */}
      <div className="relative hidden md:block" style={{ zIndex: 100 }}>
        <div
          className={`absolute top-0 left-0 right-0 mx-auto px-4 ${fullwidth ? "w-full" : "max-w-lg lg:max-w-xl xl:max-w-4xl"
            } flex items-center h-16`}
        >
          <div className="flex flex-row items-center w-full bg-white rounded-[16px] p-1 shadow-md border border-gray-100 overflow-hidden h-16 dark:bg-gray-800 dark:border-gray-700">
            {/* Search Input */}
            <div className="flex-grow px-4 h-full flex flex-col justify-center">
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400">
                  Ask a question
                </label>
              </div>
              <div>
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

            {/* Search Button with Loading State */}
            <div className="px-2 h-full flex items-center">
              <button
                className="text-white p-3 rounded-[10px] flex items-center justify-center h-[42px] w-[42px] transition-all duration-500 ease-in-out bg-primary-500 hover:bg-primary-600 active:bg-primary-700"
                onClick={handleSearch}
                disabled={isLoading}
              >
                {isSearchLoading ? <LoadingSpinner /> : <Search size={24} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky top filter toggle button container - only visible on mobile (<768px) */}
      <div
        className={`md:hidden fixed z-50 top-[45px] left-0 right-0 flex justify-center border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm ${fullwidth ? "w-full" : ""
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
                    className="w-full pl-12 pr-4 py-3 rounded-xl focus:outline-none text-gray-700 dark:text-white bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 shadow-sm transition-all duration-300"
                    placeholder="Ask a question..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={handleKeyDown}
                    disabled={isLoading}
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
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

              {/* Search Button with beautiful animation and loading state */}
              <button
                className="w-full py-3 px-4 rounded-xl flex items-center justify-center transition-all duration-300 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium shadow-md hover:shadow-lg transform hover:-translate-y-0.5 active:translate-y-0"
                onClick={handleSearch}
                disabled={isLoading}
              >
                {isSearchLoading ? (
                  <LoadingSpinner />
                ) : (
                  <Search size={18} className="mr-2" />
                )}
                <span>{isSearchLoading ? "Searching..." : "Search Sites"}</span>
              </button>
            </div>
          </div>

          {/* Decorative bottom pill handle */}
          <div className="absolute bottom-[-20px] left-1/2 transform -translate-x-1/2 w-16 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full" />
        </div>
      )}

      {/* Add this keyframe animation to your global CSS */}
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
      `}</style>
    </>
  );
};

export default NLQFilter;