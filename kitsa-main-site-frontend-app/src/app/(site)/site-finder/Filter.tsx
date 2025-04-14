import { useState, useRef, useEffect } from "react";
import { ChevronDown, Search } from "lucide-react";

interface FiltersProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  condition: string;
  setCondition: (condition: string) => void;
  studyPhase: string;
  setStudyPhase: (phase: string) => void;
}

const Filters = ({
  searchQuery,
  setSearchQuery,
  condition,
  setCondition,
  studyPhase,
  setStudyPhase,
}: FiltersProps) => {
  // State for filter drawer
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const filterDrawerRef = useRef<HTMLDivElement | null>(null);

  // Sample options
  const conditionOptions = [{ id: 1, name: "All" }];
  const studyPhaseOptions = [{ id: 1, name: "All" }];

  // Close filter drawer when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent): void {
      if (
        filterDrawerRef.current &&
        !filterDrawerRef.current.contains(event.target as Node) &&
        !(event.target as HTMLElement).closest(".filter-toggle-button")
      ) {
        setFilterDrawerOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <>
      {/* Main filter container visible on desktop only */}
      <div className="relative hidden md:block" style={{ zIndex: 1000 }}>
        <div className="absolute top-0 left-0 right-0 mx-auto px-4 max-w-lg lg:max-w-xl xl:max-w-4xl flex items-center h-16">
          <div className="flex flex-row items-center w-full bg-white rounded-lg p-1 shadow-md border border-gray-100 overflow-hidden h-16 dark:bg-gray-800 dark:border-gray-700">
            {/* Search Input */}
            <div className="flex-1 border-r border-gray-200 dark:border-gray-700 px-4 h-full flex flex-col justify-center">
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
                />
              </div>
            </div>

            {/* Condition Select */}
            <div className="flex-1 border-r border-gray-200 dark:border-gray-700 px-4 h-full flex flex-col justify-center">
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400">
                  Conditions
                </label>
              </div>
              <div className="relative">
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="appearance-none w-full outline-none text-gray-600 dark:text-gray-300 pr-8 bg-transparent"
                >
                  <option value="" disabled>
                    Select
                  </option>
                  {conditionOptions.map((option) => (
                    <option key={option.id} value={option.name}>
                      {option.name}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pointer-events-none">
                  <ChevronDown size={16} className="text-gray-400" />
                </div>
              </div>
            </div>

            {/* Study Phase Select */}
            <div className="flex-1 px-4 h-full flex flex-col justify-center">
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400">
                  Study Phase
                </label>
              </div>
              <div className="relative">
                <select
                  value={studyPhase}
                  onChange={(e) => setStudyPhase(e.target.value)}
                  className="appearance-none w-full outline-none text-gray-600 dark:text-gray-300 pr-8 bg-transparent"
                >
                  <option value="" disabled>
                    Select
                  </option>
                  {studyPhaseOptions.map((option) => (
                    <option key={option.id} value={option.name}>
                      {option.name}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pointer-events-none">
                  <ChevronDown size={16} className="text-gray-400" />
                </div>
              </div>
            </div>

            {/* Search Button */}
            <div className="px-2 h-full flex items-center">
              <button className="bg-blue-500 text-white p-3 rounded-lg flex items-center justify-center h-12 w-12">
                <Search size={24} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky top filter toggle button container - only visible on mobile */}
      <div className="md:hidden fixed z-50 top-[45px] left-0 right-0 flex justify-center border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
        <button
          className="filter-toggle-button py-2 px-4 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white focus:outline-none"
          onClick={() => setFilterDrawerOpen(!filterDrawerOpen)}
          aria-expanded={filterDrawerOpen}
          aria-controls="filter-drawer"
        >
          <div className="flex items-center justify-center">
            <span className="mr-2 text-sm font-medium">Filters</span>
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

      {/* Filter Drawer - Only visible when open on mobile */}
      {filterDrawerOpen && (
        <div
          className="fixed top-[77px] left-0 right-0 md:hidden transition-all duration-300 ease-in-out bg-white dark:bg-gray-800 shadow-md p-3 border-b border-gray-200 dark:border-gray-700 z-50"
          ref={filterDrawerRef}
          id="filter-drawer"
        >
          <div className="container mx-auto">
            <div className="space-y-4">
              {/* Search box for mobile */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Ask a question
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 text-gray-400"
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
                    className="w-full pl-10 pr-3 rounded-md focus:outline-none focus:text-gray-500 focus:ring-1 focus:ring-gray-300 focus:border-gray-200 bg-white dark:bg-gray-700 dark:text-white hover:shadow-md h-9 shadow-md shadow-gray-200 transition-all duration-300 focus:shadow-sm"
                    placeholder="Ask a question..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              {/* Conditions dropdown for mobile */}
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Conditions
                </label>
                <div className="relative">
                  <select
                    className="w-full px-3 pr-8 rounded-md focus:outline-none focus:text-gray-500 focus:ring-1 focus:ring-gray-300 focus:border-gray-200 bg-white dark:bg-gray-700 dark:text-white text-gray-500 appearance-none max-w-full hover:shadow-md h-9 shadow-md shadow-gray-200 transition-all duration-300 focus:shadow-sm"
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                  >
                    <option value="" disabled>
                      Select Condition
                    </option>
                    {conditionOptions.map((option) => (
                      <option
                        key={option.id}
                        value={option.name}
                        className={
                          condition === option.name ? "bg-primary-100" : ""
                        }
                      >
                        {option.name}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pointer-events-none pr-2">
                    <ChevronDown size={16} className="text-gray-400" />
                  </div>
                </div>
              </div>

              {/* Study Phase dropdown for mobile */}
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Study Phase
                </label>
                <div className="relative">
                  <select
                    className="w-full px-3 pr-8 rounded-md focus:outline-none focus:text-gray-500 focus:ring-1 focus:ring-gray-300 bg-white dark:bg-gray-700 dark:text-white text-gray-500 appearance-none max-w-full hover:shadow-md h-9 shadow-md shadow-gray-200 transition-all duration-300 focus:shadow-sm"
                    value={studyPhase}
                    onChange={(e) => setStudyPhase(e.target.value)}
                  >
                    <option value="" disabled>
                      Select Study Phase
                    </option>
                    {studyPhaseOptions.map((option) => (
                      <option
                        key={option.id}
                        value={option.name}
                        className={
                          studyPhase === option.name ? "bg-primary-100" : ""
                        }
                      >
                        {option.name}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pointer-events-none pr-2">
                    <ChevronDown size={16} className="text-gray-400" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Filters;
