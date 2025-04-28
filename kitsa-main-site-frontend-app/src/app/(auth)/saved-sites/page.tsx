"use client";

import { useState, useEffect, useRef } from "react";
import RequireAuth from "@/components/Contexts/RequireAuth";
import ChipItems from "@/components/SharedComponent/ChipItems";
import Image from "next/image";
import Link from "next/link";

interface SiteProps {
  id: number;
  name: string;
  location: string;
  distance: string;
  image: string;
  activeTrials: number;
  pastTrials: number;
  activelyRecruiting: boolean;
  conditions?: string[];
  sponsors?: string[];
  email?: string;
  phone?: string;
}

export default function SavedSitesPage() {
  // State to track which cards are expanded
  const [expandedCards, setExpandedCards] = useState<number[]>([]);
  // State to track which dropdown menu is open
  const [openMenu, setOpenMenu] = useState<number | null>(null);
  // Ref for dropdown menus
  const dropdownRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // Effect to handle click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      // Check if a dropdown is open
      if (openMenu !== null) {
        // Get the dropdown element for the open menu
        const dropdownElement = dropdownRefs.current[openMenu];

        // If dropdown exists and click is outside it, close the dropdown
        if (
          dropdownElement &&
          event.target instanceof Node &&
          !dropdownElement.contains(event.target)
        ) {
          setOpenMenu(null);
        }
      }
    }

    // Add event listener for clicks
    document.addEventListener("mousedown", handleClickOutside);

    // Clean up
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openMenu]);

  // Sample data for saved sites
  const savedSites: SiteProps[] = [
    {
      id: 1,
      name: "MD Anderson- North Colorado Medical Center",
      location: "Seattle, WA",
      distance: ">120 mi",
      image: "/images/mock-default.png",
      activeTrials: 8,
      pastTrials: 32,
      activelyRecruiting: true,
      conditions: [
        "HER2/Neu Negative",
        "HER2/Neu Negative",
        "HER2/Neu Negative",
        "HER2/Neu Negative",
        "HER2/Neu Negative",
        "HER2/Neu Negative",
        "HER2/Neu Negative",
        "HER2/Neu Negative",
        "HER2/Neu Negative",
        "HER2/Neu Negative",
        "HER2/Neu Negative",
        "HER2/Neu Negative",
        "HER2/Neu Negative",
        "HER2/Neu Negative",
        "HER2/Neu Negative",
        "HER2/Neu Negative",
      ],
      sponsors: [
        "Ohio State University Comprehensive Cancer Center",
        "Some Sponsors Name Here",
      ],
      email: "md.anderson@gmail.com",
      phone: "(555) 123 4567",
    },
    {
      id: 2,
      name: "MD Anderson- North Colorado Medical Center",
      location: "Seattle, WA",
      distance: ">120 mi",
      image: "/images/mock-default.png",
      activeTrials: 8,
      pastTrials: 32,
      activelyRecruiting: false,
    },
    {
      id: 3,
      name: "MD Anderson- North Colorado Medical Center",
      location: "Seattle, WA",
      distance: ">120 mi",
      image: "/images/mock-default.png",
      activeTrials: 8,
      pastTrials: 32,
      activelyRecruiting: false,
      sponsors: [
        "Ohio State University Comprehensive Cancer Center",
        "Some Sponsors Name Here",
        "Ohio State University Comprehensive Cancer Center",
        "Some Sponsors Name Here",
        "Ohio State University Comprehensive Cancer Center",
        "Some Sponsors Name Here",
        "Ohio State University Comprehensive Cancer Center",
        "Some Sponsors Name Here",
        "Ohio State University Comprehensive Cancer Center",
        "Some Sponsors Name Here",
        "Ohio State University Comprehensive Cancer Center",
        "Some Sponsors Name Here",
        "Ohio State University Comprehensive Cancer Center",
        "Some Sponsors Name Here",
        "Ohio State University Comprehensive Cancer Center",
        "Some Sponsors Name Here",
        "Ohio State University Comprehensive Cancer Center",
        "Some Sponsors Name Here",
        "Ohio State University Comprehensive Cancer Center",
        "Some Sponsors Name Here",
        "Ohio State University Comprehensive Cancer Center",
        "Some Sponsors Name Here",
      ],
    },
    {
      id: 4,
      name: "MD Anderson- North Colorado Medical Center",
      location: "Seattle, WA",
      distance: ">120 mi",
      image: "/images/mock-default.png",
      activeTrials: 8,
      pastTrials: 32,
      activelyRecruiting: true,
    },
  ];

  // Toggle card expansion
  const toggleExpand = (index: number) => {
    if (expandedCards.includes(index)) {
      setExpandedCards(expandedCards.filter((i) => i !== index));
    } else {
      setExpandedCards([...expandedCards, index]);
    }
  };

  // Toggle dropdown menu
  const toggleMenu = (index: number, e: React.MouseEvent) => {
    // Stop event propagation to prevent immediate closing
    e.stopPropagation();

    if (openMenu === index) {
      setOpenMenu(null);
    } else {
      setOpenMenu(index);
    }
  };

  // Fixed ref callback function
  const setDropdownRef = (index: number) => (el: HTMLDivElement | null) => {
    dropdownRefs.current[index] = el;
  };

  return (
    <RequireAuth>
      <div className="container mx-auto py-2 md:py-4 px-4 md:px-6">
        <h1 className="text-xl md:text-h4 text-secondary-900 font-semibold mb-4 md:mb-8">
          Saved Sites
        </h1>

        <div className="space-y-4">
          {savedSites.map((site, index) => (
            <div
              key={site.id}
              className="bg-white rounded-2xl shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.03),0_4px_10px_-2px_rgba(0,0,0,0.2)] transition-all duration-300 ease-in-out hover:shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.05),0_4px_12px_-2px_rgba(0,0,0,0.3)] hover:-translate-y-1 hover:z-10 relative"
            >
              {/* Card Content */}
              <div className="p-3 md:p-4 flex flex-col md:flex-row md:items-center">
                {/* Left side - Image - Vertically centered */}
                <div className="w-full md:w-24 h-20 mb-3 md:mb-0 md:mr-4 rounded-md overflow-hidden flex-shrink-0 flex items-center">
                  <div className="flex md:block w-full">
                    <Image
                      src={site.image}
                      alt={site.name}
                      width={100}
                      height={80}
                      className="object-cover w-24 h-20 md:w-full md:h-full"
                    />

                    {/* Mobile Actions - Displayed only on mobile */}
                    <div className="flex md:hidden ml-auto space-x-2 items-start">
                      {/* Heart/Favorite button */}
                      <button className="text-blue-500 p-1 mt-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-6 w-6"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={0.5}
                            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                          />
                        </svg>
                      </button>

                      {/* More options dropdown */}
                      <div className="relative mt-2">
                        <button
                          className="text-gray-500 p-1"
                          onClick={(e) => toggleMenu(index, e)}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                            />
                          </svg>
                        </button>
                      </div>
                      {/* Dropdown menu - UPDATED WITH BORDER */}
                      {openMenu === index && (
                        <div
                          ref={setDropdownRef(index)}
                          className="absolute right-0 w-56 bg-white rounded-lg shadow-lg z-50 border-[1px] border-gray-50 mt-9"
                        >
                          <button className="w-full text-left px-4 py-2 rounded-t-lg text-sm text-gray-700 hover:bg-gray-100">
                            Claim this site
                          </button>
                          <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                            Add Site Information
                          </button>
                          <button className="w-full text-left px-4 py-2 rounded-b-lg text-sm text-gray-700 hover:bg-gray-100">
                            Provide More Information
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Content wrapper for better mobile layout */}
                <div className="w-full flex flex-col md:flex-row">
                  {/* Middle - Main content */}
                  <div className="flex-grow pr-0 md:pr-4 flex flex-col justify-center mb-3 md:mb-0">
                    {/* Title row */}
                    <div className="mb-1">
                      <h2 className="text-base md:text-body-lg font-bold text-secondary-900 md:pr-0">
                        {site.name}
                      </h2>
                    </div>

                    {/* Location */}
                    <div className="flex items-center text-body-sm text-secondary-900">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 mr-1"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      {site.location}{" "}
                      <span style={{ color: "#9E9E9E" }}>
                        ({site.distance})
                      </span>
                    </div>
                  </div>

                  {/* Trial info - adjusted for mobile and desktop layout */}
                  <div className="flex flex-row md:flex-col md:items-start justify-between md:justify-center md:space-y-2 md:mr-32 lg:mr-48 mb-3 md:mb-0">
                    <div className="flex items-center text-brand">
                      {/* Multiuser icon for Active Trials */}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 mr-1"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                        />
                      </svg>
                      <span className="text-body-sm font-semibold">
                        {site.activeTrials} Active Trials
                      </span>
                    </div>
                    <div className="flex items-center text-secondary-900">
                      {/* Circle check icon for Past Trials */}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 mr-1"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <span className="text-body-sm font-medium">
                        {site.pastTrials} Past Trials
                      </span>
                    </div>
                  </div>

                  {/* Right side - Actions - Desktop only */}
                  <div className="hidden md:flex md:flex-col items-end space-y-4 ml-2">
                    {/* Top row with heart button and dropdown menu */}
                    <div className="flex items-start space-x-2">
                      {/* Heart/Favorite button */}
                      <button className="text-blue-500 p-1">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-6 w-6"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={0.5}
                            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                          />
                        </svg>
                      </button>

                      {/* More options dropdown */}
                      <div className="relative">
                        <button
                          className="text-gray-500 p-1"
                          onClick={(e) => toggleMenu(index, e)}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                            />
                          </svg>
                        </button>

                        {/* Dropdown menu - UPDATED WITH BORDER */}
                        {openMenu === index && (
                          <div
                            ref={setDropdownRef(index)}
                            className="absolute right-0 w-52 bg-white rounded-lg shadow-lg z-50 border-[1px] border-gray-50"
                            style={{ top: "100%" }}
                          >
                            <button className="w-full text-left px-4 py-2 rounded-t-lg text-sm font-medium text-secondary-900 hover:bg-gray-100">
                              Claim this site
                            </button>
                            <button className="w-full text-left px-4 py-2 text-sm font-medium text-secondary-900 hover:bg-gray-100">
                              Add Site Information
                            </button>
                            <button className="w-full text-left px-4 py-2 rounded-b-lg text-sm font-medium text-secondary-900 hover:bg-gray-100">
                              Provide More Information
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Expand/Collapse button - Desktop */}
                    <button
                      className="text-gray-500 p-1"
                      onClick={() => toggleExpand(index)}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-6 w-6 transform ${
                          expandedCards.includes(index) ? "rotate-180" : ""
                        }`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              {/* Mobile Expand button - outside of main flex container */}
              <div className="flex md:hidden justify-center border-t border-gray-100 py-2">
                <button
                  className="text-gray-500 flex items-center justify-center w-full"
                  onClick={() => toggleExpand(index)}
                >
                  <span className="mr-1 text-sm">
                    {expandedCards.includes(index)
                      ? "Hide Details"
                      : "Show Details"}
                  </span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-5 w-5 transform ${
                      expandedCards.includes(index) ? "rotate-180" : ""
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>
              </div>

              {/* Actively Recruiting Ribbon - Adjusted for mobile */}
              {site.activelyRecruiting && (
                <div className="absolute right-0 md:right-20 lg:right-28 top-0 z-20">
                  <div
                    className="bg-orange-600 text-white text-label-xs text-bold px-3 py-2 mr-0 rounded-bl-lg rounded-br-lg h-[23px] flex items-center"
                    style={{ padding: "8px 12px" }}
                  >
                    Actively Recruiting
                  </div>
                </div>
              )}

              {/* Expanded details - Modified to be responsive */}
              {expandedCards.includes(index) && (
                <div className="px-3 md:px-4 pb-4 pt-2 border-t border-gray-100">
                  <div className="space-y-4">
                    {/* Contacts Section with Icons and View Details Button */}
                    <div className="flex flex-col md:flex-row md:justify-between md:items-start">
                      <div className="mb-4 md:mb-0">
                        <h3 className="text-body-sm font-bold text-secondary-900 mb-2">
                          Contacts:
                        </h3>
                        {site.email && (
                          <div className="flex items-center text-body-sm font-medium text-secondary-900 mb-2">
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
                                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                              />
                            </svg>
                            {site.email}
                          </div>
                        )}
                        {site.phone && (
                          <div className="flex items-center text-body-sm font-medium text-secondary-900">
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
                                d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                              />
                            </svg>
                            {site.phone}
                          </div>
                        )}
                        {!site.email && !site.phone && (
                          <p className="text-body-sm text-secondary-900">
                            No contact information available
                          </p>
                        )}
                      </div>

                      {/* View Details Button - Adjusted for mobile */}
                      <Link href="#" className="block w-full md:w-auto">
                        <button className="w-full md:w-auto py-2 md:py-1 px-4 border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 text-sm font-medium transition-colors">
                          View Site Details
                        </button>
                      </Link>
                    </div>

                    {/* Conditions Section */}
                    <div>
                      <h3 className="text-body-sm font-bold text-secondary-900 mb-2">
                        Conditions:
                      </h3>
                      {site.conditions && site.conditions.length > 0 ? (
                        <ChipItems items={site.conditions} />
                      ) : (
                        <p className="text-body-sm text-secondary-900">
                          No conditions specified
                        </p>
                      )}
                    </div>

                    {/* Sponsors Section */}
                    <div>
                      <h3 className="text-body-sm font-bold text-secondary-900 mb-2">
                        Sponsors Worked for:
                      </h3>

                      {site.sponsors && site.sponsors.length > 0 ? (
                        <ChipItems items={site.sponsors} chipColor="warning" />
                      ) : (
                        <p className="text-body-sm font-medium text-secondary-900 break-words">
                          No sponsors listed
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </RequireAuth>
  );
}
