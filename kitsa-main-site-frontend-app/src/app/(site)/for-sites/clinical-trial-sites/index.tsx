"use client";

import Button from "@/components/ui/Button";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect, KeyboardEvent, ChangeEvent } from "react";
import { Search, X, Plus } from "lucide-react";
import { websiteGeneralFilterValues } from "@/app/api/common";
import NewSiteRegistrationModal from "@/app/(auth)/kitsa-admin/claim-request-site/register-site/NewRegisterSiteModal";
import { RegisterSiteRequestForm } from "@/types/managed_sites/site_register";
import { createSiteRegisterRequest } from "@/app/api/kitsa-admin/claim-request-site/register-site";

interface SiteOption {
  id: string;
  name: string;
  address?: string;
  isRegister?: boolean;
}

const ClinicalTrialSites = () => {
  const router = useRouter();

  // Search state
  const [query, setQuery] = useState<string>("");
  const [results, setResults] = useState<SiteOption[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [error, setError] = useState<string | null>(null);
  const [preventSearch, setPreventSearch] = useState<boolean>(false);
  const [hasSelectedResult, setHasSelectedResult] = useState<boolean>(false);

  // Refs
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const uniqueId = useRef(`site-search-${Math.random().toString(36).substr(2, 9)}`);

  // Modal state
  const [showSiteRegisterModal, setShowSiteRegisterModal] = useState(false);
  const [loadingSiteRegister, setLoadingSiteRegister] = useState(false);

  const registerOption: SiteOption = {
    id: "__register__",
    name: "Register New Site",
    isRegister: true
  };

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Debounced search function
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    // Don't search if we have a selected result, are preventing search, or query is too short
    if (hasSelectedResult || preventSearch || query.trim().length < 3) {
      if (preventSearch) {
        setPreventSearch(false);
      }
      if (query.trim().length < 3) {
        setResults([]);
        setIsOpen(false);
      }
      return;
    }

    debounceRef.current = setTimeout(() => {
      searchSites(query);
    }, 500);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query, preventSearch, hasSelectedResult]);

  const searchSites = async (searchQuery: string): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await websiteGeneralFilterValues({
        module: "site_locations",
        text_filter: searchQuery,
      });

      // Process site options - FIXED: Use formatted_address instead of address
      let siteOptions: SiteOption[] = [];
      if (Array.isArray(data?.sites)) {
        siteOptions = data.sites
          .filter((site: any) => site.site_id !== "__register__")
          .map((site: any) => ({
            id: site.site_id,
            name: site.name,
            address: site.formatted_address, // FIXED: Changed from site.address to site.formatted_address
          }));
      }

      // Always include register option at the top
      const allResults = [...siteOptions, registerOption];
      setResults(allResults);
      setIsOpen(true);
      setSelectedIndex(-1);
    } catch (err) {
      setError("Failed to search sites");
      setResults([registerOption]);
      setIsOpen(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const newValue = e.target.value;
    setQuery(newValue);

    // If user is manually typing, reset the selection state
    if (hasSelectedResult) {
      setHasSelectedResult(false);
      setPreventSearch(false);
    }
  };

  const handleResultSelect = (result: SiteOption): void => {
    if (result.isRegister) {
      setShowSiteRegisterModal(true);
      setIsOpen(false);
    } else {
      // Set flags to prevent further searching
      setPreventSearch(true);
      setHasSelectedResult(true);
      setQuery(result.name);
      setIsOpen(false);
      setSelectedIndex(-1);

      // Navigate to site page
      router.push(`/s/site_id-${result.id}`);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (!isOpen || results.length === 0) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < results.length - 1 ? prev + 1 : prev
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0) {
          handleResultSelect(results[selectedIndex]);
        }
        break;
      case "Escape":
        setIsOpen(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const handleInputFocus = (): void => {
    // Only open dropdown if no result has been selected and we have results
    if (!hasSelectedResult && results.length > 0) {
      setIsOpen(true);
    }
  };

  const clearSearch = (): void => {
    setQuery("");
    setResults([]);
    setIsOpen(false);
    setSelectedIndex(-1);
    setError(null);
    setPreventSearch(false);
    setHasSelectedResult(false);
    inputRef.current?.focus();
  };

  const getInputStyling = () => ({
    height: "58px",
    borderRadius: "32px",
    gap: "12px",
    fontSize: "16px",
    position: "relative" as const,
    paddingLeft: "24px",
    paddingRight: query ? "48px" : "48px",
    border: "1px solid #DDDDDD",
    fontFamily: "Inter",
    fontWeight: 400,
    lineHeight: "100%",
    letterSpacing: "0%",
    color: hasSelectedResult ? "#2563eb" : "#8FA0C1",
    backgroundColor: hasSelectedResult ? "#eff6ff" : "white",
  });

  const renderResultItem = (result: SiteOption, index: number) => {
    return (
      <div
        key={result.id}
        onClick={() => handleResultSelect(result)}
        className={`flex items-center px-3 py-2 cursor-pointer transition-colors ${index === selectedIndex
            ? "bg-blue-50 border-l-4 border-blue-500"
            : "hover:bg-gray-50"
          }`}
      >
        {result.isRegister && (
          <Plus size={14} className="text-blue-600 mr-2 flex-shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          {result.isRegister && (
            <div className="text-xs text-gray-500 break-words leading-tight text-start flex">
              Can't find your site?
            </div>
          )}
          <div className={`font-medium flex text-start ${result.isRegister ? "text-blue-600" : "text-gray-900"
            }`}>
            {result.name}
          </div>
          {result.address && (
            <div className="text-xs text-gray-500 break-words leading-tight text-start flex">
              {result.address}
            </div>
          )}
        </div>
      </div>
    );
  };

  const handleCreateSiteRegisterRequest = async (
    data: RegisterSiteRequestForm
  ) => {
    setLoadingSiteRegister(true);
    try {
      const responseData = await createSiteRegisterRequest(data);
      if (responseData) {
        setShowSiteRegisterModal(false);
      }
    } catch (err: any) {
      console.error(err?.message || "Failed to create site register request");
    } finally {
      setLoadingSiteRegister(false);
    }
  };

  return (
    <>
      <section className="main-section" id="site-management">
        <div className="container mx-auto px-8 md:px-16 flex flex-col items-center">
          <div className="text-center mb-14 w-full max-w-5xl pt-14">
            <h2 className="text-h2 font-bold text-website-100 dark:text-white hidden sm:block">
              Empowering Clinical Trial Sites
            </h2>
            <h3 className="text-28 font-semibold text-website-100 dark:text-white block sm:hidden">
              Empowering Clinical Trial Sites
            </h3>
            <p className="text-body font-normal text-website-400 dark:text-gray/300 mt-4 hidden sm:block">
            <span>Kitsa enables healthcare providers of all sizes to integrate clinical trials into their standard of care. Through our <span className="text-red-600">marketplace</span> model, sites can showcase their capabilities, get discovered by sponsors, and be automatically matched to relevant trials based on experience.
            <br/>
            <br/>
            Our AI-powered tools connect to your EHR to pre-screen patients and help you consistently meet or exceed recruitment targets with minimal disruption to your workflow.
            </span>
            </p>
            <p className="text-body-sm font-normal text-website-400 dark:text-gray/300 mt-4 block sm:hidden">
              Kitsa enables healthcare providers of all sizes to seamlessly
              integrate clinical trials into their standard of care. Through our
              marketplace model, sites can easily share their capabilities and
              preferences with Pharma, and get automatically matched to relevant
              trials based on their experience. Our AI-powered patient discovery
              tools connect to your EHR, pre-screen eligible patients, and help
              you consistently meet or exceed recruitment targets — all with
              minimal disruption to your workflow.
            </p>

            <div className="flex justify-center mt-8">
              <div className="max-w-md relative w-full">
                <div
                  ref={containerRef}
                  className="relative site-search-container"
                >
                  <style jsx>{`
                    .site-search-input {
                      width: 100%;
                    }
                    .site-search-input::placeholder {
                      color: #8fa0c1;
                      opacity: 0.8;
                    }
                  `}</style>
                  {/* Search Input */}
                  <div className="relative">
                    <input
                      ref={inputRef}
                      id={uniqueId.current}
                      name={`siteSearch-${uniqueId.current}`}
                      type="text"
                      value={query}
                      onChange={handleInputChange}
                      onKeyDown={handleKeyDown}
                      onFocus={handleInputFocus}
                      placeholder="Enter your site name or address..."
                      className="site-search-input rounded-full focus:outline-none focus:border-transparent"
                      style={getInputStyling()}
                    />

                    {/* Icons */}
                    <div className="absolute inset-y-0 right-0 flex items-center pr-2 z-10">
                      {isLoading && query.length >= 3 && (
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-[#4B679F] border-t-transparent mr-2" />
                      )}
                      {query && !isLoading && (
                        <button
                          onClick={clearSearch}
                          className="mr-2 p-1 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
                          type="button"
                        >
                          <X size={14} color="#4B679F" />
                        </button>
                      )}
                      <Search size={20} color="#4B679F" className="mr-4" />
                    </div>
                  </div>

                  {/* Error Display */}
                  {error && (
                    <div className="absolute top-full left-0 right-0 mt-1 p-3 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm z-50">
                      {error}
                    </div>
                  )}

                  {/* Results Dropdown */}
                  {isOpen && results.length > 0 && (
                    <div
                      ref={resultsRef}
                      className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-2xl shadow-lg max-h-80 overflow-y-auto z-50"
                    >
                      {results.map((result, index) => renderResultItem(result, index))}
                    </div>
                  )}

                  {/* No results message */}
                  {isOpen &&
                    query.length >= 3 &&
                    results.length === 1 && // Only register option
                    results[0].isRegister &&
                    !isLoading &&
                    !error && (
                      <>
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-2xl shadow-lg z-50">
                        <div className="text-gray-400 font-normal py-4">No results found</div>
                        <div className="">
                          {results.map((result, index) => renderResultItem(result, index))}
                        </div>
                      </div>
                    </>
                    )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <NewSiteRegistrationModal
        isOpen={showSiteRegisterModal}
        onClose={() => setShowSiteRegisterModal(false)}
        loading={loadingSiteRegister}
        onSave={handleCreateSiteRegisterRequest}
      />
    </>
  );
};

export default ClinicalTrialSites;