"use client";

import React, { useEffect, useRef } from "react";
import HeaderLink from "@/components/Layout/Header/Navigation/HeaderLink";
import ChipItems from "@/components/SharedComponent/ChipItems";
import Table from "@/components/SharedComponent/Table";
import { HeaderItem } from "@/types/menu";
import { ColumnDef } from "@tanstack/react-table";
import Slider from "react-slick";
import type { Settings } from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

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

const activeClinicalTrialData = mockData.trials.active;

interface PastClinicalTrial {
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
}

const pastClinicalTrial = mockData.trials.past;

const SiteCardDetailModal: React.FC<SiteCardDetailModalProps> = ({
  isOpen,
  onClose,
  facilityId,
  facilityName,
  facilityData = {},
}) => {
  // Create refs for each section
  const contentContainerRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<Slider | null>(null);

  // Slider settings
  const sliderSettings: Settings = {
    dots: false,
    infinite: true,
    slidesToShow: 3,
    slidesToScroll: 1,
    arrows: false,
    autoplay: true,
    speed: 500,
    cssEase: "linear",
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 2,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 1,
        },
      },
    ],
  };

  // Sample sites data
  const siteImages = [
    {
      id: 1,
      imgSrc: "/images/FeaturedSites/sites-1.png",
    },
    {
      id: 2,
      imgSrc: "/images/FeaturedSites/sites-2.png",
    },
    {
      id: 3,
      imgSrc: "/images/FeaturedSites/sites-3.png",
    },
    {
      id: 4,
      imgSrc: "/images/FeaturedSites/sites-4.png",
    },
  ];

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
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
                <span className="md:inline hidden">Save</span>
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

        {/* Main content area - all content is shown but in different sections */}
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
                      {mockData.facility.name}
                    </h2>
                    <p className="text-gray-600 mb-1">
                      {mockData.facility.address.street}
                    </p>
                    <p className="text-gray-600 mb-1">
                      {[
                        mockData.facility.address.city,
                        mockData.facility.address.zip,
                        mockData.facility.address.state,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    <p className="text-gray-600 mb-4">
                      {mockData.facility.address.country}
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
                      {mockData.facility.phone}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 mt-6">
                    <a
                      href="#"
                      className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition duration-300"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 mr-2"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                        />
                      </svg>
                      Google Map
                    </a>
                    <a
                      href="#"
                      className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition duration-300"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 mr-2"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                        />
                      </svg>
                      Website
                    </a>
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
                      <div className="bg-green-100 p-1 rounded-full mr-4">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-6 w-6 text-green-600"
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
                        {mockData.facility.primaryContact.name}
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
                        <a
                          href={`mailto:${mockData.facility.primaryContact.email}`}
                          className="text-blue-600 hover:underline"
                        >
                          {mockData.facility.primaryContact.email}
                        </a>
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
                        {mockData.facility.primaryContact.phone}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Image Slider */}
            <div className="mb-8">
              <Slider ref={sliderRef} {...sliderSettings}>
                {siteImages.map((img) => (
                  <div key={img.id} className="p-2.5">
                    <div className="rounded-lg overflow-hidden border border-gray-200 bg-white cursor-grab transition duration-300 ease-in-out h-40 md:h-48 lg:h-56">
                      <img
                        src={img.imgSrc}
                        alt={`${img.imgSrc}-${img.id}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                ))}
              </Slider>
            </div>

            <div className="px-2.5 mb-8">
              <h3 className="font-medium mb-4">Sponsors Collaborated With</h3>
              {mockData.facility.sponsors &&
              mockData.facility.sponsors.length > 0 ? (
                <ChipItems items={mockData.facility.sponsors} />
              ) : (
                <p className="text-body-sm text-secondary-900">"No Sponsors"</p>
              )}
            </div>

            <div className="px-2.5">
              <h3 className="font-medium mb-4">Therapeutic Areas</h3>
              {mockData.facility.therapeuticAreas &&
              mockData.facility.therapeuticAreas.length > 0 ? (
                <ChipItems items={mockData.facility.therapeuticAreas} />
              ) : (
                <p className="text-body-sm text-secondary-900">
                  "No Therapeutic Areas"
                </p>
              )}
            </div>
          </div>

          {/* Capabilities Section */}
          <div className="p-5" id="capabilities">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 pb-2 border-b border-gray-200">
              Site Capabilities
            </h2>

            <div className="px-2.5">
              <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
                {/* Top Section - Equipment and Research Team */}
                <div className="md:flex">
                  {/* Equipment Card */}
                  <div className="md:w-1/2 border-b md:border-b-0 md:border-r border-gray-200">
                    <div className="bg-blue-500 py-3 px-5">
                      <h2 className="text-xl font-bold text-white">
                        Equipment
                      </h2>
                    </div>
                    <div className="p-5">
                      <ul className="space-y-2">
                        {mockData.siteCapabilities.equipment.map(
                          (item, index) => (
                            <li key={index} className="flex items-start">
                              <div className="min-w-6 h-6 flex items-center justify-center">
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              </div>
                              <span className="ml-2 text-gray-700">{item}</span>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  </div>

                  {/* Research Team Card */}
                  <div className="md:w-1/2">
                    <div className="bg-green-500 py-3 px-5">
                      <h2 className="text-xl font-bold text-white">
                        Research Team
                      </h2>
                    </div>
                    <div className="p-5">
                      <ul className="space-y-2">
                        {mockData.siteCapabilities.researchTeam.map(
                          (item, index) => (
                            <li key={index} className="flex items-start">
                              <div className="min-w-6 h-6 flex items-center justify-center">
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              </div>
                              <span className="ml-2 text-gray-700">
                                <span className="font-medium text-gray-900">
                                  2
                                </span>{" "}
                                {item}
                              </span>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Bottom Section - Team Members */}
                <div className="border-t border-gray-200">
                  <div className="bg-purple-500 py-3 px-5">
                    <h2 className="text-xl font-bold text-white">
                      Team Members
                    </h2>
                  </div>
                  <div className="p-5">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {mockData.siteCapabilities.investigators.map(
                        (investigator, index) => (
                          <div
                            key={index}
                            className="bg-purple-50 p-3 rounded-lg"
                          >
                            <h3 className="font-medium text-purple-800">
                              {investigator.name}
                            </h3>
                            <p className="text-sm text-gray-600 mb-1">
                              {investigator.role}
                            </p>
                            <p className="text-sm text-gray-600 mb-1">
                              ({investigator.specialty})
                            </p>
                            <a
                              href={`mailto:${investigator.email}`}
                              className="text-sm text-blue-600 hover:underline"
                            >
                              {investigator.email}
                            </a>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Trials Section */}
          <div className="p-5 mb-8" id="trials">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 pb-2 border-b border-gray-200">
              Trials
            </h2>

            <div className="px-2.5 mb-8">
              <h3 className="font-medium mb-4">Active Clinical Trials</h3>
              <Table
                columns={trialColumns}
                data={activeClinicalTrialData}
                totalColumns={activeClinicalTrialData.length}
              />
            </div>

            <div className="px-2.5 mb-8">
              <h3 className="font-medium mb-4">Past Trials</h3>
              <Table
                columns={trialColumns}
                data={pastClinicalTrial}
                totalColumns={pastClinicalTrial.length}
              />
            </div>

            <div className="flex flex-col gap-4 px-2.5">
              {mockData.trials.past.map((trial, index) => (
                <div
                  key={index}
                  className="p-5 rounded-lg border border-gray-200 bg-white relative"
                >
                  <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Actively Recruiting
                  </div>
                  <h3 className="text-lg text-gray-800 mb-2 pr-24">
                    {trial.nctId}
                  </h3>
                  <p className="text-gray-600 mb-1">{trial.details.title}</p>
                  <p className="mb-1">
                    <ChipItems items={[trial.condition]} />
                  </p>
                  <div className="flex gap-4 text-sm text-gray-500 mb-4">
                    <span>{trial.investigatorName}</span>
                    <span>Principal Investigator</span>
                    <span>{trial.details.duration}</span>
                  </div>
                  <div className="text-gray-600 leading-relaxed">
                    {trial.details.description}
                  </div>
                </div>
              ))}

              {/* <div className="p-5 rounded-lg border border-gray-200 bg-white relative">
                <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  Active, Not Recruiting
                </div>
                <h3 className="text-lg text-gray-800 mb-2 pr-24">
                  Alzheimer's Disease Prevention Research
                </h3>
                <p className="text-gray-600 mb-4">
                  Long-term study of cognitive decline prevention methods
                </p>
                <div className="flex gap-4 text-sm text-gray-500">
                  <span>Phase III</span>
                  <span>NCT04123456</span>
                  <span>Start: Sep 2022</span>
                </div>
              </div> */}
            </div>
          </div>

          {/* Area Info Section */}
          <div className="p-5 mb-8" id="area-info">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 pb-2 border-b border-gray-200">
              Area Info
            </h2>

            <div className="px-2.5 mb-10">
              <div className="flex items-center mb-4">
                <div className="w-1 h-4 bg-blue-600 mr-4"></div>
                <h2 className="text-xl font-medium text-gray-800">
                  Areas of Interest
                </h2>
              </div>
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[0, 1, 2].map((colIndex) => (
                    <div key={colIndex}>
                      <ul className="space-y-3">
                        {mockData.siteCapabilities.areasOfInterest
                          .filter((_, index) => index % 3 === colIndex)
                          .map((area, index) => (
                            <li key={index} className="flex items-center">
                              <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                              <span className="text-gray-700">{area}</span>
                            </li>
                          ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Assessment and Procedures Section */}
            <div className="px-2.5 mb-10">
              <div className="flex items-center mb-4">
                <div className="w-1 h-4 bg-green-600 mr-4"></div>
                <h2 className="text-xl font-medium text-gray-800">
                  Assessment and Procedures
                </h2>
              </div>
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[0, 1, 2].map((colIndex) => (
                    <div key={colIndex}>
                      <ul className="space-y-3">
                        {mockData.siteCapabilities.assessmentAndProcedures
                          .filter((_, index) => index % 3 === colIndex)
                          .map((procedure, index) => (
                            <li key={index} className="flex items-center">
                              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                              <span className="text-gray-700">{procedure}</span>
                            </li>
                          ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Languages Section */}
            <div className="px-2.5 mb-10">
              <div className="flex items-center mb-4">
                <div className="w-1 h-4 bg-purple-600 mr-4"></div>
                <h2 className="text-xl font-medium text-gray-800">
                  Languages Team Speaks
                </h2>
              </div>
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="flex flex-wrap gap-4">
                  {mockData.siteCapabilities.languages.map(
                    (language, index) => (
                      <div
                        key={index}
                        className="bg-white px-6 py-3 rounded-full shadow-sm border border-gray-200 flex items-center"
                      >
                        <span className="text-purple-700 font-medium">
                          {language}
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Local Lab Section */}
            <div className="px-2.5 mb-10">
              <div className="flex items-center mb-4">
                <div className="w-1 h-4 bg-orange-600 mr-4"></div>
                <h2 className="text-xl font-medium text-gray-800">
                  Local Lab Attached
                </h2>
              </div>
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="inline-flex items-center bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200">
                  {mockData.siteCapabilities.localLabAttached ? (
                    <>
                      <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                      <span className="text-gray-800 font-medium">Yes</span>
                    </>
                  ) : (
                    <>
                      <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                      <span className="text-gray-800 font-medium">No</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="px-2.5">
              <div className="flex items-center mb-4">
                <div className="w-1 h-4 bg-yellow-600 mr-4"></div>
                <h2 className="text-xl font-medium text-gray-800">
                  Diversity in the Area
                </h2>
              </div>
              <Table
                columns={diversityColumns}
                data={diversityData}
                totalColumns={diversityData.length}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SiteCardDetailModal;
