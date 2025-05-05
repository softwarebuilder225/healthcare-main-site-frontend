"use client";

import React, { useEffect, useRef, useState } from "react";
import HeaderLink from "@/components/Layout/Header/Navigation/HeaderLink";
import ChipItems from "@/components/SharedComponent/ChipItems";
import Table from "@/components/SharedComponent/Table";
import { HeaderItem } from "@/types/menu";
import { ColumnDef } from "@tanstack/react-table";
import Slider from "react-slick";
import type { Settings } from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { toast } from "react-toastify";

// Add loading state and API data interfaces
interface SiteDetailData {
  info: {
    name: string;
    address: {
      street: string;
      city: string;
      state: string;
      zip: string;
      country: string;
    };
    phone: string;
    primaryContact: {
      name: string;
      email: string;
      phone: string;
    };
    googleMapLink: string;
    websiteLink: string;
    sponsors: string[];
    therapeuticAreas: string[];
  };
  capabilities: {
    equipment: string[];
    researchTeam: string[];
    investigators: {
      name: string;
      role: string;
      specialty: string;
      email: string;
    }[];
    areasOfInterest: string[];
    assessmentAndProcedures: string[];
    languages: string[];
    localLabAttached: boolean;
    diversityInArea: {
      race: string;
      ageRange: string;
      percentageOfPopulation: number;
    }[];
  };
  trials: {
    active: {
      nctId: string;
      investigatorName: string;
      email: string;
      contactNumber: string;
      condition: string;
      sponsor: string;
      clinicalTrialsGovLink: string;
    }[];
    past: {
      nctId: string;
      investigatorName: string;
      email: string;
      contactNumber: string;
      condition: string;
      sponsor: string;
      clinicalTrialsGovLink: string;
      details: {
        title: string;
        duration: string;
        description: string;
      };
    }[];
  };
}

const mockData = {
  facility: {
    name: "Cleveland Clinical Trials",
    address: {
      street: "456 Innovation Way",
      city: "Cleveland",
      state: "Ohio",
      zip: "44101",
      country: "United States",
    },
    phone: "+1 234 567 8901",
    primaryContact: {
      name: "John Doe",
      email: "John.doe@example.com",
      phone: "+1 234 567 8901",
    },
    googleMapLink: "",
    websiteLink: "",
    sponsors: ["Pfizer", "Sanofi", "Novartis", "Eli Lilly", "Roche", "AbbVie"],
    therapeuticAreas: [
      "Type 2 Diabetes",
      "Alzheimer's Disease",
      "Hypertension",
      "Osteoarthritis",
      "Asthma",
      "Breast Cancer",
    ],
  },
  trials: {
    active: [
      {
        nctId: "NCT12345678",
        investigatorName: "John Doe",
        email: "John.doe@example.com",
        contactNumber: "+1234567890",
        condition: "Asthma",
        sponsor: "Roche",
        clinicalTrialsGovLink: "link",
      },
      {
        nctId: "NCT45673892",
        investigatorName: "Jane Doe",
        email: "Jane.doe@example.com",
        contactNumber: "+1898989899",
        condition: "Osteoarthritis",
        sponsor: "Pfizer",
        clinicalTrialsGovLink: "link",
      },
    ],
    past: [
      {
        nctId: "NCT12345338",
        investigatorName: "John Doe",
        email: "John.doe@example.com",
        contactNumber: "+1234567450",
        condition: "Hypertension",
        sponsor: "Roche",
        clinicalTrialsGovLink: "link",
        details: {
          title: "Roche – Phase 3 Hypertension- Trial C",
          duration: "Mar-2024 to Jul 2025",
          description:
            "This trial evaluates the effectiveness of a new medication in lowering blood pressure for patients with severe hypertension. It will involve approximately 500 patients and assess both short-term and long-term effects of the medication.",
        },
      },
      {
        nctId: "NCT45673322",
        investigatorName: "Jane Doe",
        email: "Jane.doe@example.com",
        contactNumber: "+1898989679",
        condition: "Osteoarthritis",
        sponsor: "AbbVie",
        clinicalTrialsGovLink: "link",
        details: {
          title: "AbbVie – Phase 3 Osteoarthritis",
          duration: "Oct-2024 to Aug 2025",
          description:
            "This trial evaluates the effectiveness of a new medication in for patients with Osteoarthritis. It will involve approximately 300 patients and assess both short-term and long-term effects of the medication.",
        },
      },
    ],
  },
  siteCapabilities: {
    equipment: [
      "Centrifuge",
      "-80°C Freezer",
      "ECG/EKG Machine",
      "-20°C Freezer",
      "Temperature-Controlled Drug Storage",
      "Portable Spirometer",
    ],
    researchTeam: [
      "2 Study Coordinator",
      "1 MD/DO",
      "2 Principal Investigator",
    ],
    investigators: [
      {
        name: "Jane Doe",
        role: "Principal-Investigator",
        specialty: "Internal Medicine",
        email: "Jane.doe@example.com",
      },
      {
        name: "John Doe",
        role: "Principal-Investigator",
        specialty: "Internal Medicine",
        email: "John.doe@example.com",
      },
      {
        name: "John Doe",
        role: "Sub-Investigator",
        specialty: "Internal Medicine",
        email: "John.doe@example.com",
      },
      {
        name: "John Doe",
        role: "Sub-Investigator",
        specialty: "Internal Medicine",
        email: "John.doe@example.com",
      },
    ],
    areasOfInterest: [
      "Asthma",
      "Breast Cancer",
      "Type 2 Diabetes",
      "Lung Cancer",
      "Hypertension",
      "Osteoarthritis",
    ],
    assessmentAndProcedures: [
      "Blood Sampling",
      "Patient Interviews",
      "Spirometry",
      "Imaging",
      "ECG Monitoring",
      "Drug Administration",
    ],
    languages: ["English", "Spanish", "French"],
    localLabAttached: true,
    diversityInArea: [
      {
        race: "Black",
        ageRange: "18-45",
        percentageOfPopulation: 20,
      },
      {
        race: "Asian",
        ageRange: "18-60",
        percentageOfPopulation: 10,
      },
    ],
  },
};

interface DemographicData {
  race: string;
  ageRange: string;
  percentageOfPopulation: number;
}

const diversityData = [
  {
    race: "Black",
    ageRange: "18-45",
    percentageOfPopulation: 20,
  },
  {
    race: "Asian",
    ageRange: "18-60",
    percentageOfPopulation: 10,
  },
];

// Define columns for demographic data
const diversityColumns: ColumnDef<DemographicData>[] = [
  {
    accessorKey: "race",
    header: "Race/Ethnicity",
    size: 200,
  },
  {
    accessorKey: "ageRange",
    header: "Age Range",
    size: 150,
  },
  {
    accessorKey: "percentageOfPopulation",
    header: "Percentage of Population",
    size: 200,
    cell: ({ row }) => (
      <div className="flex items-center">
        <span>{row.original.percentageOfPopulation}%</span>
        <div className="ml-2 w-24 bg-gray-200 rounded-full h-2.5">
          <div
            className="bg-blue-600 h-2.5 rounded-full"
            style={{ width: `${row.original.percentageOfPopulation}%` }}
          ></div>
        </div>
      </div>
    ),
  },
];

interface SiteCardDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  facilityId?: string | number;
  facilityName?: string;
  facilityData?: any;
}

interface ClinicalTrials {
  nctId: string;
  investigatorName: string;
  email: string;
  contactNumber: string;
  condition: string;
  sponsor: string;
  clinicalTrialsGovLink: string;
}

// Define columns
const trialColumns: ColumnDef<ClinicalTrials>[] = [
  {
    accessorKey: "nctId",
    header: "NCT ID",
    cell: ({ row }) => (
      <a
        href={`https://clinicaltrials.gov/study/${row.original.nctId}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 hover:underline"
      >
        {row.original.nctId}
      </a>
    ),
    size: 150,
  },
  {
    accessorKey: "investigatorName",
    header: "Investigator",
    size: 180,
  },
  {
    accessorKey: "email",
    header: "Email",
    size: 220,
    cell: ({ row }) => (
      <a
        href={`mailto:${row.original.email}`}
        className="text-blue-600 hover:underline"
      >
        {row.original.email}
      </a>
    ),
  },
  {
    accessorKey: "contactNumber",
    header: "Contact Number",
    size: 150,
  },
  {
    accessorKey: "condition",
    header: "Condition",
    size: 150,
  },
  {
    accessorKey: "sponsor",
    header: "Sponsor",
    size: 150,
  },
  {
    accessorKey: "clinicalTrialsGovLink",
    header: "Actions",
    size: 100,
    cell: ({ row }) => (
      <a
        href={`https://clinicaltrials.gov/study/${row.original.nctId}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 hover:underline"
      >
        View
      </a>
    ),
  },
];

// Add this skeleton loader component at the top of the file
const SkeletonLoader: React.FC<{type: 'text' | 'title' | 'box' | 'circle', className?: string}> = ({ type, className }) => {
  const baseClass = "animate-pulse bg-gray-200";
  
  if (type === 'text') {
    return <div className={`${baseClass} h-4 rounded ${className}`}></div>;
  } else if (type === 'title') {
    return <div className={`${baseClass} h-6 rounded ${className}`}></div>;
  } else if (type === 'box') {
    return <div className={`${baseClass} rounded ${className}`}></div>;
  } else if (type === 'circle') {
    return <div className={`${baseClass} rounded-full ${className}`}></div>;
  }
  
  return null;
};

const SiteCardDetailModal: React.FC<SiteCardDetailModalProps> = ({
  isOpen,
  onClose,
  facilityId,
  facilityName,
  facilityData = {},
}) => {
  // Add state for loading and site data
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [siteData, setSiteData] = useState<SiteDetailData | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Add state for favorite status
  const [isFavorite, setIsFavorite] = useState<boolean>(false);

  // Create refs for each section
  const contentContainerRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<Slider | null>(null);

  // Helper function to format dates
  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short' };
    return date.toLocaleDateString('en-US', options);
  };

  // Function to transform API response to our format
  const transformApiResponse = (apiData: any): SiteDetailData => {
    // Get the primary location
    const primaryLocation = apiData.locations && apiData.locations.length > 0 
      ? apiData.locations[0] 
      : null;
      
    return {
      info: {
        name: primaryLocation?.name || apiData.kitsa_id || "Unknown Site",
        address: {
          street: primaryLocation?.address || "",
          city: primaryLocation?.city || "",
          state: primaryLocation?.state || "",
          zip: primaryLocation?.zip || "",
          country: primaryLocation?.country || "United States",
        },
        phone: apiData.phone || "N/A",
        primaryContact: {
          name: apiData.contacts && apiData.contacts.length > 0 
            ? apiData.contacts[0].name 
            : "N/A",
          email: apiData.email || (apiData.contacts && apiData.contacts.length > 0 
            ? apiData.contacts[0].email 
            : "N/A"),
          phone: apiData.phone || (apiData.contacts && apiData.contacts.length > 0 
            ? apiData.contacts[0].phone 
            : "N/A"),
        },
        googleMapLink: "", // Not provided in the API
        websiteLink: apiData.website_url || "",
        sponsors: apiData.clinical_trials 
          ? Array.from(new Set(apiData.clinical_trials.map((trial: any) => trial.sponsors).flat()))
          : [],
        therapeuticAreas: apiData.therapeutic_areas || 
          (apiData.clinical_trials 
            ? Array.from(new Set(apiData.clinical_trials.map((trial: any) => trial.conditions).flat()))
            : []),
      },
      capabilities: {
        equipment: [], // Not provided in the API
        researchTeam: apiData.staff_members 
          ? apiData.staff_members.map((member: any) => 
              `${member.count || 1} ${member.role || "Staff Member"}`) 
          : [],
        investigators: [], // Not provided in the API
        areasOfInterest: apiData.therapeutic_areas || [],
        assessmentAndProcedures: apiData.capabilities || [],
        languages: ["English"], // Default, not provided in the API
        localLabAttached: false, // Not provided in the API
        diversityInArea: [], // Not provided in the API
      },
      trials: {
        active: apiData.clinical_trials 
          ? apiData.clinical_trials
              .filter((trial: any) => 
                trial.overall_status === "RECRUITING" || 
                trial.overall_status === "NOT_YET_RECRUITING" ||
                trial.overall_status === "ACTIVE_NOT_RECRUITING")
              .map((trial: any) => ({
                nctId: trial.nct_id || "N/A",
                investigatorName: trial.investigators && trial.investigators.length > 0 
                  ? trial.investigators[0].name 
                  : "N/A",
                email: trial.central_contacts && trial.central_contacts.length > 0 
                  ? trial.central_contacts[0].email 
                  : "N/A",
                contactNumber: trial.central_contacts && trial.central_contacts.length > 0 
                  ? trial.central_contacts[0].phone 
                  : "N/A",
                condition: trial.conditions && trial.conditions.length > 0 
                  ? trial.conditions[0] 
                  : "N/A",
                sponsor: trial.sponsors && trial.sponsors.length > 0 
                  ? trial.sponsors[0] 
                  : "N/A",
                clinicalTrialsGovLink: `https://clinicaltrials.gov/study/${trial.nct_id}`,
              }))
          : [],
        past: apiData.clinical_trials 
          ? apiData.clinical_trials
              .filter((trial: any) => 
                trial.overall_status === "COMPLETED" || 
                trial.overall_status === "TERMINATED" ||
                trial.overall_status === "WITHDRAWN")
              .map((trial: any) => ({
                nctId: trial.nct_id || "N/A",
                investigatorName: trial.investigators && trial.investigators.length > 0 
                  ? trial.investigators[0].name 
                  : "N/A",
                email: trial.central_contacts && trial.central_contacts.length > 0 
                  ? trial.central_contacts[0].email 
                  : "N/A",
                contactNumber: trial.central_contacts && trial.central_contacts.length > 0 
                  ? trial.central_contacts[0].phone 
                  : "N/A",
                condition: trial.conditions && trial.conditions.length > 0 
                  ? trial.conditions[0] 
                  : "N/A",
                sponsor: trial.sponsors && trial.sponsors.length > 0 
                  ? trial.sponsors[0] 
                  : "N/A",
                clinicalTrialsGovLink: `https://clinicaltrials.gov/study/${trial.nct_id}`,
                details: {
                  title: trial.brief_title || `${trial.sponsors[0] || 'Unknown'} - ${trial.conditions[0] || 'Unknown Condition'}`,
                  duration: trial.start_date && trial.completion_date 
                    ? `${formatDate(trial.start_date)} to ${formatDate(trial.completion_date)}` 
                    : "N/A",
                  description: trial.official_title || "No description available",
                },
              }))
          : [],
      }
    };
  };

  // Add this function before the useEffect
  const fetchSiteDetails = async (kitsaId: string | number) => {
    if (!kitsaId) {
      setError("Missing Kitsa ID required to fetch site details");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      console.log(`Fetching details for site with Kitsa ID: ${kitsaId}`);
      
      // Get auth token from localStorage
      const token = localStorage.getItem("auth-token");
      const headers: HeadersInit = {
        'Content-Type': 'application/json'
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      // Call the API endpoint with site_id parameter
      // Note: Make sure the route is 'sites' not 'site'
      const response = await fetch(`/api/site/detail?site_id=${kitsaId}`, {
        method: 'GET',
        headers,
      });
      
      if (!response.ok) {
        // Parse error message from API if available
        let errorMessage = `API returned status: ${response.status}`;
        try {
          const errorData = await response.json();
          if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch (e) {
          // If we can't parse JSON, use the status text
          errorMessage = `API Error: ${response.statusText || response.status}`;
        }
        throw new Error(errorMessage);
      }
      
      const result = await response.json();
      
      if (result.status === "success" && result.data) {
        console.log("Site detail data fetched successfully:", result.data);
        
        // Transform API response to match our expected format
        const transformedData = transformApiResponse(result.data);
        setSiteData(transformedData);
      } else {
        throw new Error(result.message || "Failed to fetch site details");
      }
    } catch (err) {
      console.error("Error fetching site details:", err);
      setError(err instanceof Error ? err.message : "An unknown error occurred");
      toast.error("Failed to load site details. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Then update your useEffect to use this function
  useEffect(() => {
    if (!isOpen) return;
    
    // Get Kitsa ID from facility data, or fall back to facilityId
    const kitsaId = facilityData?.kitsa_id || facilityData?.k || facilityData?.id || facilityId;
    fetchSiteDetails(kitsaId);
    
  }, [isOpen, facilityData, facilityId]);

  // Check if site is favorited on load
  useEffect(() => {
    if (!facilityId) return;
    
    // Try to get favorite status from client cache
    try {
      const cached = localStorage.getItem('client-favorites-cache');
      if (cached) {
        const favorites = JSON.parse(cached);
        setIsFavorite(!!favorites[String(facilityId)]);
      }
    } catch (e) {
      console.warn('Error checking favorite status:', e);
    }
  }, [facilityId]);

  // Add toggle favorite function
  const toggleFavorite = async () => {
    if (!facilityId) return;
    
    try {
      const user = localStorage.getItem("user-data");
      const token = localStorage.getItem("auth-token");
      
      if (!token) {
        toast.error("You need to be logged in to save sites");
        return;
      }
      
      // Make API request to toggle favorite status
      const response = await fetch("/api/user/saved-sites", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          user_id: user ? parseInt(JSON.parse(user).id) || 0 : 0,
          site_id: facilityId,
        }),
      });
      
      if (!response.ok) {
        throw new Error("Failed to update favorite status");
      }
      
      // Toggle favorite state locally
      const newFavoriteState = !isFavorite;
      setIsFavorite(newFavoriteState);
      
      // Update client cache
      try {
        const cached = localStorage.getItem('client-favorites-cache') || "{}";
        const favorites = JSON.parse(cached);
        favorites[String(facilityId)] = newFavoriteState;
        localStorage.setItem('client-favorites-cache', JSON.stringify(favorites));
      } catch (e) {
        console.warn('Error updating favorites cache:', e);
      }
      
      toast.success(
        isFavorite 
          ? "Site removed from saved sites" 
          : "Site added to saved sites"
      );
    } catch (error) {
      console.error("Error toggling favorite:", error);
      toast.error(String(error) || "An error occurred while updating saved sites");
    }
  };

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscKey);

    // Prevent body scrolling when modal is open
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      window.removeEventListener("keydown", handleEscKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  // Define header tabs with onClick handlers
  const headerTabs: HeaderItem[] = [
    {
      label: "Site Details",
      href: "#site-details",
      title: "Site Details",
      path: "#site-details",
    },
    {
      label: "Capabilities",
      href: "#capabilities",
      title: "Capabilities",
      path: "#capabilities",
    },
    {
      label: "Trials",
      href: "#trials",
      title: "Trials",
      path: "#trials",
    },
    {
      label: "Area Info",
      href: "#area-info",
      title: "Area Info",
      path: "#area-info",
    },
  ];

  // Add share functionality
  const handleShare = () => {
    if (!facilityId || !facilityName) return;
    
    // Create share URL for this site
    const shareUrl = `${window.location.origin}/site-finder?site=${facilityId}`;
    
    // Check if Web Share API is available
    if (navigator.share) {
      navigator.share({
        title: `${facilityName} - Site Details`,
        text: `Check out this clinical trial site: ${facilityName}`,
        url: shareUrl,
      })
      .then(() => console.log('Successfully shared'))
      .catch((error) => console.log('Error sharing:', error));
    } else {
      // Fallback - copy link to clipboard
      navigator.clipboard.writeText(shareUrl)
        .then(() => toast.success("Link copied to clipboard"))
        .catch(() => toast.error("Failed to copy link"));
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center w-full h-full overflow-hidden bg-black bg-opacity-40 animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex flex-col w-11/12 max-w-6xl max-h-screen overflow-hidden bg-white rounded-lg shadow-lg animate-slideIn">
        {/* Modal Header */}
        <div className="flex items-center justify-between z-10 min-h-16 px-4 py-0 bg-white border-b border-gray-200 shadow-sm">
          <div className="flex-none min-w-32">
            <button
              className="flex items-center gap-1 px-3 py-2 text-sm bg-transparent border-none cursor-pointer transition-all duration-200"
              onClick={onClose}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              Back to search
            </button>
          </div>

          <div className="flex-1 flex justify-center">
            <div className="flex justify-center">
              {headerTabs.map((item: HeaderItem, index: number) => (
                <HeaderLink key={index} item={item} />
              ))}
            </div>
          </div>

          <div className="flex-none min-w-32">
            <div className="flex gap-2 justify-end">
              <button 
                onClick={toggleFavorite} 
                className="flex items-center gap-1 px-2.5 py-1.5 text-sm bg-transparent border-none cursor-pointer transition-all duration-200"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill={isFavorite ? "#ed8936" : "none"}
                  stroke={isFavorite ? "#ed8936" : "currentColor"}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
                <span className="md:inline hidden">{isFavorite ? "Saved" : "Save"}</span>
              </button>
              <button 
                onClick={handleShare}
                className="flex items-center gap-1 px-2.5 py-1.5 text-sm bg-transparent border-none cursor-pointer transition-all duration-200"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
                  <polyline points="16 6 12 2 8 6"></polyline>
                  <line x1="12" y1="2" x2="12" y2="15"></line>
                </svg>
                <span className="md:inline hidden">Share</span>
              </button>
              <button className="flex items-center gap-1 px-2.5 py-1.5 text-sm bg-transparent border-none cursor-pointer transition-all duration-200">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="1"></circle>
                  <circle cx="19" cy="12" r="1"></circle>
                  <circle cx="5" cy="12" r="1"></circle>
                </svg>
                <span className="md:inline hidden">More</span>
              </button>
            </div>
          </div>
        </div>

        {/* Loading state */}
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center p-10">
            <div className="flex flex-col items-center">
              <svg
                className="animate-spin h-12 w-12 text-blue-500"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <p className="mt-4 text-gray-600 font-medium">Loading site details...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex-1 flex items-center justify-center p-10">
            <div className="text-center p-8 max-w-md">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-red-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <h3 className="text-lg font-medium text-red-800 mb-2">Error Loading Data</h3>
              <p className="text-gray-600 mb-4">{error}</p>
              <div className="flex justify-center gap-3">
                <button 
                  onClick={() => {
                    // Reset error and retry fetching data
                    setError(null);
                    setIsLoading(true);
                    
                    // Call fetchSiteDetails again
                    const kitsaId = facilityData?.kitsa_id || facilityData?.id || facilityId;
                    if (kitsaId) {
                      fetchSiteDetails(kitsaId);
                    }
                  }} 
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Retry
                </button>
                <button onClick={onClose} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
                  Close
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Main content area - use siteData */
          <div
            className="overflow-y-auto flex-1 scroll-smooth"
            ref={contentContainerRef}
          >
            {/* Site Details Section */}
            <div className="p-5" id="site-details">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200">
                Site Details
              </h2>

              <div className="p-2">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Left Column - Organization Info */}
                  <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-100">
                    <div className="border-l-4 border-blue-600 pl-4 mb-6">
                      <h2 className="text-xl font-semibold text-gray-800 mb-2">
                        {siteData?.info.name || facilityData?.locations?.[0]?.name || facilityName || facilityData?.kitsa_id || "Unknown Site"}
                      </h2>
                      <p className="text-gray-600 mb-1">
                        {siteData?.info.address.street || facilityData?.locations?.[0]?.address || ""}
                      </p>
                      <p className="text-gray-600 mb-1">
                        {[
                          siteData?.info.address.city || facilityData?.locations?.[0]?.city,
                          siteData?.info.address.state || facilityData?.locations?.[0]?.state,
                          siteData?.info.address.zip || facilityData?.locations?.[0]?.zip,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                      <p className="text-gray-600 mb-4">
                        {siteData?.info.address.country || facilityData?.locations?.[0]?.country || ""}
                      </p>
                      <p className="text-gray-700 font-medium">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4 inline mr-2"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                          />
                        </svg>
                        {siteData?.info.phone || facilityData?.phone || "N/A"}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3 mt-6">
                      {siteData?.info.websiteLink && (
                        <a
                          href={siteData.info.websiteLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-button inline-flex items-center px-4 h-9 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition duration-300"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4 mr-2"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9-3-9m-9 9a9 9 0 019-9"
                            />
                          </svg>
                          Website
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Right Column - Contact Person */}
                  <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-100">
                    <div className="border-l-4 border-green-500 pl-4 mb-4">
                      <h2 className="text-xl font-semibold text-gray-800 mb-2">
                        Primary Contact
                      </h2>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                      <div className="flex items-center mb-4">
                        <div className="bg-green-100 p-1.5 rounded-full mr-4">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4 text-green-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                            />
                          </svg>
                        </div>
                        <h3 className="text-lg font-medium text-gray-800">
                          {siteData?.info.primaryContact.name || 
                           (facilityData?.contacts && facilityData.contacts[0]?.name) || 
                           "N/A"}
                        </h3>
                      </div>

                      <div className="pl-2">
                        <p className="flex items-center text-gray-700 mb-3">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 mr-3 text-green-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                            />
                          </svg>
                          {siteData?.info.primaryContact.email !== "N/A" || facilityData?.email ? (
                            <a
                              href={`mailto:${siteData?.info.primaryContact.email || facilityData?.email}`}
                              className="text-blue-600 hover:underline"
                            >
                              {siteData?.info.primaryContact.email || facilityData?.email}
                            </a>
                          ) : (
                            "N/A"
                          )}
                        </p>
                        <p className="flex items-center text-gray-700">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 mr-3 text-green-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                          />
                        </svg>
                          {siteData?.info.primaryContact.phone || facilityData?.phone || "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Therapeutic Areas */}
                <div className="mt-8 p-5 bg-white rounded-lg shadow-sm border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    Therapeutic Areas
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {facilityData?.therapeutic_areas && facilityData.therapeutic_areas.length > 0 ? (
                      <ChipItems items={facilityData.therapeutic_areas} />
                    ) : facilityData?.clinical_trials?.[0]?.conditions ? (
                      <ChipItems items={facilityData.clinical_trials[0].conditions} />
                    ) : (
                      <p className="text-gray-500 italic">No therapeutic areas available</p>
                    )}
                  </div>
                </div>

                {/* Sponsors */}
                <div className="mt-6 p-5 bg-white rounded-lg shadow-sm border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    Sponsors
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {facilityData?.clinical_trials?.[0]?.sponsors ? (
                      <ChipItems items={facilityData.clinical_trials[0].sponsors} />
                    ) : (
                      <p className="text-gray-500 italic">No sponsors available</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Capabilities Section - Temporarily commented out */}
            {/* <div className="p-5" id="capabilities">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6 pb-2 border-b border-gray-200">
                Site Capabilities
              </h2>
              <div className="p-8 bg-gray-50 rounded-md text-gray-500 text-center">
                Capabilities data is not available yet
              </div>
            </div> */}

            {/* Trials Section */}
            <div className="p-5 mb-8" id="trials">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6 pb-2 border-b border-gray-200">
                Trials
              </h2>

              {facilityData?.clinical_trials && facilityData.clinical_trials.length > 0 ? (
                <div>
                  <div className="px-2.5 mb-8">
                    <h3 className="font-medium mb-4">Clinical Trials</h3>
                    <Table
                      columns={[
                        {
                          accessorKey: "nct_id",
                          header: "NCT ID",
                          cell: ({ row }) => (
                            <a
                              href={`https://clinicaltrials.gov/study/${row.original.nct_id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline"
                            >
                              {row.original.nct_id}
                            </a>
                          ),
                          size: 150,
                        },
                        {
                          accessorKey: "brief_title",
                          header: "Study Title",
                          size: 300,
                        },
                        {
                          accessorKey: "overall_status",
                          header: "Status",
                          size: 150,
                          cell: ({ row }) => (
                            <span className={`inline-block px-2 py-1 rounded-full text-xs 
                              ${row.original.overall_status === "RECRUITING" ? "bg-green-100 text-green-800" : 
                                row.original.overall_status === "COMPLETED" ? "bg-blue-100 text-blue-800" :
                                "bg-gray-100 text-gray-800"}`}>
                              {row.original.overall_status?.toLowerCase().replace(/_/g, ' ')}
                            </span>
                          ),
                        },
                        {
                          accessorKey: "phase",
                          header: "Phase",
                          size: 120,
                        },
                        {
                          accessorKey: "conditions",
                          header: "Conditions",
                          size: 200,
                          cell: ({ row }) => (
                            <span>{row.original.conditions?.join(", ")}</span>
                          ),
                        },
                      ]}
                      data={facilityData.clinical_trials}
                      totalColumns={facilityData.clinical_trials.length}
                    />
                  </div>

                  <div className="flex flex-col gap-4 px-2.5">
                    {facilityData.clinical_trials.map((trial: any, index: number) => (
                      <div
                        key={index}
                        className="p-5 rounded-lg border border-gray-200 bg-white relative"
                      >
                        <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-medium
                          ${trial.overall_status === "RECRUITING" ? "bg-green-100 text-green-800" : 
                            trial.overall_status === "COMPLETED" ? "bg-blue-100 text-blue-800" :
                            "bg-gray-100 text-gray-800"}`}>
                          {trial.overall_status?.toLowerCase().replace(/_/g, ' ')}
                        </div>
                        <h3 className="text-lg text-gray-800 mb-2 pr-24">
                          <a 
                            href={`https://clinicaltrials.gov/study/${trial.nct_id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            {trial.nct_id}
                          </a>
                        </h3>
                        <p className="text-gray-600 mb-1">{trial.brief_title}</p>
                        {trial.conditions && trial.conditions.length > 0 && (
                          <div className="mb-1">
                            <ChipItems items={trial.conditions} />
                          </div>
                        )}
                        <div className="flex gap-4 text-sm text-gray-500 mb-4">
                          {trial.phase && <span>{trial.phase}</span>}
                          {trial.start_date && trial.completion_date && (
                            <span>{formatDate(trial.start_date)} to {formatDate(trial.completion_date)}</span>
                          )}
                        </div>
                        {trial.official_title && (
                          <div className="text-gray-600 leading-relaxed">
                            {trial.official_title}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-8 bg-gray-50 rounded-md text-gray-500 text-center">
                  No trials data available
                </div>
              )}
            </div>

            {/* Area Info Section - Temporarily commented out */}
            {/* <div className="p-5 mb-8" id="area-info">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6 pb-2 border-b border-gray-200">
                Area Info
              </h2>
              <div className="p-8 bg-gray-50 rounded-md text-gray-500 text-center">
                Area demographics data is not available yet
              </div>
            </div> */}
          </div>
        )}
      </div>
    </div>
  );
};

export default SiteCardDetailModal;