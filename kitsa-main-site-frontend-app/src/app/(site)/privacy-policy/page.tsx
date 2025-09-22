"use client";

import React from "react";
import { Metadata } from "next";
import Image from "next/image";

const metadata: Metadata = {
  title: "Kitsa",
  description:
    "Kitsa's Privacy Policy. Learn how we collect, use, and protect your personal information and electronic health records in our AI-powered clinical trial matching platform.",
  keywords: [
    "Privacy Policy",
    "Introduction",
    "Information We Collect",
    "How We Use Your Information",
    "How We Share Your Information",
    "Data Security",
    "Your Rights",
    "International Data Transfers",
    "Third-Party Links",
    "Changes to This Privacy Policy",
    "Contact Us",
  ],
  openGraph: {
    url: "https://kitsa.com",
    type: "website",
    title: "Kitsa",
    description:
      "Kitsa's Privacy Policy. Learn how we collect, use, and protect your personal information and electronic health records in our AI-powered clinical trial matching platform.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/privacy-policy",
  },
};

const PrivacyPolicy = () => {
  return (
    <>
      <section className="relative terms-and-privacy-bg">
        <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 pt-14">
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
              <h2 className="text-3xl lg:text-5xl font-semibold text-[#030405] dark:text-white">
                Privacy <span className="text-[#0057c2]">Policy</span>
              </h2>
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
        <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md bg-white dark:bg-gray-800 p-8 mb-8 text-website-400">
          <div className="prose prose-lg max-w-none dark:prose-invert">
            <h3 className="text-xl font-semibold text-website-100 mb-4 mt-4">
              1. Introduction
            </h3>
            <p>
              Welcome to Kitsa ("we," "our," "us"). We are a health tech firm
              specializing in AI-powered patient recruitment and clinical trial
              optimization located at 200 Connell Dr, Suite 1000, Berkeley
              Heights, NJ 07922, USA. This Privacy Policy outlines how we
              collect, use, disclose, and protect your personal information when
              interacting with our website and services.
            </p>

            <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
              2. Information We Collect
            </h3>
            <h4 className="text-lg font-medium text-website-100 mb-2">
              2.1 Information You Provide to Us
            </h4>
            <p>
              <strong className="text-website-100">
                Personal Information:
              </strong>{" "}
              When you use the "Get in Touch" form on our website, we collect
              the following personal information:
            </p>
            <ul className="list-disc pl-6 mb-4">
              <li>Name</li>
              <li>Email Address</li>
              <li>Company Name</li>
              <li>Role</li>
              <li>Message Content</li>
            </ul>
            <p>
              <strong className="text-website-100">
                Electronic Health Records (EHR):
              </strong>{" "}
              We gather electronic health records from healthcare providers,
              clinical sites, individual volunteers, patient registries, data
              aggregators, and pharmaceutical companies. This data is used to
              match patients with clinical trial eligibility criteria.
            </p>

            <h4 className="text-lg font-medium text-website-100 mb-2 mt-6">
              2.2 Information We Collect Automatically
            </h4>
            <p>
              <strong className="text-website-100">Usage Data:</strong> We may
              automatically collect information about your interactions with our
              website, such as your IP address, browser type, and the pages you
              visit.
            </p>

            <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
              3. How We Use Your Information
            </h3>
            <p>We use the information we collect for the following purposes:</p>
            <ul className="list-disc pl-6 mb-4">
              <li>
                <strong className="text-website-100">
                  Matching Patients with Clinical Trials:
                </strong>{" "}
                We use EHR data to match patients with the eligibility criteria
                of clinical trials.
              </li>
              <li>
                <strong className="text-website-100">
                  Responding to Inquiries:
                </strong>{" "}
                The information you provide via the "Get in Touch" form is used
                to respond to your inquiries or to contact you about our
                services.
              </li>
              <li>
                <strong className="text-website-100">
                  Improving Our Services:
                </strong>{" "}
                We analyze usage data to enhance our website and services.
              </li>
              <li>
                <strong className="text-website-100">
                  Compliance with Legal Obligations:
                </strong>{" "}
                We may use your information to comply with applicable laws,
                regulations, and legal processes.
              </li>
            </ul>

            <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
              4. How We Share Your Information
            </h3>
            <p>We may share your information in the following circumstances:</p>
            <ul className="list-disc pl-6 mb-4">
              <li>
                <strong className="text-website-100">
                  With Service Providers:
                </strong>{" "}
                We may share your personal information with third-party service
                providers who assist us in operating our website and providing
                our services.
              </li>
              <li>
                <strong className="text-website-100">
                  With Clinical Sites and Pharmaceutical Companies:
                </strong>{" "}
                EHR data may be shared with clinical sites and pharmaceutical
                companies to match patients with clinical trials.
              </li>
              <li>
                <strong className="text-website-100">
                  Legal Requirements:
                </strong>{" "}
                We may disclose your information if required by law, such as in
                response to a court order or government request.
              </li>
            </ul>

            <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
              5. Data Security
            </h3>
            <p>
              We implement appropriate technical and organizational measures to
              protect your personal information from unauthorized access,
              disclosure, alteration, and destruction. However, no data
              transmission over the internet or storage system can be guaranteed
              to be 100% secure.
            </p>

            <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
              6. Your Rights
            </h3>
            <p>
              Depending on your location, you may have the following rights
              regarding your personal information:
            </p>
            <ul className="list-disc pl-6 mb-4">
              <li>
                <strong className="text-website-100">Access:</strong> You have
                the right to request access to the personal information we hold
                about you.
              </li>
              <li>
                <strong className="text-website-100">Correction:</strong> You
                have the right to request that we correct any inaccurate or
                incomplete personal information.
              </li>
              <li>
                <strong className="text-website-100">Deletion:</strong> You have
                the right to request that we delete your personal information,
                subject to certain exceptions.
              </li>
              <li>
                <strong className="text-website-100">Objection:</strong> You
                have the right to object to the processing of your personal
                information.
              </li>
              <li>
                <strong className="text-website-100">Data Portability:</strong>{" "}
                You have the right to request a copy of your personal
                information in a structured, commonly used, and machine-readable
                format.
              </li>
            </ul>
            <p>
              To exercise these rights, please contact us at contact@kitsa.com.
            </p>

            <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
              7. International Data Transfers
            </h3>
            <p>
              If you are located outside of the United States, please be aware
              that your personal information may be transferred to, stored, and
              processed in various countries, including the United States and
              other locations where our service providers, such as Amazon Web
              Services (AWS), operate data centers. These locations may have
              different data protection laws than those in your country of
              residence. By using our website and services, you consent to the
              transfer, storage, and processing of your information across
              borders.
            </p>

            <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
              8. Third-Party Links
            </h3>
            <p>
              Our website may contain links to third-party websites. We are not
              responsible for the privacy practices or the content of those
              websites. We encourage you to review the privacy policies of any
              third-party sites you visit.
            </p>

            <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
              9. Changes to This Privacy Policy
            </h3>
            <p>
              We may update this Privacy Policy from time to time. Any changes
              will be posted on this page with an updated effective date. We
              encourage you to review this Privacy Policy periodically to stay
              informed about how we are protecting your information.
            </p>

            <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
              10. Contact Us
            </h3>
            <p>
              If you have any questions about this Privacy Policy or our data
              practices, please contact us at:
            </p>
            <address className="not-italic mt-2 mb-4">
              Kitsa Inc.
              <br />
              200 Connell Dr,
              <br />
              Suite 1000 Berkeley Heights,
              <br />
              NJ 07922, USA
              <br />
              Email:{" "}
              <a
                href="mailto:contact@kitsa.com"
                className="text-[#0057c2] hover:underline"
              >
                contact@kitsa.com
              </a>
              <br />
              Phone: +1 (908) 280-2100
            </address>
            <p>
              By using our website and services, you agree to the terms of this
              Privacy Policy.
            </p>
          </div>
        </div>
      </section>
    </>
  );
};

export default PrivacyPolicy;
