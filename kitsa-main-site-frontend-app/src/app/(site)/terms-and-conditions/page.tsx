"use client";

import React from "react";
import { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Kitsa",
  description:
    "Terms and Conditions for Kitsa's clinical trial matching platform. Review our legal terms governing the use of our services that connect patients with clinical trials using AI technology.",
  keywords: [
    "Terms and Conditions",
    "Introduction",
    "Eligibility",
    "Use of Our Services",
    "Privacy",
    "Intellectual Property",
    "Disclaimers",
    "Limitation of Liability",
    "Indemnification",
    "Modifications to the Services and Terms",
    "Termination",
    "Governing Law and Jurisdiction",
    "Severability",
    "Entire Agreement",
    "Contact Information",
  ],
  openGraph: {
    url: "https://kitsa.com",
    type: "website",
    title: "Kitsa",
    description:
      "Terms and Conditions for Kitsa's clinical trial matching platform. Review our legal terms governing the use of our services that connect patients with clinical trials using AI technology.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com/terms-and-conditions",
  },
};

const TermsAndConditions = () => {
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
                Terms and <span className="text-[#0057c2]">Conditions</span>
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
        <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 mb-16">
          <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-sm text-website-400">
            <div className="prose prose-lg max-w-none dark:prose-invert">
              <h3 className="text-xl font-semibold text-website-100 mb-4 mt-4">
                1. Introduction
              </h3>
              <p>
                Welcome to Kitsa ("Kitsa," "we," "our," "us"). These Terms and
                Conditions ("Terms") govern your access to and use of our
                website and services, including our platform that matches
                patients with clinical trials using Large Language Models
                (LLMs). By accessing or using our website or services, you agree
                to be bound by these Terms. If you do not agree to these Terms,
                please do not use our website or services.
              </p>

              <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
                2. Eligibility
              </h3>
              <p>
                By using our website or services, you represent and warrant that
                you are at least 18 years old and have the legal capacity to
                enter into these Terms. If you are using our website or services
                on behalf of an organization, you represent and warrant that you
                have the authority to bind that organization to these Terms.
              </p>

              <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
                3. Use of Our Services
              </h3>
              <h4 className="text-lg font-medium text-website-100 mb-2">
                3.1 Permitted Use
              </h4>
              <p>
                You may use our website and services solely for lawful purposes
                and in accordance with these Terms. You agree not to use our
                website or services:
              </p>
              <ol className="list-decimal pl-6 mb-4">
                <li>
                  In any way that violates any applicable federal, state, local,
                  or international law or regulation.
                </li>
                <li>
                  To impersonate or attempt to impersonate Kitsa, a Kitsa
                  employee, another user, or any other person or entity.
                </li>
                <li>
                  To engage in any conduct that restricts or inhibits anyone's
                  use or enjoyment of our website or services, or which may harm
                  Kitsa or users of our website or services.
                </li>
              </ol>

              <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
                4. Privacy
              </h3>
              <p>
                Your use of our website and services is also governed by our
                Privacy Policy, which is incorporated by reference into these
                Terms. Please review our Privacy Policy to understand how we
                collect, use, and disclose information that we collect from or
                about you.
              </p>

              <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
                5. Intellectual Property
              </h3>
              <h4 className="text-lg font-medium text-website-100 mb-2">
                5.1 Ownership
              </h4>
              <p>
                All content, features, and functionality on our website and
                services, including but not limited to text, graphics, logos,
                images, software, and the selection and arrangement thereof, are
                the exclusive property of Kitsa or its licensors and are
                protected by United States and international copyright,
                trademark, patent, trade secret, and other intellectual property
                or proprietary rights laws.
              </p>

              <h4 className="text-lg font-medium text-website-100 mb-2 mt-6">
                5.2 Limited License
              </h4>
              <p>
                We grant you a limited, non-exclusive, non-transferable,
                non-sublicensable license to access and use our website and
                services for your personal or internal business use, as
                applicable. This license is subject to these Terms and does not
                permit the following:
              </p>
              <ol className="list-decimal pl-6 mb-4">
                <li>
                  The resale or commercial use of our website or services.
                </li>
                <li>
                  The distribution, public performance, or public display of any
                  content on our website or services.
                </li>
                <li>
                  Modifying or otherwise making any derivative uses of our
                  website, services, or content.
                </li>
              </ol>

              <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
                6. Disclaimers
              </h3>
              <h4 className="text-lg font-medium text-website-100 mb-2">
                6.1 General Disclaimer
              </h4>
              <p>
                Our website and services are provided on an "as-is" and
                "as-available" basis. Kitsa makes no representations or
                warranties of any kind, express or implied, as to the operation
                of our website or services, or the information, content, or
                materials included therein. You expressly agree that your use of
                our website and services is at your sole risk.
              </p>

              <h4 className="text-lg font-medium text-website-100 mb-2 mt-6">
                6.2 Clinical Trial Information
              </h4>
              <p>
                The information provided by Kitsa regarding clinical trials is
                for informational purposes only. It is not intended to be a
                substitute for professional medical advice, diagnosis, or
                treatment. Always seek the advice of your physician or other
                qualified healthcare provider with any questions you may have
                regarding a medical condition or clinical trial.
              </p>

              <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
                7. Limitation of Liability
              </h3>
              <p>
                To the fullest extent permitted by law, Kitsa and its
                affiliates, directors, officers, employees, agents, or licensors
                shall not be liable for any indirect, incidental, special,
                consequential, or punitive damages, including without
                limitation, loss of profits, data, use, goodwill, or other
                intangible losses, resulting from:
              </p>
              <ol className="list-decimal pl-6 mb-4">
                <li>
                  Your use of or inability to use our website or services.
                </li>
                <li>
                  Any unauthorized access to or use of our servers and/or any
                  personal information stored therein.
                </li>
                <li>
                  Any interruption or cessation of transmission to or from our
                  website or services.
                </li>
              </ol>

              <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
                8. Indemnification
              </h3>
              <p>
                You agree to defend, indemnify, and hold harmless Kitsa and its
                affiliates, licensors, and service providers, and their
                respective officers, directors, employees, contractors, agents,
                licensors, and suppliers from and against any claims,
                liabilities, damages, judgments, awards, losses, costs,
                expenses, or fees (including reasonable attorneys' fees) arising
                out of or relating to your violation of these Terms or your use
                of our website and services, including, but not limited to:
              </p>
              <ol className="list-decimal pl-6 mb-4">
                <li>
                  Your use of any information obtained from our website or
                  services.
                </li>
                <li>
                  Your violation of any applicable law, regulation, or
                  third-party rights.
                </li>
              </ol>

              <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
                9. Modifications to the Services and Terms
              </h3>
              <p>
                Kitsa reserves the right to modify or discontinue, temporarily
                or permanently, our website or services (or any part thereof)
                with or without notice. We also reserve the right to update or
                modify these Terms at any time. Any changes will be effective
                immediately upon posting of the revised Terms on our website.
                Your continued use of our website or services following the
                posting of any changes constitutes your acceptance of the
                revised Terms. We encourage you to review these Terms
                periodically for any updates or changes.
              </p>

              <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
                10. Termination
              </h3>
              <p>
                We may terminate or suspend your access to our website and
                services, without prior notice or liability, for any reason,
                including if you breach these Terms. Upon termination, your
                right to use the website and services will immediately cease.
              </p>

              <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
                11. Governing Law and Jurisdiction
              </h3>
              <p>
                These Terms and any disputes arising out of or related to them
                or your use of our website and services will be governed by and
                construed in accordance with the laws of the State of Delaware,
                without regard to its conflict of law principles. You agree to
                submit to the personal and exclusive jurisdiction of the state
                and federal courts located in Delaware for the resolution of any
                disputes.
              </p>

              <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
                12. Severability
              </h3>
              <p>
                If any provision of these Terms is found to be invalid, illegal,
                or unenforceable by a court of competent jurisdiction, such
                provision shall be eliminated or limited to the minimum extent
                necessary, and the remaining provisions of these Terms will
                continue in full force and effect.
              </p>

              <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
                13. Entire Agreement
              </h3>
              <p>
                These Terms, together with our Privacy Policy and any other
                legal notices published by Kitsa on our website, constitute the
                entire agreement between you and Kitsa regarding your use of our
                website and services, superseding any prior agreements between
                you and Kitsa regarding the same.
              </p>

              <h3 className="text-xl font-semibold text-website-100 mb-4 mt-8">
                14. Contact Information
              </h3>
              <p>
                If you have any questions or concerns about these Terms, please
                contact us at:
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
                By using our website and services, you agree to these Terms and
                Conditions.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default TermsAndConditions;
