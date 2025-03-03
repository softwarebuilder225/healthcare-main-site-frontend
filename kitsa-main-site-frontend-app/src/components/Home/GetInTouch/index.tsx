"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Image from "next/image";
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
    <section className="relative" id="get-in-touch-section">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md">
        <div className="text-center mb-14">
          <h2 className="text-3xl lg:text-5xl font-semibold text-black dark:text-white lg:max-w-60% mx-auto">
            Get <span style={{ color: "#309ce1" }}>In Touch</span>
          </h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 my-16 space-x-5">
          <div className="col-span-6 flex justify-start">
            <Image
              src="/images/GetInTouch/Contact-Us.png"
              alt="nothing"
              width={636}
              height={808}
              style={{ width: 'auto', height: 'auto' }}
            />
          </div>
          <div className="col-span-6 flex flex-col justify-center">
            <form onSubmit={handleSubmit}>
              {/* First Name and Last Name on one line */}
              <div className="flex gap-4 mb-[22px]">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="First Name"
                    name="first_name"
                    required
                    className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 px-5 py-3 text-base outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none dark:focus:border-primary"
                  />
                </div>
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Last Name"
                    name="last_name"
                    required
                    className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 px-5 py-3 text-base outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none dark:focus:border-primary"
                  />
                </div>
              </div>

              {/* Email with icon */}
              <div className="mb-[22px] relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-grey"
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
                  className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 pl-10 pr-5 py-3 text-base outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none dark:focus:border-primary"
                />
              </div>

              {/* Company Name with icon */}
              <div className="mb-[22px] relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-grey"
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
                  className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 pl-10 pr-5 py-3 text-base outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none dark:focus:border-primary"
                />
              </div>

              {/* Role Dropdown */}
              <div className="mb-[22px] relative">
                <select
                  name="role"
                  required
                  defaultValue=""
                  className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 px-5 py-3 text-base outline-none transition focus:border-primary focus-visible:shadow-none appearance-none"
                >
                  <option
                    value=""
                    disabled
                    style={{ color: "#6B7280" }}
                  >
                    Select your role
                  </option>
                  <option
                    value="Healthcare"
                  >
                    Healthcare
                  </option>
                  <option
                    value="Provider"
                  >
                    Provider
                  </option>
                  <option
                    value="PI/Clinical Research Staff"
                  >
                    PI/Clinical Research Staff
                  </option>
                  <option
                    value="Pharma"
                  >
                    Pharma
                  </option>
                  <option
                    value="Patient"
                  >
                    Patient
                  </option>
                  <option
                    value="Other"
                  >
                    Other
                  </option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-grey">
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
              <div className="mb-[22px]">
                <textarea
                  placeholder="Write message"
                  name="message"
                  rows={4}
                  className="w-full rounded-md border border-dark_border border-opacity-60 border-solid bg-white bg-opacity-10 px-5 py-3 text-base outline-none transition placeholder:text-grey focus:border-primary focus-visible:shadow-none dark:focus:border-primary resize-none"
                />
              </div>

              <div className="mb-9">
                <button
                  type="submit"
                  className="flex w-full items-center text-18 font-medium justify-center rounded-md bg-primary px-5 py-3 text-darkmode transition duration-300 ease-in-out hover:bg-transparent hover:text-primary border-primary border"
                >
                  Get Started {loading && <Loader />}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GetInTouch;
