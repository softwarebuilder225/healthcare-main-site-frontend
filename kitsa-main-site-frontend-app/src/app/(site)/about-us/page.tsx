"use client";

import { Metadata } from "next";
import { generateMetadata } from "@/utils/seo";
import React, { FC, useState } from "react";
import Image from "next/image";
import { Icon } from "@iconify/react";

export const metadata: Metadata = generateMetadata({
  title: "About Kitsa Health | Clinical Research Organizations & Solutions",
  description: "Learn about Kitsa Health's mission to transform clinical research. Connecting clinical research organizations, sites, and sponsors for better patient outcomes.",
  keywords: ["clinical research organizations",
    "clinical trial solutions",
    "clinical trial services",
    "clinical research network", "about kitsa", "clinical trials team", "healthcare AI", "medical research", "leadership team", "advisors"],
  canonical: "https://kitsa.com/about-us",
  ogImage: "https://kitsa.com/images/AboutUs/meet-our-team-1.png",
  ogImageAlt: "Kitsa Leadership Team",
});

const LeadershipTeamsData: {
  name: string;
  role: string;
  bio: string;
  imgSrc: string;
  linkedinUrl: string;
}[] = [
    {
      name: "Ajay Nyamati",
      role: "Co-Founder & CEO",
      bio: "With more than 2 decades of Sales & Strategy in global companies,  Ajay has spent 10+ years in the Digital Health space across payors, providers and pharma. Before co-founding Kitsa, he was the business leader for clinical trials solutions in Amazon Web Services.",
      imgSrc: "/images/AboutUs/Ajay.png",
      linkedinUrl: "https://www.linkedin.com/in/ajaynn/",
    },
    {
      name: "Rohit Banga",
      role: "Co-founder & CTO",
      bio: "Rohit is an experienced entrepreneur who led his own CRO and has over 18 years of experience in clinical trial research. Before co-founding Kitsa, he was a Clinical Trials products and consulting leader in Amazon Web Services.",
      imgSrc: "/images/AboutUs/Rohit.png",
      linkedinUrl: "https://www.linkedin.com/in/bangarohit/",
    },
    {
      name: "Deepak Behera",
      role: "Chief Medical Officer",
      bio: "Physician-scientist with over 20 years of research experience in Radiopharmaceuticals. Co-founder of Adaptive Research which is bringing clinical research closer to community practices. Director, Molecular Imaging Society of India.",
      imgSrc: "/images/AboutUs/Deepak.png",
      linkedinUrl: "https://www.linkedin.com/in/deebehera/",
    },
  ];

const AdvisoryTeamsData: {
  name: string;
  role: string;
  bio: string;
  imgSrc: string;
  linkedinUrl: string;
}[] = [
    {
      name: "Tracy Harman Blumenfeld",
      role: "Co-Founder, President & CEO @ RapidTrials",
      bio: "30+ years of advisory services to life science companies, PE & providers in designing and running clinical trials. Held board positions in AAHRPP, NAMSA, MHPHOPE and other prominent healthcare associations.",
      imgSrc: "/images/AboutUs/Tracy.png",
      linkedinUrl: "https://www.linkedin.com/in/tracyharmonblumenfeld/",
    },
    {
      name: "Kashinath Yadalam",
      role: "Owner @ Lake Charles Clinical Trials",
      bio: "Distinguished life fellow of the American Psychiatric Association. 40 years of experience in psychiatry & neuroscience. Conducted over 500 trials for various psychiatric and neurological disorders.",
      imgSrc: "/images/AboutUs/Kashinath.png",
      linkedinUrl: "https://www.linkedin.com/in/kashinath-yadalam-4b983630/",
    },
  ];

const AboutUs: FC = () => {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  return (
    <section className="relative">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 pt-14">
        <div className="grid mb-4">
          <h2 className="text-3xl lg:text-4xl font-semibold text-website-100 dark:text-white">
            Meet Our Team
          </h2>
        </div>

        {/* Leadership Section */}
        <div className="flex flex-col gap-6 md:gap-10 lg:gap-20 pb-8 w-full">
          <div className="flex items-center w-full">
            <h2 className="text-xl lg:text-2xl font-semibold text-website-100 dark:text-white whitespace-nowrap">
              Leadership
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mb-16">
          {LeadershipTeamsData.map((member, index) => (
            <div
              key={`leadership-${index}`}
              onMouseEnter={() => setHoveredCard(`leadership-${index}`)}
              onMouseLeave={() => setHoveredCard(null)}
              onTouchStart={() => setHoveredCard(`leadership-${index}`)}
              onTouchEnd={() => setHoveredCard(null)}
              className={`bg-white dark:bg-gray-800 rounded-xl relative transition-all duration-300 ease-in-out h-120 ${hoveredCard === `leadership-${index}` ? "z-10" : ""
                }`}
            >
              <div
                className={`border border-gray-200 rounded-2xl p-6 h-full flex flex-col transition-all duration-300 ease-in-out ${hoveredCard === `leadership-${index}`
                    ? "shadow-lg transform scale-105 bg-white"
                    : "bg-white"
                  }`}
                style={{
                  transformOrigin: "50% 50% 0px",
                }}
              >
                <div className="flex items-center gap-6 mb-4">
                  <div className="w-28 h-40 relative flex-shrink-0">
                    <Image
                      src={member.imgSrc}
                      alt={member.name}
                      fill
                      className="rounded-lg object-contain object-left"
                    />
                  </div>
                  <div className="flex items-center">
                    <div className="">
                      <h3 className="text-xl font-semibold mb-2 text-website-100">
                        {member.name}
                      </h3>
                      <p className="font-medium text-sm mb-4 text-website-400">
                        {member.role}
                      </p>
                      <a
                        href={member.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`w-6 h-6 bg-[#133882] rounded flex items-center justify-center hover:bg-[#1a4da6] transition-all duration-200 flex-shrink-0 ${hoveredCard === `leadership-${index}` ? "transform scale-95" : ""
                          }`}
                        aria-label={`Visit ${member.name}'s LinkedIn profile`}
                      >
                        <Icon
                          icon="fa6-brands:linkedin-in"
                          color="#FFFFFF"
                          width="14"
                          height="14"
                        />
                      </a>
                    </div>
                  </div>
                </div>
                <p className="text-base leading-relaxed flex-1 text-website-400 border-t border-[#DDDDDD] pt-4">
                  {member.bio}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Advisory Section */}
        <div className="flex flex-col gap-6 md:gap-10 lg:gap-20 pb-8 w-full">
          <div className="flex items-center w-full">
            <h2 className="text-xl lg:text-2xl font-semibold text-website-100 dark:text-white whitespace-nowrap">
              Advisory
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mb-16">
          {AdvisoryTeamsData.map((member, index) => (
            <div
              key={`advisory-${index}`}
              onMouseEnter={() => setHoveredCard(`advisory-${index}`)}
              onMouseLeave={() => setHoveredCard(null)}
              onTouchStart={() => setHoveredCard(`advisory-${index}`)}
              onTouchEnd={() => setHoveredCard(null)}
              className={`bg-white dark:bg-gray-800 rounded-xl relative transition-all duration-300 ease-in-out h-120 ${hoveredCard === `advisory-${index}` ? "z-10" : ""
                }`}
            >
              <div
                className={`border border-gray-200 rounded-2xl p-6 h-full flex flex-col transition-all duration-300 ease-in-out ${hoveredCard === `advisory-${index}`
                    ? "shadow-lg transform scale-105 bg-white"
                    : "bg-white"
                  }`}
                style={{
                  transformOrigin: "50% 50% 0px",
                }}
              >
                <div className="flex items-center gap-6 mb-4">
                  <div className="w-28 h-40 relative flex-shrink-0">
                    <Image
                      src={member.imgSrc}
                      alt={member.name}
                      fill
                      className="rounded-lg object-contain object-left"
                    />
                  </div>
                  <div className="flex items-center">
                    <div className="">
                      <h3 className="text-xl font-semibold mb-2 text-website-100">
                        {member.name}
                      </h3>
                      <p className="font-medium text-sm mb-4 text-website-400">
                        {member.role}
                      </p>
                      <a
                        href={member.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-6 h-6 bg-[#133882] rounded flex items-center justify-center hover:bg-[#1a4da6] transition-colors duration-200 flex-shrink-0"
                        aria-label={`Visit ${member.name}'s LinkedIn profile`}
                      >
                        <Icon
                          icon="fa6-brands:linkedin-in"
                          color="#FFFFFF"
                          width="14"
                          height="14"
                        />
                      </a>
                    </div>
                  </div>
                </div>
                <p className="text-base leading-relaxed flex-1 text-website-400 border-t border-[#DDDDDD] pt-4">
                  {member.bio}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutUs;
