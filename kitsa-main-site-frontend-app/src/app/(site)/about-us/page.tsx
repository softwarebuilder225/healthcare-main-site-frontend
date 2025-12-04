"use client";

import React, { FC, useState } from "react";
import Image from "next/image";
import { Icon } from "@iconify/react";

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
      imgSrc: "/images/AboutUs/Ajay.jpg",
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
      name: "Dr. Deepak Behera",
      role: "Chief Medical Officer",
      bio: "Physician-scientist with over 20 years of research experience in Radiopharmaceuticals. Co-founder of Adaptive Research which is bringing clinical research closer to community practices. Director, Molecular Imaging Society of India.",
      imgSrc: "/images/AboutUs/Deepak.jpg",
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
      imgSrc: "/images/AboutUs/Tracy.jpeg",
      linkedinUrl: "https://www.linkedin.com/in/tracyharmonblumenfeld/",
    },
    {
      name: "Dr. Kashinath Yadalam",
      role: "Owner @ Lake Charles Clinical Trials",
      bio: "Distinguished life fellow of the American Psychiatric Association. 40 years of experience in psychiatry & neuroscience. Conducted over 500 trials for various psychiatric and neurological disorders.",
      imgSrc: "/images/AboutUs/Kashinath.jpg",
      linkedinUrl: "https://www.linkedin.com/in/kashinath-yadalam-4b983630/",
    },
  ];

const AboutUs: FC = () => {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  return (
    <section className="relative">
      <div className="container mx-auto lg:max-w-screen-lg md:max-w-screen-md px-4 pt-14">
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
              className={`bg-white dark:bg-gray-800 rounded-xl relative transition-all duration-300 ease-in-out ${hoveredCard === `leadership-${index}` ? "z-10" : ""
                }`}
            >
              <div
                className={`border border-gray-200 rounded-2xl p-6 h-full flex flex-col items-center text-center transition-all duration-300 ease-in-out ${hoveredCard === `leadership-${index}`
                  ? "shadow-lg transform scale-105 bg-white"
                  : "bg-white"
                  } group`}
                style={{
                  transformOrigin: "50% 50% 0px",
                }}
              >
                {/* Outer ring wrapper */}
                <div className="w-36 h-36 rounded-full border-2 border-gray-300 bg-white p-1 flex items-center justify-center mb-4">
                  <div className="w-32 h-32 relative rounded-full overflow-hidden bg-gray-100">
                    <Image
                      src={member.imgSrc}
                      alt={member.name}
                      fill
                      className="object-contain"
                    />
                  </div>
                </div>
                <h3 className="text-xl font-semibold mb-2 text-website-100">
                  {member.name}
                </h3>
                <p className="font-medium text-base mb-3 text-[#06d0f9]">
                  {member.role}
                </p>
                <a
                  href={member.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-8 h-8 rounded-md flex items-center justify-center bg-[#133882] text-white transition-all duration-200 ease-out mb-4
                    ring-1 ring-[#133882]/20 hover:ring-2 hover:ring-[#1a4da6] group-hover:bg-[#1a4da6]
                    hover:scale-105 hover:shadow-md active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06d0f9]
                    ${hoveredCard === `leadership-${index}` ? "transform scale-95" : ""}`}
                  aria-label={`Visit ${member.name}'s LinkedIn profile`}
                >
                  <Icon
                    icon="fa6-brands:linkedin-in"
                    color="#FFFFFF"
                    width="14"
                    height="14"
                  />
                </a>
                <p className="text-sm leading-relaxed text-website-400">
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
              className={`bg-white dark:bg-gray-800 rounded-xl relative transition-all duration-300 ease-in-out ${hoveredCard === `advisory-${index}` ? "z-10" : ""
                }`}
            >
              <div
                className={`border border-gray-200 rounded-2xl p-6 h-full flex flex-col items-center text-center transition-all duration-300 ease-in-out ${hoveredCard === `advisory-${index}`
                  ? "shadow-lg transform scale-105 bg-white"
                  : "bg-white"
                  } group`}
                style={{
                  transformOrigin: "50% 50% 0px",
                }}
              >
                {/* Outer ring wrapper */}
                <div className="w-36 h-36 rounded-full border-2 border-gray-300 bg-white p-1 flex items-center justify-center mb-4">
                  <div className="w-32 h-32 relative rounded-full overflow-hidden bg-gray-100">
                    <Image
                      src={member.imgSrc}
                      alt={member.name}
                      fill
                      className={index === 0 ? "object-cover object-center" : "object-contain"}
                    />
                  </div>
                </div>
                <h3 className="text-xl font-semibold mb-2 text-website-100">
                  {member.name}
                </h3>
                <p className="font-medium text-base mb-3 text-[#06d0f9]">
                  {member.role}
                </p>
                <a
                  href={member.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-md flex items-center justify-center bg-[#133882] text-white transition-all duration-200 ease-out mb-4 ring-1 ring-[#133882]/20 hover:ring-2 hover:ring-[#1a4da6] group-hover:bg-[#1a4da6] hover:scale-105 hover:shadow-md active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06d0f9]"
                  aria-label={`Visit ${member.name}'s LinkedIn profile`}
                >
                  <Icon
                    icon="fa6-brands:linkedin-in"
                    color="#FFFFFF"
                    width="14"
                    height="14"
                  />
                </a>
                <p className="text-sm leading-relaxed text-website-400">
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