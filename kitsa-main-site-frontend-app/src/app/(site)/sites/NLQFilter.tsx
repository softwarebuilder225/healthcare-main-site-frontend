import { useState, useEffect } from "react";
import { Search, Loader2 } from "lucide-react";

interface NLQFilterProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSubmit?: (query: string) => void;
  fullwidth?: boolean;
  isSearchLoading?: boolean;
}

const NLQFilter = ({
  searchQuery,
  setSearchQuery,
  onSubmit,
  fullwidth = false,
  isSearchLoading = false,
}: NLQFilterProps) => {
  const [internalLoading, setInternalLoading] = useState<boolean>(false);
  const isLoading = isSearchLoading || internalLoading;

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    setInternalLoading(true);

    if (onSubmit) {
      onSubmit(searchQuery);
      if (isSearchLoading === false) {
        setTimeout(() => {
          setInternalLoading(false);
        }, 2500);
      }
    }
  };

  useEffect(() => {
    if (!isSearchLoading) {
      setInternalLoading(false);
    }
  }, [isSearchLoading]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  useEffect(() => {
    const handleSearchComplete = () => {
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
    <div className="relative" style={{ zIndex: 100 }}>
      <div
        className={`absolute top-0 left-0 right-0 mx-auto px-4 ${
          fullwidth ? "w-full" : "max-w-lg lg:max-w-xl xl:max-w-4xl"
        } flex items-center h-14`}
      >
        {/* Search container with 56px height */}
        <div className="flex flex-row items-center w-full bg-white rounded-[32px] shadow-md border border-gray-200 overflow-hidden h-14">
          {/* Search Input */}
          <div className="flex-grow px-4 h-full flex items-center relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ask a Question..."
              className="w-full outline-none text-gray-600 dark:text-gray-300 placeholder-gray-400 bg-transparent text-base"
              onKeyDown={handleKeyDown}
              disabled={isLoading}
            />
          </div>

          {/* Search Button */}
          <div className="pr-2">
            <button
              className={`text-white rounded-full flex items-center justify-center h-[40px] w-[40px] p-2 transition-all duration-300 ease-in-out ${
                isLoading 
                  ? "bg-gray-400" 
                  : "bg-[#16C0A5] hover:bg-[#14b096] active:bg-[#119e87]"
              }`}
              onClick={handleSearch}
              disabled={isLoading}
              aria-label="Search"
            >
              {isLoading ? (
                <Loader2 size={24} className="animate-spin text-white" />
              ) : (
                <Search size={24} strokeWidth={2} />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NLQFilter;