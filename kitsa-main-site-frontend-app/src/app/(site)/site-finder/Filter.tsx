import { useState, useRef, useEffect } from "react";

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

  // Common styles for inputs and selects with 36px height
  const inputSelectStyle = "h-9"; // h-9 is 36px in Tailwind

  return (
    <>
      {/* Main filter container visible on desktop */}
      <div className="bg-white dark:bg-gray-800 p-0 mt-[64px] relative z-40 hidden md:block">
        <div className="container mx-auto p-2">
          <div className="grid grid-cols-12 gap-4 items-center">
            {/* Search Form - visible on md and larger screens */}
            <div className="col-span-12 md:col-span-6 lg:col-span-4 mb-4 md:mb-0">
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
                  id="search-query-desktop"
                  className={`w-full pl-10 pr-3 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:text-primary-500 focus:text-primary-500 bg-white dark:bg-gray-700 dark:text-white ${inputSelectStyle}`}
                  placeholder="Ask a question..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Empty space - hidden on small screens, visible on medium and large */}
            <div className="hidden lg:block lg:col-span-4"></div>

            {/* Condition and Study Phase dropdowns - visible on md and larger screens */}
            <div className="md:col-span-3 lg:col-span-2 mb-4 md:mb-0">
              <select
                id="conditions-desktop"
                className={`w-full px-3 pr-8 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:text-primary-500 focus:text-primary-500 bg-white dark:bg-gray-700 dark:text-white text-gray-500 appearance-none ${inputSelectStyle}`}
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                style={{
                  backgroundImage:
                    'url(\'data:image/svg+xml;charset=US-ASCII,<svg width="24" height="24" xmlns="http://www.w3.org/2000/svg" fill-rule="evenodd" clip-rule="evenodd"><path d="M23.245 4l-11.245 14.374-11.219-14.374-.781.619 12 15.381 12-15.391-.755-.609z"/></svg>\')',
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 8px center",
                  backgroundSize: "12px",
                }}
              >
                <option value="" disabled>
                  Conditions
                </option>
                {conditionOptions.map((option) => (
                  <option key={option.id} value={option.name}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 lg:col-span-2">
              <select
                id="study-phase-desktop"
                className={`w-full px-3 pr-8 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:text-primary-500 focus:text-primary-500 bg-white dark:bg-gray-700 dark:text-white text-gray-500 appearance-none ${inputSelectStyle}`}
                value={studyPhase}
                onChange={(e) => setStudyPhase(e.target.value)}
                style={{
                  backgroundImage:
                    'url(\'data:image/svg+xml;charset=US-ASCII,<svg width="24" height="24" xmlns="http://www.w3.org/2000/svg" fill-rule="evenodd" clip-rule="evenodd"><path d="M23.245 4l-11.245 14.374-11.219-14.374-.781.619 12 15.381 12-15.391-.755-.609z"/></svg>\')',
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 8px center",
                  backgroundSize: "12px",
                }}
              >
                <option value="" disabled>
                  Study Phase
                </option>
                {studyPhaseOptions.map((option) => (
                  <option key={option.id} value={option.name}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky top filter toggle button container - only visible on mobile */}
      <div className="md:hidden fixed z-40 top-[45px] left-0 right-0 flex justify-center border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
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
          className="fixed top-[77px] left-0 right-0 md:hidden transition-all duration-300 ease-in-out bg-white dark:bg-gray-800 shadow-md p-3 border-b border-gray-200 dark:border-gray-700 z-40"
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
                    className={`w-full pl-10 pr-3 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:text-primary-500 focus:text-primary-500 bg-white dark:bg-gray-700 dark:text-white ${inputSelectStyle}`}
                    placeholder="Ask a question..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              {/* Conditions dropdown for mobile - with constraints to fix overflow */}
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Conditions
                </label>
                <div className="relative">
                  <select
                    className={`w-full px-3 pr-8 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:text-primary-500 focus:text-primary-500 bg-white dark:bg-gray-700 dark:text-white text-gray-500 appearance-none max-w-full ${inputSelectStyle}`}
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                    style={{
                      backgroundImage:
                        'url(\'data:image/svg+xml;charset=US-ASCII,<svg width="24" height="24" xmlns="http://www.w3.org/2000/svg" fill-rule="evenodd" clip-rule="evenodd"><path d="M23.245 4l-11.245 14.374-11.219-14.374-.781.619 12 15.381 12-15.391-.755-.609z"/></svg>\')',
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 8px center",
                      backgroundSize: "12px",
                    }}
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
                </div>
              </div>

              {/* Study Phase dropdown for mobile - with constraints to fix overflow */}
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Study Phase
                </label>
                <div className="relative">
                  <select
                    className={`w-full px-3 pr-8 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:text-primary-500 focus:text-primary-500 bg-white dark:bg-gray-700 dark:text-white text-gray-500 appearance-none max-w-full ${inputSelectStyle}`}
                    value={studyPhase}
                    onChange={(e) => setStudyPhase(e.target.value)}
                    style={{
                      backgroundImage:
                        'url(\'data:image/svg+xml;charset=US-ASCII,<svg width="24" height="24" xmlns="http://www.w3.org/2000/svg" fill-rule="evenodd" clip-rule="evenodd"><path d="M23.245 4l-11.245 14.374-11.219-14.374-.781.619 12 15.381 12-15.391-.755-.609z"/></svg>\')',
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 8px center",
                      backgroundSize: "12px",
                    }}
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
