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
  const [filterDrawerOpen, setFilterDrawerOpen] = useState<boolean>(false);
  const filterDrawerRef = useRef<HTMLDivElement | null>(null);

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
      zIndex: 9999,
      marginTop: "2px",
    }),
    menuPortal: (base: any) => ({
      ...base,
      zIndex: 9999,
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

  // Mobile styles
  const mobileStyles = {
    ...customStyles,
    control: (base: any) => ({
      ...base,
      backgroundColor: "white",
      borderColor: "#E5E7EB",
      borderRadius: "6px",
      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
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
    indicatorsContainer: (base: any) => ({
      ...base,
    }),
  };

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
        <div className="absolute top-0 left-0 right-0 mx-auto px-4 max-w-lg lg:max-w-xl xl:max-w-5xl flex items-center h-16">
          <div className="flex flex-row items-center w-full bg-white rounded-lg p-1 shadow-md border border-gray-100 overflow-hidden h-16 dark:bg-gray-800 dark:border-gray-700">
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
            <div className="w-1/4 px-4 h-full flex flex-col justify-center" style={{ minWidth: 120 }}>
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
              <button className="text-white p-3 rounded-lg flex items-center justify-center h-12 w-12 transition-all duration-500 ease-in-out bg-primary-500 hover:bg-primary-600 active:bg-primary-700 ">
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
                    styles={mobileStyles}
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
                    styles={mobileStyles}
                    menuPortalTarget={document.body}
                    classNamePrefix="select"
                    isSearchable={false}
                  />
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