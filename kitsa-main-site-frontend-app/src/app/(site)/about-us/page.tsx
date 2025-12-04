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
      role: "CEO & Co-Founder",
      bio: "Entrepreneurial leader driving Kitsa's vision to make clinical trials accessible through AI innovation",
      imgSrc: "/images/AboutUs/Ajay.jpg",
      linkedinUrl: "https://www.linkedin.com/in/ajaynn/",
    },
    {
      name: "Rohit Banga",
      role: "CTO & Co-Founder",
      bio: "Technology leader architecting Kitsa's agentic AI platform and clinical trial infrastructure",
      imgSrc: "/images/AboutUs/Rohit.png",
      linkedinUrl: "https://www.linkedin.com/in/bangarohit/",
    },
    {
      name: "Dr. Deepak Behera",
      role: "Chief Medical Officer",
      bio: "Physician leader with deep expertise in clinical development, medical affairs, and decentralized clinical trials",
      imgSrc: "/images/AboutUs/Deepak.jpg",
      linkedinUrl: "https://www.linkedin.com/in/deebehera/",
    },
    {
      name: "Sheetal Joshi",
      role: "VP - Service Delivery",
      bio: "Leads end-to-end service delivery, ensuring Kitsa's global customers achieve exceptional outcomes through AI-powered solutions",
      imgSrc: "/images/AboutUs/Sheetal.jpg",
      linkedinUrl: "https://www.linkedin.com/in/sheetalj-kalpa/",
    },
  ];

const AdvisoryTeamsData: {
  name: string;
  role: string;
  position?: string;
  bio: string;
  imgSrc: string;
  linkedinUrl: string;
}[] = [
    {
      name: "Dr. Meera Kanhouwa",
      role: "Health Data Advisor",
      position: "Chief Clinical Innovation Officer, Booz Allen Hamilton",
      bio: "Medical Doctor & US Army Veteran with extensive experience in healthcare cloud, data and digital transformation",
      imgSrc: "/images/AboutUs/Meera.jpg",
      linkedinUrl: "https://www.linkedin.com/in/meerakanhouwa/",
    },
    {
      name: "Dr. Greg Licholai",
      role: "Strategic Advisor",
      position: "Chief Strategy Officer, Syneos Health",
      bio: "Combines clinical expertise, strategic vision, and real-world experience to shape future-facing clinical innovation",
      imgSrc: "/images/AboutUs/Greg.jpg",
      linkedinUrl: "https://www.linkedin.com/in/greg-licholai-99124a5/",
    },
    {
      name: "Dr. Kashinath Yadalam",
      role: "Medical Advisor",
      position: "Owner, Lake Charles Clinical Trials",
      bio: "Brings over 40 years of experience in psychiatry, neuroscience, and clinical trial operations",
      imgSrc: "/images/AboutUs/Kashinath.jpg",
      linkedinUrl: "https://www.linkedin.com/in/kashinath-yadalam-4b983630/",
    },
    {
      name: "Tracy Harman Blumenfeld",
      role: "Clinical Operations Advisor",
      position: "CEO, RapidTrials",
      bio: "30+ years of experience in clinical research, trial talent management and workforce solutions",
      imgSrc: "/images/AboutUs/Tracy.jpeg",
      linkedinUrl: "https://www.linkedin.com/in/tracyharmonblumenfeld/",
    },
  ];

const AboutUs: FC = () => {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  return (
    <section className="relative">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 pt-14">
        <div className="grid mb-4">
          <h2 className="flex justify-center text-3xl lg:text-4xl font-semibold text-website-100 dark:text-white">
            Meet Our Team
          </h2>
          <p className="text-sm leading-relaxed text-website-400 w-full md:w-[90%] lg:w-[60%] mx-auto mt-4 mb-8 text-center">
            We are driven by our mission to build an intelligent clinical-development platform where human teams, AI agents, and unified clinical data work together in a secure collaborative layer that accelerates every phase of a trial from protocol design to patient outcomes.
          </p>
        </div>

        {/* Leadership Section */}
        <div className="flex flex-col gap-6 md:gap-10 lg:gap-20 pb-8 w-full">
          <div className="w-full">
            <h2 className="flex justify-center text-xl lg:text-2xl font-semibold text-website-100 dark:text-white whitespace-nowrap">
              Leadership Team
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 mb-16">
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
          <div className="w-full">
            <h2 className="flex justify-center text-xl lg:text-2xl font-semibold text-website-100 dark:text-white whitespace-nowrap">
              Advisory Board
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 mb-16">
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