"use client";

import React, { useState, FormEvent, ChangeEvent } from "react";
import Image from "next/image";

interface GeneralFormState {
  email: string;
  dataType: string;
  additionalInfo: string;
}

interface FacebookFormState {
  fbUserId: string;
  fbEmail: string;
}

interface AccountFormState {
  accEmail: string;
  password: string;
  reason: string;
  confirmed: boolean;
}

const DataDeletionRequest: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>("general");
  const [responseVisible, setResponseVisible] = useState<boolean>(false);

  // Form states
  const [generalForm, setGeneralForm] = useState<GeneralFormState>({
    email: "",
    dataType: "All Personal Data",
    additionalInfo: "",
  });

  const [facebookForm, setFacebookForm] = useState<FacebookFormState>({
    fbUserId: "",
    fbEmail: "",
  });

  const [accountForm, setAccountForm] = useState<AccountFormState>({
    accEmail: "",
    password: "",
    reason: "",
    confirmed: false,
  });

  // Handle tab switching
  const handleTabChange = (tab: string): void => {
    setActiveTab(tab);
    setResponseVisible(false);
  };

  // Handle form submissions
  const handleGeneralSubmit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    console.log("General deletion request:", generalForm);
    setResponseVisible(true);
  };

  const handleFacebookSubmit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    console.log("Facebook data deletion request:", facebookForm);
    setResponseVisible(true);
  };

  const handleAccountSubmit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!accountForm.confirmed) {
      alert("Please confirm that you understand this action is permanent.");
      return;
    }
    console.log("Account deletion request:", accountForm);
    setResponseVisible(true);
  };

  const handleGeneralFormChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ): void => {
    const { name, value } = e.target;
    setGeneralForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFacebookFormChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;
    setFacebookForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAccountFormChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ): void => {
    const { name, value, type } = e.target;

    if (type === "checkbox") {
      const { checked } = e.target as HTMLInputElement;
      setAccountForm((prev) => ({
        ...prev,
        [name]: checked,
      }));
    } else {
      setAccountForm((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  return (
    <>
      <section className="relative terms-and-privacy-bg">
        <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 mt-14">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 md:gap-10 lg:gap-16 pb-16">
            <div className="hidden sm:flex sm:col-span-3 justify-center md:justify-end">
              <div className="w-[260px] h-[130px] relative">
                <Image
                  src="/images/AboutUs/meet-our-team-1.png"
                  alt="Team member"
                  fill
                  className="object-contain"
                  priority
                  sizes="(max-width: 768px) 100vw, 260px"
                />
              </div>
            </div>

            <div className="sm:col-span-6 flex flex-col justify-center items-center">
              <h2 className="text-3xl lg:text-5xl font-semibold text-high dark:text-white">
                <span className="text-brand">KITSA</span>
              </h2>
              <h3 className="text-2xl lg:text-4xl font-semibold text-high dark:text-white mt-4">
                Data <span className="text-brand">Deletion</span> Request
              </h3>
            </div>

            <div className="hidden sm:flex sm:col-span-3 justify-center md:justify-start">
              <div className="w-[260px] h-[130px] relative">
                <Image
                  src="/images/AboutUs/meet-our-team-2.png"
                  alt="Team member"
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 100vw, 260px"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative p-0">
        <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 mb-16">
          <div className="bg-white dark:bg-gray-800 p-8">
            <p className="text-base text-primary dark:text-body-color-dark mb-6">
              At Kitsa, we respect your privacy and data rights. This page
              allows you to request the deletion of your personal data from our
              systems in accordance with applicable privacy laws and
              regulations.
            </p>

            {/* Tab Navigation */}
            <div className="flex">
              <button
                className={`py-3 px-4 mr-2 text-base ${
                  activeTab === "general"
                    ? "bg-primary text-white rounded-t-md"
                    : "bg-gray-100 text-secondary-900 rounded-t-md"
                }`}
                onClick={() => handleTabChange("general")}
              >
                General Request
              </button>
              <button
                className={`py-3 px-4 mr-2 text-base ${
                  activeTab === "facebook"
                    ? "bg-primary text-white rounded-t-md"
                    : "bg-gray-100 text-secondary-900 rounded-t-md"
                }`}
                onClick={() => handleTabChange("facebook")}
              >
                Facebook App Data
              </button>
              <button
                className={`py-3 px-4 text-base ${
                  activeTab === "account"
                    ? "bg-primary text-white rounded-t-md"
                    : "bg-gray-100 text-secondary-900 rounded-t-md"
                }`}
                onClick={() => handleTabChange("account")}
              >
                Account Deletion
              </button>
            </div>

            {/* Tab Content */}
            <div className="bg-white dark:bg-gray-700 p-6 rounded-lg rounded-tl-none border border-gray-100 border-opacity-60">
              {/* General Request Tab */}
              {activeTab === "general" && (
                <div>
                  <p className="mb-4 text-base text-primary dark:text-body-color-dark">
                    Use this form to request deletion of specific personal data:
                  </p>
                  <form onSubmit={handleGeneralSubmit}>
                    <div className="mb-[22px]">
                      <label
                        htmlFor="email"
                        className="block mb-1 text-label dark:text-white"
                      >
                        Your Email Address <span className="text-error">*</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        required
                        placeholder="Enter your email address"
                        className="w-full rounded-md border border-dark_border border-opacity-60 bg-transparent px-3 py-3 text-base text-dark outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-mid dark:focus:border-primary"
                        value={generalForm.email}
                        onChange={handleGeneralFormChange}
                      />
                    </div>

                    <div className="mb-[22px]">
                      <label
                        htmlFor="dataType"
                        className="block mb-1 text-label dark:text-white"
                      >
                        Data to Delete
                      </label>
                      <select
                        id="dataType"
                        name="dataType"
                        className="w-full rounded-md border border-dark_border border-opacity-60 bg-transparent px-3 py-3 text-base outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-mid dark:focus:border-primary"
                        value={generalForm.dataType}
                        onChange={handleGeneralFormChange}
                      >
                        <option value="All Personal Data">
                          All Personal Data
                        </option>
                        <option value="Profile Information">
                          Profile Information
                        </option>
                        <option value="Activity History">
                          Activity History
                        </option>
                        <option value="Marketing Preferences">
                          Marketing Preferences
                        </option>
                      </select>
                    </div>

                    <div className="mb-[22px]">
                      <label
                        htmlFor="additionalInfo"
                        className="block mb-1 text-label dark:text-white"
                      >
                        Additional Information
                      </label>
                      <textarea
                        id="additionalInfo"
                        name="additionalInfo"
                        placeholder="Please provide any additional details about your request"
                        className="w-full rounded-md border border-dark_border border-opacity-60 bg-transparent px-3 py-3 text-base outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-mid dark:focus:border-primary h-32"
                        value={generalForm.additionalInfo}
                        onChange={handleGeneralFormChange}
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      className={`h-12 rounded-lg flex items-center justify-center transition-all duration-500 ease-in-out px-6 py-3.5 text-base text-white bg-primary-500 hover:bg-primary-600 active:bg-primary-700`}
                    >
                      Submit Request
                    </button>
                  </form>
                </div>
              )}

              {/* Facebook App Data Tab */}
              {activeTab === "facebook" && (
                <div>
                  <p className="mb-4 text-base text-primary dark:text-body-color-dark">
                    Request deletion of data collected through our Facebook
                    applications:
                  </p>
                  <form onSubmit={handleFacebookSubmit}>
                    <div className="mb-[22px]">
                      <label
                        htmlFor="fbUserId"
                        className="block mb-1 text-label dark:text-white"
                      >
                        Facebook User ID (optional)
                      </label>
                      <input
                        type="text"
                        id="fbUserId"
                        name="fbUserId"
                        placeholder="Your Facebook User ID"
                        className="w-full rounded-md border border-dark_border border-opacity-60 bg-transparent px-3 py-3 text-base outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-mid dark:focus:border-primary"
                        value={facebookForm.fbUserId}
                        onChange={handleFacebookFormChange}
                      />
                    </div>

                    <div className="mb-[22px]">
                      <label
                        htmlFor="fbEmail"
                        className="block mb-1 text-label dark:text-white"
                      >
                        Email Address <span className="text-error">*</span>
                      </label>
                      <input
                        type="email"
                        id="fbEmail"
                        name="fbEmail"
                        required
                        placeholder="Email associated with your Facebook account"
                        className="w-full rounded-md border border-dark_border border-opacity-60 bg-transparent px-3 py-3 text-base outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-mid dark:focus:border-primary"
                        value={facebookForm.fbEmail}
                        onChange={handleFacebookFormChange}
                      />
                    </div>

                    <button
                      type="submit"
                      className={`h-12 rounded-lg flex items-center justify-center transition-all duration-500 ease-in-out px-6 py-3.5 text-base text-white bg-primary-500 hover:bg-primary-600 active:bg-primary-700`}
                    >
                      Request Facebook Data Deletion
                    </button>
                  </form>
                </div>
              )}

              {/* Account Deletion Tab */}
              {activeTab === "account" && (
                <div>
                  <p className="mb-4 text-base text-primary dark:text-body-color-dark">
                    Request complete deletion of your Kitsa account and all
                    associated data:
                  </p>
                  <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 dark:bg-yellow-900 dark:border-yellow-600">
                    <p className="font-bold text-base text-primary dark:text-white">
                      Warning:
                    </p>
                    <p className="text-base text-primary dark:text-white">
                      Account deletion is permanent. All your data, preferences,
                      and history will be permanently removed.
                    </p>
                  </div>

                  <form onSubmit={handleAccountSubmit}>
                    <div className="mb-[22px]">
                      <label
                        htmlFor="accEmail"
                        className="block mb-1 text-label dark:text-white"
                      >
                        Your Email Address <span className="text-error">*</span>
                      </label>
                      <input
                        type="email"
                        id="accEmail"
                        name="accEmail"
                        required
                        placeholder="Enter your account email"
                        className="w-full rounded-md border border-dark_border border-opacity-60 bg-transparent px-3 py-3 text-base outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-mid dark:focus:border-primary"
                        value={accountForm.accEmail}
                        onChange={handleAccountFormChange}
                      />
                    </div>

                    <div className="mb-[22px]">
                      <label
                        htmlFor="password"
                        className="block mb-1 text-label dark:text-white"
                      >
                        Password <span className="text-error">*</span>
                      </label>
                      <input
                        type="password"
                        id="password"
                        name="password"
                        required
                        placeholder="Enter your password"
                        className="w-full rounded-md border border-dark_border border-opacity-60 bg-transparent px-3 py-3 text-base outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-mid dark:focus:border-primary"
                        value={accountForm.password}
                        onChange={handleAccountFormChange}
                      />
                    </div>

                    <div className="mb-[22px]">
                      <label
                        htmlFor="reason"
                        className="block mb-1 text-label dark:text-white"
                      >
                        Reason for Deletion (optional)
                      </label>
                      <select
                        id="reason"
                        name="reason"
                        className="w-full rounded-md border border-dark_border border-opacity-60 bg-transparent px-3 py-3 text-base outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none text-mid dark:focus:border-primary"
                        value={accountForm.reason}
                        onChange={handleAccountFormChange}
                      >
                        <option value="">Select a reason</option>
                        <option value="privacy">Privacy concerns</option>
                        <option value="noUse">No longer using service</option>
                        <option value="experience">Poor experience</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div className="mb-6">
                      <label className="flex items-center text-base dark:text-white">
                        <input
                          type="checkbox"
                          id="confirmed"
                          name="confirmed"
                          className="mr-2 h-5 w-5"
                          checked={accountForm.confirmed}
                          onChange={handleAccountFormChange}
                        />
                        <span>
                          I understand this action is permanent and cannot be
                          undone
                        </span>
                      </label>
                    </div>

                    <button
                      type="submit"
                      className={`h-12 rounded-lg flex items-center justify-center transition-all duration-500 ease-in-out px-6 py-3.5 text-base text-white bg-primary-500 hover:bg-primary-600 active:bg-primary-700`}
                    >
                      Delete My Account
                    </button>
                  </form>
                </div>
              )}

              {/* Response Message */}
              {responseVisible && (
                <div className="mt-6 p-4 bg-blue-50 border-l-4 border-blue-500 dark:bg-blue-900 dark:border-blue-600">
                  <p className="text-base text-primary dark:text-white">
                    Your data deletion request has been received. We will
                    process your request within 30 days as required by
                    applicable privacy laws.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default DataDeletionRequest;
