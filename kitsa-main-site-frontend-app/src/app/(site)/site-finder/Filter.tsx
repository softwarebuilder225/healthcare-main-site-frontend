import { useState, useRef, useEffect } from "react";
import { Search } from "lucide-react";
import Select from "react-select";

interface Option {
  value: string;
  label: string;
}

interface FiltersProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  condition: string;
  setCondition: (condition: string) => void;
  studyPhase: string;
  setStudyPhase: (phase: string) => void;
  fullwidth?: boolean; // New prop with default value of false
}

const Filters = ({
  searchQuery,
  setSearchQuery,
  condition,
  setCondition,
  studyPhase,
  setStudyPhase,
  fullwidth = false, // Set default value to false
}: FiltersProps) => {
  // State for filter drawer (mobile) and dropdown (small desktop)
  const [filterDrawerOpen, setFilterDrawerOpen] = useState<boolean>(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState<boolean>(false);
  const filterDrawerRef = useRef<HTMLDivElement | null>(null);
  const filterDropdownRef = useRef<HTMLDivElement | null>(null);

  // Sample options formatted for react-select
  const conditionOptions: Option[] = [{ value: "All", label: "All" }];
  const studyPhaseOptions: Option[] = [{ value: "All", label: "All" }];

  // Current selected values for react-select
  const selectedCondition =
    conditionOptions.find((option) => option.value === condition) || null;
  const selectedPhase =
    studyPhaseOptions.find((option) => option.value === studyPhase) || null;

  // Custom styles for desktop Select components
  const customStyles = {
    control: (base: any) => ({
      ...base,
      backgroundColor: "transparent",
      boxShadow: "none",
      border: "none",
      minHeight: "30px",
      height: "30px",
      cursor: "pointer",
      "&:hover": {
        border: "none",
      },
    }),
    valueContainer: (base: any) => ({
      ...base,
      padding: "0 0 0 2px",
      height: "30px",
    }),
    indicatorsContainer: (base: any) => ({
      ...base,
      height: "30px",
    }),
    dropdownIndicator: (base: any) => ({
      ...base,
      padding: "0 8px 0 0",
      color: "#9CA3AF",
    }),
    indicatorSeparator: () => ({
      display: "none",
    }),
    menu: (base: any) => ({
      ...base,
      zIndex: 100,
      marginTop: "2px",
    }),
    menuPortal: (base: any) => ({
      ...base,
      zIndex: 100,
    }),
    option: (base: any, state: any) => ({
      ...base,
      backgroundColor: state.isSelected
        ? "#E5E7EB"
        : state.isFocused
        ? "#F3F4F6"
        : "white",
      color: "#4B5563",
      cursor: "pointer",
      "&:active": {
        backgroundColor: "#E5E7EB",
      },
    }),
    singleValue: (base: any) => ({
      ...base,
      color: "inherit",
    }),
    placeholder: (base: any) => ({
      ...base,
      color: "#9CA3AF",
    }),
  };

  // Small desktop and mobile styles
  const smallScreenStyles = {
    ...customStyles,
    control: (base: any) => ({
      ...base,
      backgroundColor: "white",
      borderColor: "#E5E7EB",
      borderRadius: "6px",
      boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
      minHeight: "36px",
      cursor: "pointer",
      "&:hover": {
        borderColor: "#D1D5DB",
      },
    }),
    valueContainer: (base: any) => ({
      ...base,
      padding: "0 8px",
    }),
    placeholder: (base: any) => ({
      ...base,
      color: "#9CA3AF",
      fontSize: "14px",
    }),
  };

  // Handle search submission
  const handleSearch = () => {
    // Implement search functionality here (e.g., form submission)
    console.log("Searching with:", { searchQuery, condition, studyPhase });

    // Close both filter interfaces
    setIsFiltersOpen(false);
    setFilterDrawerOpen(false);
  };

  // Toggle small desktop filter dropdown
  const toggleFilters = () => {
    setIsFiltersOpen(!isFiltersOpen);
  };

  // Close filter drawer and dropdown when clicking outside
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

      // Handle small desktop dropdown
      if (
        isFiltersOpen &&
        filterDropdownRef.current &&
        !filterDropdownRef.current.contains(event.target as Node) &&
        !(event.target as HTMLElement).closest(
          ".small-desktop-filter-toggle-button"
        )
      ) {
        setIsFiltersOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [filterDrawerOpen, isFiltersOpen]);

  return (
    <>
      {/* Main filter container visible on large desktop only (>1000px) */}
      <div className="relative hidden xl:block" style={{ zIndex: 100 }}>
        <div
          className={`absolute top-0 left-0 right-0 mx-auto px-4 ${
            fullwidth ? "w-full" : "max-w-lg lg:max-w-xl xl:max-w-5xl"
          } flex items-center h-16`}
        >
          <div className="flex flex-row items-center w-full bg-white rounded-[16px] p-1 shadow-md border border-gray-100 overflow-hidden h-16 dark:bg-gray-800 dark:border-gray-700">
            {/* Search Input - 50% width */}
            <div className="w-1/2 border-r border-gray-200 dark:border-gray-700 px-4 h-full flex flex-col justify-center">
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

            {/* Condition Select - 25% width */}
            <div className="w-1/4 border-r border-gray-200 dark:border-gray-700 px-4 h-full flex flex-col justify-center">
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400">
                  Conditions
                </label>
              </div>
              <div>
                <Select
                  value={selectedCondition}
                  onChange={(option) => option && setCondition(option.value)}
                  options={conditionOptions}
                  placeholder="Select"
                  styles={customStyles}
                  menuPortalTarget={document.body}
                  classNamePrefix="select"
                  isSearchable={false}
                />
              </div>
            </div>

            {/* Study Phase Select - 25% width */}
            <div
              className="w-1/4 px-4 h-full flex flex-col justify-center"
              style={{ minWidth: 120 }}
            >
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400">
                  Study Phase
                </label>
              </div>
              <div>
                <Select
                  value={selectedPhase}
                  onChange={(option) => option && setStudyPhase(option.value)}
                  options={studyPhaseOptions}
                  placeholder="Select"
                  styles={customStyles}
                  menuPortalTarget={document.body}
                  classNamePrefix="select"
                  isSearchable={false}
                />
              </div>
            </div>

            {/* Search Button */}
            <div className="px-2 h-full flex items-center">
              <button
                className="text-white p-3 rounded-[10px] flex items-center justify-center h-[42px] w-[42px] transition-all duration-500 ease-in-out bg-primary-500 hover:bg-primary-600 active:bg-primary-700"
                onClick={handleSearch}
              >
                <Search size={24} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Small desktop filter layout (768px-1000px) */}
      <div
        className={`hidden md:block xl:hidden relative z-10 ${
          fullwidth ? "w-full" : "max-w-[300px] mx-auto"
        }`}
        ref={filterDropdownRef}
      >
        {/* Filter toggle button */}
        <button
          onClick={toggleFilters}
          className="small-desktop-filter-toggle-button px-3 py-2 bg-white dark:bg-gray-700 rounded-md w-full flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none transition-all shadow-md"
        >
          <div className="flex items-center">
            {/* Search Icon */}
            <svg
              className="h-5 w-5 text-gray-700 dark:text-gray-200 mr-2"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
              Search
            </span>
          </div>

          {/* Dropdown arrow */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={`h-4 w-4 text-gray-500 dark:text-gray-400 transition-transform duration-200 ${
              isFiltersOpen ? "transform rotate-180" : ""
            }`}
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        {/* Filter dropdown content */}
        {isFiltersOpen && (
          <div
            className={`absolute left-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-20 ${
              fullwidth ? "w-full" : "w-full"
            } overflow-hidden`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3 space-y-4">
              {/* Search Input */}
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
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Type here..."
                    className="w-full pl-10 pr-3 py-2 placeholder:text-sm rounded-md focus:outline-none focus:ring-1 focus:ring-gray-300 focus:border-gray-200 bg-white dark:bg-gray-700 dark:text-white border border-gray-300 dark:border-gray-600"
                  />
                </div>
              </div>

              {/* Condition Select */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Conditions
                </label>
                <Select
                  value={selectedCondition}
                  onChange={(option) => option && setCondition(option.value)}
                  options={conditionOptions}
                  placeholder="Select Condition"
                  styles={smallScreenStyles}
                  menuPortalTarget={document.body}
                  classNamePrefix="select"
                  isSearchable={false}
                />
              </div>

              {/* Study Phase Select */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Study Phase
                </label>
                <Select
                  value={selectedPhase}
                  onChange={(option) => option && setStudyPhase(option.value)}
                  options={studyPhaseOptions}
                  placeholder="Select Study Phase"
                  styles={smallScreenStyles}
                  menuPortalTarget={document.body}
                  classNamePrefix="select"
                  isSearchable={false}
                />
              </div>

              {/* Search Button */}
              <button
                className="w-full text-white py-2 px-4 rounded-md flex items-center justify-center transition-all duration-300 ease-in-out bg-primary-500 hover:bg-primary-600 active:bg-primary-700"
                onClick={handleSearch}
              >
                <Search size={18} className="mr-2" />
                <span>Search</span>
              </button>
            </div>
          </div>
        )}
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
          className={`fixed top-[77px] left-0 right-0 md:hidden transition-all duration-300 ease-in-out bg-white dark:bg-gray-800 shadow-md p-3 border-b border-gray-200 dark:border-gray-700 z-50 ${
            fullwidth ? "w-full" : ""
          }`}
          ref={filterDrawerRef}
          id="filter-drawer"
          onClick={(e) => e.stopPropagation()}
        >
          <div className={`${fullwidth ? "w-full" : "container mx-auto"}`}>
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
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              </div>

              {/* Conditions dropdown for mobile */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Conditions
                </label>
                <div>
                  <Select
                    value={selectedCondition}
                    onChange={(option) => option && setCondition(option.value)}
                    options={conditionOptions}
                    placeholder="Select Condition"
                    styles={smallScreenStyles}
                    menuPortalTarget={document.body}
                    classNamePrefix="select"
                    isSearchable={false}
                  />
                </div>
              </div>

              {/* Study Phase dropdown for mobile */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Study Phase
                </label>
                <div>
                  <Select
                    value={selectedPhase}
                    onChange={(option) => option && setStudyPhase(option.value)}
                    options={studyPhaseOptions}
                    placeholder="Select Study Phase"
                    styles={smallScreenStyles}
                    menuPortalTarget={document.body}
                    classNamePrefix="select"
                    isSearchable={false}
                  />
                </div>
              </div>

              {/* Search Button for mobile */}
              <button
                className="w-full text-white py-2 px-4 rounded-md flex items-center justify-center transition-all duration-300 ease-in-out bg-primary-500 hover:bg-primary-600 active:bg-primary-700"
                onClick={handleSearch}
              >
                <Search size={18} className="mr-2" />
                <span>Search</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Filters;
