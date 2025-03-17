"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Loader from "@/components/Common/Loader";

const GetInTouch = () => {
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
    <section className="relative pb-4 pt-12 sm:py-16">
      <form onSubmit={handleSubmit}>
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="col-span-6">
              <div className="text-center lg:text-start">
                <h2 className="text-h2 font-bold text-mid dark:text-white hidden sm:block">
                  Get in Touch
                </h2>
                <h3 className="text-28 font-semibold text-mid dark:text-white block sm:hidden">
                  Get in Touch
                </h3>
                <p className="text-base lg:text-body-lg font-normal text-mid mt-8 dark:text-white/50 ">
                  Start Transforming Clinical Trials Today!
                </p>
              </div>

              {/* Contact info section - will be positioned at bottom on small screens */}
              <div className="mt-8 sm:mt-8 sm:flex sm:flex-col sm:items-start md:flex md:flex-col md:items-start lg:flex lg:flex-col lg:items-start hidden sm:block">
                {/* Email */}
                <div className="flex items-start sm:flex-row mb-4">
                  <div className="flex-shrink-0 mr-4">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-black"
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
                      className="text-body text-mid dark:text-white hover:no-underline"
                    >
                      contact@kitsa.com
                    </a>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start sm:flex-row">
                  <div className="flex-shrink-0 mr-4">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-black"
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
                      className="text-body text-mid dark:text-white hover:no-underline"
                    >
                      +1 908 280 2100
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-span-6 flex flex-col justify-start mt-8 lg:mt-0">
              {/* First row: Name and Company */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-[22px]">
                {/* Left column: Name fields */}
                <div className="space-y-2">
                  <div className="flex-1">
                    <label className="text-lables text-mid dark:text-gray-400 mb-1 block">
                      Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Name"
                      name="name"
                      required
                      className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 px-5 py-3 text-body-sm outline-none transition placeholder:text-gray-400 focus:border-primary focus-visible:shadow-none dark:focus:border-primary"
                    />
                  </div>
                </div>

                {/* Right column: Company Name */}
                <div className="relative">
                  <label className="text-lables text-mid dark:text-gray-400 mb-1 block">
                    Company <span className="text-red-500">*</span>
                  </label>
                  <div className="absolute top-[46px] transform -translate-y-1/2 left-0 flex items-center pl-3 pointer-events-none">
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
                    className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 pl-10 pr-5 py-3 text-body-sm outline-none transition placeholder:text-gray-400 focus:border-primary focus-visible:shadow-none dark:focus:border-primary"
                  />
                </div>
              </div>

              {/* Second row: Email and Role */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-[22px]">
                {/* Left column: Email */}
                <div className="relative">
                  <label className="text-lables text-mid dark:text-gray-400 mb-1 block">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <div className="absolute top-[46px] transform -translate-y-1/2 left-0 flex items-center pl-3 pointer-events-none">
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
                    className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 pl-10 pr-5 py-3 text-body-sm outline-none transition placeholder:text-gray-400 focus:border-primary focus-visible:shadow-none dark:focus:border-primary"
                  />
                </div>

                {/* Right column: Role Dropdown */}
                <div className="relative">
                  <label className="text-lables text-mid dark:text-gray-400 mb-1 block">
                    Role <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="role"
                    required
                    defaultValue=""
                    className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 px-5 py-3 text-body-sm outline-none transition focus:border-primary focus-visible:shadow-none appearance-none text-gray-700 dark:text-gray-300"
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
                  <div className="pointer-events-none absolute top-[49px] transform -translate-y-1/2 right-0 flex items-center px-3 text-gray-400">
                    <svg
                      className="fill-current h-4 w-4"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Message Text Area */}
              <div className="">
                <label className="text-lables text-mid dark:text-gray-400 mb-1 block">
                  Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  placeholder="Write message"
                  name="message"
                  rows={4}
                  required
                  className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 px-5 py-3 text-body-sm outline-none transition placeholder:text-gray-400 focus:border-primary focus-visible:shadow-none dark:focus:border-primary resize-none"
                />
              </div>

              {/* Submit Button */}
              <div className="mt-4 flex justify-start sm:justify-start md:justify-start lg:justify-start">
                <button
                  type="submit"
                  className="bg-primary text-white hover:bg-primary/15 hover:text-primary font-normal text-primary-button rounded-3xl transition-colors duration-300 w-[162px] h-10 flex items-center justify-center mx-auto sm:mx-0"
                  disabled={loading}
                >
                  {loading ? <Loader /> : "Send Message"}
                </button>
              </div>
            </div>
          </div>

          {/* Contact info for small screens - placed at the bottom */}
          <div className="flex flex-row justify-center gap-8 mt-8 block sm:hidden">
            {/* Email for small screens */}
            <div className="flex items-center">
              <div className="flex-shrink-0 mr-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-black"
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
              <a
                href="mailto:contact@kitsa.com"
                className="text-sm text-mid dark:text-white hover:no-underline"
              >
                contact@kitsa.com
              </a>
            </div>

            {/* Phone for small screens */}
            <div className="flex items-center">
              <div className="flex-shrink-0 mr-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-black"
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
              <a
                href="tel:+19082802100"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-mid dark:text-white hover:no-underline"
              >
                +1 908 280 2100
              </a>
            </div>
          </div>
        </div>
      </form>
    </section>
  );
};

export default GetInTouch;
