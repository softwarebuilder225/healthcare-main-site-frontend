"use client";

import { useState } from "react";
import { Metadata } from "next";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Loader from "@/components/Common/Loader";

const metadata: Metadata = {
  title: "Kitsa",
  description: "Making clinical trials accessible to anyone, anywhere!",
  keywords: [
    "Get In Touch",
    "Contact Information",
    "contact@kitsa.com",
    "+1 908 280 2100",
    "200 Connell Dr, Suite 1000, Berkeley Heights, NJ 07922",
  ],
  openGraph: {
    url: "https://kitsa.site",
    type: "website",
    title: "Kitsa",
    description: "Making clinical trials accessible to anyone, anywhere!",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.site",
  },
};

const Contact = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: any) => {
    e.preventDefault();

    setLoading(true);
    const data = new FormData(e.currentTarget);
    const value = Object.fromEntries(data.entries());
    const finalData = { ...value };

    fetch("/api/send-email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(finalData),
    })
      .then((res) => res.json())
      .then((data) => {
        toast.success("Successfully sent!");
        setLoading(false);
        router.push("/");
      })
      .catch((err) => {
        toast.error(err.message);
        setLoading(false);
      });
  };
  return (
    <section className="relative pb-0">
      <div className="container mx-auto lg:max-w-screen-lg md:max-w-screen-md mt-10 mb-10 px-4">
        <div className="text-center mb-10">
          <h2 className="text-h2 font-bold text-high dark:text-white lg:max-w-60% mx-auto hidden sm:block">
            Get <span style={{ color: "#309ce1" }}>In Touch</span>
          </h2>
          <h3 className="text-28 font-semibold text-high dark:text-white lg:max-w-60% mx-auto block sm:hidden">
            Get <span style={{ color: "#309ce1" }}>In Touch</span>
          </h3>
          <p className="text-body-lg font-normal text-low dark:text-white mt-4 hidden sm:block">
            We'd love to talk about how we can help you
          </p>
          <p className="text-body font-normal text-low dark:text-white mt-4 block sm:hidden">
            We'd love to talk about how we can help you
          </p>
        </div>
        <form onSubmit={handleSubmit}>
          {/* Mobile layout (visible only on small screens) */}
          <div className="md:hidden grid grid-cols-1 gap-5 rounded-lg shadow-sm p-4 border border-gray-100 dark:border-gray-700">
            {/* Form inputs for mobile */}
            <div className="col-span-1 flex flex-col justify-center">
              {/* First Name and Last Name on one line */}
              <div className="flex flex-col gap-4 mb-4">
                <div className="flex-1 mb-4">
                  <label className="text-lables text-gray-600 dark:text-gray-400 mb-1 block">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="First Name"
                    name="first_name"
                    required
                    className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 px-5 py-3 text-base outline-none transition placeholder:text-gray-400 focus:border-primary focus-visible:shadow-none dark:focus:border-primary"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-lables text-gray-600 dark:text-gray-400 mb-1 block">
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Last Name"
                    name="last_name"
                    required
                    className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 px-5 py-3 text-base outline-none transition placeholder:text-gray-400 focus:border-primary focus-visible:shadow-none dark:focus:border-primary"
                  />
                </div>
              </div>

              {/* Email with icon */}
              <div className="mb-4 relative">
                <label className="text-lables text-gray-600 dark:text-gray-400 mb-1 block">
                  Email <span className="text-red-500">*</span>
                </label>
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none mt-[22px]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-gray-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                  </svg>
                </div>
                <input
                  type="email"
                  placeholder="Email"
                  name="email"
                  required
                  className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 pl-10 pr-5 py-3 text-base outline-none transition placeholder:text-gray-400 focus:border-primary focus-visible:shadow-none dark:focus:border-primary"
                />
              </div>

              {/* Company Name with icon */}
              <div className="mb-4 relative">
                <label className="text-lables text-gray-600 dark:text-gray-400 mb-1 block">
                  Company Name <span className="text-red-500">*</span>
                </label>
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none mt-[22px]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-gray-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H4a1 1 0 110-2V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Company Name"
                  name="company_name"
                  required
                  className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 pl-10 pr-5 py-3 text-base outline-none transition placeholder:text-gray-400 focus:border-primary focus-visible:shadow-none dark:focus:border-primary"
                />
              </div>

              {/* Role Dropdown */}
              <div className="mb-4 relative">
                <label className="text-lables text-gray-600 dark:text-gray-400 mb-1 block">
                  Role <span className="text-red-500">*</span>
                </label>
                <select
                  name="role"
                  required
                  defaultValue=""
                  className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 px-5 py-3 text-base outline-none transition focus:border-primary focus-visible:shadow-none appearance-none text-gray-700 dark:text-gray-300"
                >
                  <option value="" disabled className="text-gray-400">
                    Select your role
                  </option>
                  <option value="HealthcareProvider">
                    Healthcare Provider
                  </option>
                  <option value="PI/Clinical Research Staff">
                    PI/Clinical Research Staff
                  </option>
                  <option value="Pharma">Pharma</option>
                  <option value="Patient">Patient</option>
                  <option value="Other">Other</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 mt-[22px]">
                  <svg
                    className="fill-current h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>

              {/* Message Text Area */}
              <div className="mb-4">
                <label className="text-lables text-gray-600 dark:text-gray-400 mb-1 block">
                  Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  placeholder="Write message"
                  name="message"
                  rows={4}
                  className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 px-5 py-3 text-base outline-none transition placeholder:text-gray-400 focus:border-primary focus-visible:shadow-none dark:focus:border-primary resize-none"
                />
              </div>

              {/* Button for mobile */}
              <div className="flex justify-center">
                <button
                  type="submit"
                  className="bg-primary text-white hover:bg-primary/15 hover:text-primary font-normal text-base rounded-lg transition-colors duration-300 w-[124px] h-10 flex items-center justify-center"
                  style={{
                    fontSize: "1rem",
                    lineHeight: "1",
                    paddingTop: "2px",
                  }}
                >
                  Get Started {loading && <Loader />}
                </button>
              </div>
            </div>

            {/* Contact Information Card for mobile */}
            <div className="col-span-1 flex justify-start">
              <div className="w-full h-full bg-primary/90 dark:bg-primary rounded-lg shadow-md p-8 flex flex-col">
                <h4 className="text-h4 font-semibold mt-4 text-white dark:text-white">
                  Contact Information
                </h4>

                <div className="space-y-6 mt-8">
                  {/* Email */}
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6 text-white"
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
                    </div>
                    <div>
                      <a
                        href="mailto:contact@kitsa.com"
                        className="text-body-sm text-white dark:text-white hover:no-underline"
                      >
                        contact@kitsa.com
                      </a>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6 text-white"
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
                    </div>
                    <div>
                      <a
                        href="tel:+19082802100"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-body-sm text-white dark:text-white hover:no-underline"
                      >
                        +1 908 280 2100
                      </a>
                    </div>
                  </div>

                  {/* Address */}
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6 text-white"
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
                    </div>
                    <div>
                      <a
                        href="https://maps.app.goo.gl/752mDY39Dk1tiNx67"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-body-sm text-white dark:text-white hover:no-underline"
                      >
                        200 Connell Dr, Suite 1000, Berkeley
                        <br />
                        Heights, NJ 07922
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Original layout for md and lg screens */}
          <div className="hidden md:grid grid-cols-12 gap-5 rounded-lg shadow-sm p-4 border border-gray-100 dark:border-gray-700">
            <div className="col-span-5 flex justify-start">
              {/* Contact Information Card - Replacing the Image */}
              <div className="w-full h-full bg-primary/90 dark:bg-primary rounded-lg shadow-md p-8 flex flex-col">
                <h3 className="text-h3 font-semibold mt-4 text-white dark:text-white">
                  Contact Information
                </h3>

                <div className="space-y-8 mt-8">
                  {/* Email */}
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6 text-white"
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
                    </div>
                    <div>
                      <a
                        href="mailto:contact@kitsa.com"
                        className="text-body text-white dark:text-white mt-1 hover:no-underline"
                      >
                        contact@kitsa.com
                      </a>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6 text-white"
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
                    </div>
                    <div>
                      <a
                        href="tel:+19082802100"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-body text-white dark:text-white mt-1 hover:no-underline"
                      >
                        +1 908 280 2100
                      </a>
                    </div>
                  </div>

                  {/* Address */}
                  <div className="flex items-start">
                    <div className="flex-shrink-0 mr-4">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6 text-white"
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
                    </div>
                    <div>
                      <a
                        href="https://maps.app.goo.gl/752mDY39Dk1tiNx67"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-body text-white dark:text-white mt-1 hover:no-underline"
                      >
                        200 Connell Dr, Suite 1000, Berkeley
                        <br />
                        Heights, NJ 07922
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-span-7 flex flex-col justify-center">
              {/* First Name and Last Name on one line */}
              <div className="flex gap-4 mb-[22px]">
                <div className="flex-1">
                  <label className="text-lables text-gray-600 dark:text-gray-400 mb-1 block">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="First Name"
                    name="first_name"
                    required
                    className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 px-5 py-3 text-base outline-none transition placeholder:text-gray-400 focus:border-primary focus-visible:shadow-none dark:focus:border-primary"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-lables text-gray-600 dark:text-gray-400 mb-1 block">
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Last Name"
                    name="last_name"
                    required
                    className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 px-5 py-3 text-base outline-none transition placeholder:text-gray-400 focus:border-primary focus-visible:shadow-none dark:focus:border-primary"
                  />
                </div>
              </div>

              {/* Email with icon */}
              <div className="mb-[22px] relative">
                <label className="text-lables text-gray-600 dark:text-gray-400 mb-1 block">
                  Email <span className="text-red-500">*</span>
                </label>
                <div className="absolute top-10 left-0 flex items-center pl-3 pointer-events-none">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-gray-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                  </svg>
                </div>
                <input
                  type="email"
                  placeholder="Email"
                  name="email"
                  required
                  className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 pl-10 pr-5 py-3 text-base outline-none transition placeholder:text-gray-400 focus:border-primary focus-visible:shadow-none dark:focus:border-primary"
                />
              </div>

              {/* Company Name with icon */}
              <div className="mb-[22px] relative">
                <label className="text-lables text-gray-600 dark:text-gray-400 mb-1 block">
                  Company Name <span className="text-red-500">*</span>
                </label>
                <div className="absolute top-10 left-0 flex items-center pl-3 pointer-events-none">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-gray-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H4a1 1 0 110-2V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Company Name"
                  name="company_name"
                  required
                  className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 pl-10 pr-5 py-3 text-base outline-none transition placeholder:text-gray-400 focus:border-primary focus-visible:shadow-none dark:focus:border-primary"
                />
              </div>

              {/* Role Dropdown */}
              <div className="mb-[22px] relative">
                <label className="text-lables text-gray-600 dark:text-gray-400 mb-1 block">
                  Role <span className="text-red-500">*</span>
                </label>
                <select
                  name="role"
                  required
                  defaultValue=""
                  className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 px-5 py-3 text-base outline-none transition focus:border-primary focus-visible:shadow-none appearance-none text-gray-700 dark:text-gray-300"
                >
                  <option value="" disabled className="text-gray-400">
                    Select your role
                  </option>
                  <option value="HealthcareProvider">
                    Healthcare Provider
                  </option>
                  <option value="PI/Clinical Research Staff">
                    PI/Clinical Research Staff
                  </option>
                  <option value="Pharma">Pharma</option>
                  <option value="Patient">Patient</option>
                  <option value="Other">Other</option>
                </select>
                <div className="pointer-events-none absolute top-10 right-0 flex items-center px-3 text-gray-400">
                  <svg
                    className="fill-current h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>

              {/* Message Text Area */}
              <div className="">
                <label className="text-lables text-gray-600 dark:text-gray-400 mb-1 block">
                  Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  placeholder="Write message"
                  name="message"
                  rows={4}
                  className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 px-5 py-3 text-base outline-none transition placeholder:text-gray-400 focus:border-primary focus-visible:shadow-none dark:focus:border-primary resize-none"
                />
              </div>
            </div>
            <div className="col-span-5 flex justify-start"></div>
            <div className="col-span-7 flex justify-start">
              <button
                type="submit"
                className="bg-primary text-white hover:bg-primary/15 hover:text-primary font-normal text-base rounded-lg transition-colors duration-300 w-[124px] h-10 flex items-center justify-center"
                style={{
                  fontSize: "1rem",
                  lineHeight: "1",
                }}
              >
                Get Started {loading && <Loader />}
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};

export default Contact;
