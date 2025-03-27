"use client";

import RequireAuth from "@/components/Contexts/RequireAuth";
import Link from "next/link";
import { useState } from "react";

export default function AccountProfileContactPage() {
  // Sample data matching the screenshot
  const [personalInfo, setPersonalInfo] = useState({
    fullName: "Ajay Khatri",
    email: "amkayjing@gmail.com",
    dateOfBirth: "15/01/2003",
    accountType: "siteStaff", // or "sponsorCRO"
    facility: "Providence Willamette Falls Medical Center",
  });

  const [contactInfo, setContactInfo] = useState({
    phoneNumber: "(555) 123-4567",
    address: "123 Main Street",
    city: "Portland",
    state: "Oregon",
    zipCode: "97201",
  });

  const [siteInfo, setSiteInfo] = useState({
    specialties: "Oncology, Neurology, Cardiology",
    monthlyRecruitmentCapacity: "25",
  });

  // Handle form submission (placeholder functions)
  const handleSaveChanges = (e: any) => {
    e.preventDefault();
    // Logic to save personal information changes
    console.log("Saving personal info changes");
  };

  const handleSaveContactInfo = (e: any) => {
    e.preventDefault();
    // Logic to save contact information changes
    console.log("Saving contact info changes");
  };

  const handleUpdateSiteInfo = (e: any) => {
    e.preventDefault();
    // Logic to update site information
    console.log("Updating site info");
  };

  return (
    <RequireAuth>
      <div className="bg-gray-50 min-h-screen mt-14">
        {/* Breadcrumb */}
        <div className="mx-auto lg:max-w-screen-xl md:max-w-screen-md px-6 pt-6">
          <nav className="flex py-3 text-sm">
            <Link
              href="/account-settings"
              className="text-primary text-primary-button hover:underline"
            >
              Account Settings
            </Link>
            <span className="mx-2">{">"}</span>
            <span className="text-body-sm font-medium text-light-gray">Profile Contact</span>
          </nav>
          <h1 className="text-h4 text-dark-gray font-semibold mb-6">
            Profile & Contact
          </h1>
        </div>

        <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-6 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Personal Information Card */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-6">
                Personal Information
              </h2>
              <form onSubmit={handleSaveChanges}>
                <div className="mb-4">
                  <label className="block text-sm text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    className="w-full p-2 border border-gray-300 rounded"
                    value={personalInfo.fullName}
                    onChange={(e) =>
                      setPersonalInfo({
                        ...personalInfo,
                        fullName: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    className="w-full p-2 border border-gray-300 rounded"
                    value={personalInfo.email}
                    onChange={(e) =>
                      setPersonalInfo({
                        ...personalInfo,
                        email: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm text-gray-700 mb-1">
                    Date of Birth
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      className="w-full p-2 border border-gray-300 rounded"
                      value={personalInfo.dateOfBirth}
                      onChange={(e) =>
                        setPersonalInfo({
                          ...personalInfo,
                          dateOfBirth: e.target.value,
                        })
                      }
                    />
                    <span className="absolute right-3 top-2.5 text-gray-400">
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
                </div>

                <div className="mb-4">
                  <label className="block text-sm text-gray-700 mb-2">
                    Account Type
                  </label>
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        className="form-radio h-4 w-4 text-blue-500"
                        name="accountType"
                        checked={personalInfo.accountType === "siteStaff"}
                        onChange={() =>
                          setPersonalInfo({
                            ...personalInfo,
                            accountType: "siteStaff",
                          })
                        }
                      />
                      <span className="ml-2 text-sm">Site Staff</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        className="form-radio h-4 w-4 text-blue-500"
                        name="accountType"
                        checked={personalInfo.accountType === "sponsorCRO"}
                        onChange={() =>
                          setPersonalInfo({
                            ...personalInfo,
                            accountType: "sponsorCRO",
                          })
                        }
                      />
                      <span className="ml-2 text-sm">Sponsor/CRO</span>
                    </label>
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm text-gray-700 mb-1">
                    Facility or Institution
                  </label>
                  <input
                    type="text"
                    className="w-full p-2 border border-gray-300 rounded"
                    value={personalInfo.facility}
                    onChange={(e) =>
                      setPersonalInfo({
                        ...personalInfo,
                        facility: e.target.value,
                      })
                    }
                  />
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg border-2 border-primary bg-white text-primary rounded shadow hover:bg-primary hover:text-white transition-colors"
                >
                  Save Changes
                </button>
              </form>
            </div>

            {/* Contact Information Card */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-6">
                Contact Information
              </h2>
              <form onSubmit={handleSaveContactInfo}>
                <div className="mb-4">
                  <label className="block text-sm text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    className="w-full p-2 border border-gray-300 rounded"
                    value={contactInfo.phoneNumber}
                    onChange={(e) =>
                      setContactInfo({
                        ...contactInfo,
                        phoneNumber: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm text-gray-700 mb-1">
                    Address
                  </label>
                  <input
                    type="text"
                    className="w-full p-2 border border-gray-300 rounded"
                    value={contactInfo.address}
                    onChange={(e) =>
                      setContactInfo({
                        ...contactInfo,
                        address: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      className="w-full p-2 border border-gray-300 rounded"
                      value={contactInfo.city}
                      onChange={(e) =>
                        setContactInfo({ ...contactInfo, city: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      className="w-full p-2 border border-gray-300 rounded"
                      value={contactInfo.state}
                      onChange={(e) =>
                        setContactInfo({
                          ...contactInfo,
                          state: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm text-gray-700 mb-1">
                    ZIP Code
                  </label>
                  <input
                    type="text"
                    className="w-full p-2 border border-gray-300 rounded"
                    value={contactInfo.zipCode}
                    onChange={(e) =>
                      setContactInfo({
                        ...contactInfo,
                        zipCode: e.target.value,
                      })
                    }
                  />
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg border-2 border-primary bg-white text-primary rounded shadow hover:bg-primary hover:text-white transition-colors"
                >
                  Save Contact Information
                </button>
              </form>
            </div>
          </div>

          {/* Site Information Card */}
          <div className="mt-6 bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-6">Site Information</h2>
            <form
              onSubmit={handleUpdateSiteInfo}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              <div>
                <label className="block text-sm text-gray-700 mb-1">
                  Site Specialties
                </label>
                <textarea
                  className="w-full p-2 border border-gray-300 rounded resize-none"
                  rows={2}
                  value={siteInfo.specialties}
                  onChange={(e) =>
                    setSiteInfo({ ...siteInfo, specialties: e.target.value })
                  }
                ></textarea>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-1">
                  Monthly Recruitment Capacity
                </label>
                <input
                  type="text"
                  className="w-full p-2 border border-gray-300 rounded"
                  value={siteInfo.monthlyRecruitmentCapacity}
                  onChange={(e) =>
                    setSiteInfo({
                      ...siteInfo,
                      monthlyRecruitmentCapacity: e.target.value,
                    })
                  }
                />
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg border-2 border-primary bg-white text-primary rounded shadow hover:bg-primary hover:text-white transition-colors"
                >
                  Update Site Information
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}
