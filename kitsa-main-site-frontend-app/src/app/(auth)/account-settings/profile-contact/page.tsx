"use client";

import RequireAuth from "@/components/Contexts/RequireAuth";
import CustomButton from "@/components/SharedComponent/CustomButton";
import CustomInput from "@/components/SharedComponent/CustomInput";
import Link from "next/link";
import { useState } from "react";

export default function AccountProfileContactPage() {
  // Sample data matching the design
  const [personalInfo, setPersonalInfo] = useState({
    fullName: "Ajay Khatri",
    email: "amajaying@gmail.com",
    dateOfBirth: "",
    company: "BioPharm Research",
  });

  const [contactInfo, setContactInfo] = useState({
    phoneNumber: "(555) 123-4567",
    address: "123 Main Street",
    city: "",
    state: "Oregon",
    zipCode: "97201",
  });

  const [sponsorDetails, setSponsorDetails] = useState({
    therapeuticFocusArea: "Oncology, Immunology, Rare Diseases",
    sitePreferences:
      "Academic medical centers with experience in oncology trials and minimum patient enrollment of 15 patients per month.",
  });

  // Handle form submission
  const handleSaveChanges = (e: any) => {
    e.preventDefault();
    // Logic to save all information changes
    console.log("Saving all changes");
  };

  return (
    <RequireAuth>
      <div className="bg-white min-h-screen mt-14">
        {/* Breadcrumb */}
        <div className="mx-auto max-w-screen-lg px-4 pt-4">
          <nav className="flex py-3 text-sm">
            <Link
              href="/account-settings"
              className="text-label font-medium text-secondary-800 hover:text-brand"
            >
              Account Settings
            </Link>
            <span className="mx-2">{">"}</span>
            <span className="text-label font-medium text-secondary-800">
              Profile Contact
            </span>
          </nav>
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-h4 font-semibold text-seondary-900">
              Profile & Contact
            </h4>
            <CustomButton
              name="Save Changes"
              onClick={handleSaveChanges}
              color="white"
            />
          </div>
        </div>

        <div className="container mx-auto max-w-screen-lg px-4 pb-10">
          {/* Personal Information Section */}
          <div className="mb-8">
            <h2 className="text-body-lg font-medium text-secondary-900 mb-4">
              Personal Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <CustomInput
                label="Full Name"
                id="fullName"
                placeholder="Enter your full name"
                value={personalInfo.fullName}
                onChange={(value) =>
                  setPersonalInfo({
                    ...personalInfo,
                    fullName: value,
                  })
                }
                required
              />

              <div className="relative">
                <CustomInput
                  label="Date of Birth (optional)"
                  id="dateOfBirth"
                  placeholder="MM/DD/YYYY"
                  value={personalInfo.dateOfBirth}
                  onChange={(value) =>
                    setPersonalInfo({
                      ...personalInfo,
                      dateOfBirth: value,
                    })
                  }
                />
                <span className="absolute right-3 top-5 text-gray-400 pointer-events-none">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </span>
              </div>

              <CustomInput
                label="Email"
                id="email"
                type="email"
                placeholder="Enter your email"
                value={personalInfo.email}
                onChange={(value) =>
                  setPersonalInfo({
                    ...personalInfo,
                    email: value,
                  })
                }
                required
              />

              <CustomInput
                label="Company or Organization"
                id="company"
                placeholder="Enter your company name"
                value={personalInfo.company}
                onChange={(value) =>
                  setPersonalInfo({
                    ...personalInfo,
                    company: value,
                  })
                }
              />
            </div>
          </div>

          {/* Contact Information Section */}
          <div className="mb-8">
            <h2 className="text-body-lg font-medium text-secondary-900 mb-4">
              Contact Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <CustomInput
                label="Phone Number"
                id="phoneNumber"
                placeholder="Enter your phone number"
                value={contactInfo.phoneNumber}
                onChange={(value) =>
                  setContactInfo({
                    ...contactInfo,
                    phoneNumber: value,
                  })
                }
              />

              <CustomInput
                label="Address"
                id="address"
                placeholder="Enter your address"
                value={contactInfo.address}
                onChange={(value) =>
                  setContactInfo({
                    ...contactInfo,
                    address: value,
                  })
                }
              />

              <CustomInput
                label="State"
                id="state"
                placeholder="Enter your state"
                value={contactInfo.state}
                onChange={(value) =>
                  setContactInfo({
                    ...contactInfo,
                    state: value,
                  })
                }
              />

              <div className="grid grid-cols-2 gap-4">
                <CustomInput
                  label="City"
                  id="city"
                  placeholder="Enter your city"
                  value={contactInfo.city}
                  onChange={(value) =>
                    setContactInfo({ ...contactInfo, city: value })
                  }
                />
                <CustomInput
                  label="ZIP Code"
                  id="zipCode"
                  placeholder="Enter ZIP code"
                  value={contactInfo.zipCode}
                  onChange={(value) =>
                    setContactInfo({
                      ...contactInfo,
                      zipCode: value,
                    })
                  }
                />
              </div>
            </div>
          </div>

          {/* Sponsor Details Section */}
          <div>
            <h2 className="text-body-lg font-medium text-secondary-900 mb-4">
              Sponsor Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Therapeutic Focus Area
                </label>
                <textarea
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:border-secondary-900 resize-none"
                  rows={4}
                  value={sponsorDetails.therapeuticFocusArea}
                  onChange={(e) =>
                    setSponsorDetails({
                      ...sponsorDetails,
                      therapeuticFocusArea: e.target.value,
                    })
                  }
                ></textarea>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Site Preferences
                </label>
                <textarea
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:border-secondary-900 resize-none"
                  rows={4}
                  value={sponsorDetails.sitePreferences}
                  onChange={(e) =>
                    setSponsorDetails({
                      ...sponsorDetails,
                      sitePreferences: e.target.value,
                    })
                  }
                ></textarea>
              </div>
            </div>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}
