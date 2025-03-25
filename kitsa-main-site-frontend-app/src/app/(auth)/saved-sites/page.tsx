"use client";

import { useState } from "react";
import AuthenticatedLayout from "@/components/Layout/AuthenticatedLayout";
import Image from "next/image";
import Link from "next/link";

export default function SavedSitesPage() {
  // State to track which cards are expanded
  const [expandedCards, setExpandedCards] = useState([0]);
  // State to track which dropdown menu is open
  const [openMenu, setOpenMenu] = useState<number | null>(null);

  // Sample data for saved sites
  const savedSites = [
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
  const toggleMenu = (index: number) => {
    if (openMenu === index) {
      setOpenMenu(null);
    } else {
      setOpenMenu(index);
    }
  };

  return (
    <AuthenticatedLayout>
      <div className="container mx-auto mt-14 py-8 px-6 bg-gray-50">
        <h1 className="text-h4 text-dark-gray font-semibold mb-8">
          Saved Sites
        </h1>

        <div className="space-y-4">
          {savedSites.map((site, index) => (
            <div
              key={site.id}
              className="bg-white rounded-lg shadow-sm relative"
            >
              <div className="p-4 flex items-start">
                {/* Left side - Image */}
                <div className="w-20 h-20 mr-4 rounded-md overflow-hidden flex-shrink-0">
                  <Image
                    src={site.image}
                    alt={site.name}
                    width={80}
                    height={80}
                    className="object-cover w-full h-full"
                  />
                </div>

                {/* Middle - Main content - Vertically centered */}
                <div className="flex-grow pr-4 flex flex-col justify-center pt-2">
                  {/* Title row */}
                  <div className="mb-1">
                    <h2 className="text-lg font-medium text-gray-900">
                      {site.name}
                    </h2>
                  </div>

                  {/* Location */}
                  <div className="flex items-center text-gray-600 text-sm">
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
                    {site.location} ({site.distance})
                  </div>
                </div>

                {/* Trial info - positioned in middle-right - moved slightly left */}
                <div className="flex flex-col items-start space-y-2 mr-8 pt-2">
                  <div className="flex items-center text-blue-500">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 mr-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <span className="text-sm">
                      {site.activeTrials} Active Trials
                    </span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 mr-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <span className="text-sm">
                      {site.pastTrials} Past Trials
                    </span>
                  </div>
                </div>

                {/* Right side - Actions - Added padding for menu icon */}
                <div className="flex flex-col items-end space-y-4 ml-2 pr-4">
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
                        onClick={() => toggleMenu(index)}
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

                      {/* Dropdown menu */}
                      {openMenu === index && (
                        <div
                          className="absolute right-0 w-56 bg-white rounded-md shadow-lg z-50 py-1"
                          style={{ top: "100%", marginTop: "0.5rem" }}
                        >
                          <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                            Claim this site
                          </button>
                          <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                            Add Site Information
                          </button>
                          <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                            Provide More Information
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Expand/Collapse button aligned with bottom of three-dot button */}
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

                {/* Actively Recruiting Ribbon */}
                {site.activelyRecruiting && (
                  <div className="absolute right-0 top-0">
                    <div className="bg-orange-500 text-white text-xs px-4 py-1 mr-0">
                      Actively Recruiting
                    </div>
                  </div>
                )}
              </div>

              {/* Expanded details - Modified to match requested format */}
              {expandedCards.includes(index) && (
                <div className="px-4 pb-4 pt-2 border-t border-gray-100">
                  <div className="space-y-4">
                    {/* Contacts Section with Icons and View Details Button */}
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-sm font-medium text-gray-800 mb-2">
                          Contacts:
                        </h3>
                        {site.email && (
                          <div className="flex items-center text-sm text-gray-600 mb-2">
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
                          <div className="flex items-center text-sm text-gray-600">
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
                          <p className="text-sm text-gray-600">
                            No contact information available
                          </p>
                        )}
                      </div>

                      {/* View Details Button - Aligned with Contacts */}
                      <Link href="#" className="block">
                        <button className="py-1 px-4 border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 text-sm font-medium transition-colors">
                          View Site Details
                        </button>
                      </Link>
                    </div>

                    {/* Conditions Section */}
                    <div>
                      <h3 className="text-sm font-medium text-gray-800 mb-2">
                        Conditions:
                      </h3>
                      <p className="text-sm text-gray-600">
                        {site.conditions && site.conditions.length > 0
                          ? site.conditions.join(", ")
                          : "No conditions specified"}
                      </p>
                    </div>

                    {/* Sponsors Section */}
                    <div>
                      <h3 className="text-sm font-medium text-gray-800 mb-2">
                        Sponsors Worked for:
                      </h3>
                      <p className="text-sm text-gray-600">
                        {site.sponsors && site.sponsors.length > 0
                          ? site.sponsors.join(", ")
                          : "No sponsors listed"}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
