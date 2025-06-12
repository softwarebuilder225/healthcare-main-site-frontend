import React, { FC } from "react";
import { Metadata } from "next";

const LeadershipTeamsData: {
  name: string;
  role: string;
  bio: string;
  imgSrc: string;
}[] = [
    {
      name: "Ajay Nyamati",
      role: "Co-Founder & CEO",
      bio: "With more than 2 decades of Sales & Strategy in global companies,  Ajay has spent 10+ years in the Digital Health space across payors, providers and pharma. Before co-founding Kitsa, he was the business leader for clinical trials solutions in Amazon Web Services.",
      imgSrc: "/images/AboutUs/Ajay.png",
    },
    {
      name: "Rohit Banga",
      role: "Co-founder & CTO",
      bio: "Rohit is an experienced entrepreneur who led his own CRO and has over 18 years of experience in clinical trial research. Before co-founding Kitsa, he was a Clinical Trials products and consulting leader in Amazon Web Services.",
      imgSrc: "/images/AboutUs/Rohit.png",
    },
    {
      name: "Deepak Behera",
      role: "Chief Medical Officer",
      bio: "Physician-scientist with over 20 years of research experience in Radiopharmaceuticals. Co-founder of Adaptive Research which is bringing clinical research closer to community practices. Director, Molecular Imaging Society of India.",
      imgSrc: "/images/AboutUs/Deepak.png",
    },
  ];

const AdvosoryTeamsData: {
  name: string;
  role: string;
  bio: string;
  imgSrc: string;
}[] = [
    {
      name: "Tracy Harman Blumenfeld",
      role: "Co-Founder, President & CEO @ RapidTrials",
      bio: "30+ years of advisory services to life science companies, PE & providers in designing and running clinical trials. Held board positions in AAHRPP, NAMSA, MHPHOPE and other prominent healthcare associations.",
      imgSrc: "/images/AboutUs/Tracy.png",
    },
    {
      name: "Kashinath Yadalam",
      role: "Owner @ Lake Charles Clinical Trials",
      bio: "Distinguished life fellow of the American Psychiatric Association. 40 years of experience in psychiatry & neuroscience. Conducted over 500 trials for various psychiatric and neurological disorders.",
      imgSrc: "/images/AboutUs/Kashinath.png",
    },
  ];

export const metadata: Metadata = {
  title: "Kitsa",
  description: "Meet the Kitsa team. Learn about our experienced leadership and advisory teams bringing decades of expertise in clinical trials, digital health, and medical research to advance patient-trial matching.",
  keywords: [
    "Meet Our Team",
    "Leadership",
    "Ajay Nyamati",
    "Rohit Banga",
    "Advisory",
    "Tracy Harman Blumenfeld",
    "Kashinath Yadalam",
    "Deepak Behera",
  ],
  openGraph: {
    url: "https://kitsa.com",
    type: "website",
    title: "Kitsa",
    description: "Meet the Kitsa team. Learn about our experienced leadership and advisory teams bringing decades of expertise in clinical trials, digital health, and medical research to advance patient-trial matching.",
    images: [],
  },
  alternates: {
    canonical: "https://kitsa.com",
  },
};

const AboutUs: FC = () => {
  return (
    <section className="relative">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md px-4 mt-14">
        <div className="grid justify-center items-center mb-12">
          <h2 className="text-3xl lg:text-5xl font-semibold text-high dark:text-white text-center">
            Meet <span className="text-brand">Our Team</span>
          </h2>
        </div>
        <div className="flex flex-col gap-6 md:gap-10 lg:gap-20 pb-8 w-full">
          <div className="flex items-center w-full">
            <h2 className="text-xl lg:text-2xl font-semibold text-brand dark:text-white whitespace-nowrap">
              Leadership
            </h2>
            <div className="ml-32 h-0.5 bg-primary w-24 sm:w-32 md:w-40"></div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-6 md:gap-10 lg:gap-20 pb-8">
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 lg:gap-20">
            {LeadershipTeamsData?.map((item, index) => (
              <div
                key={index}
                className="w-full flex flex-col sm:grid sm:grid-cols-12 gap-0 md:gap-1"
              >
                <div className="w-full sm:col-span-4 lg:col-span-5 flex items-start justify-center sm:justify-start pr-2 mb-4 sm:mb-0">
                  <div className="w-auto overflow-hidden rounded-lg">
                    <img
                      src={item.imgSrc}
                      alt={item.name}
                      className="w-auto h-auto max-w-full max-h-[251px] rounded-lg"
                    />
                  </div>
                </div>
                <div className="w-full sm:col-span-8 lg:col-span-7 flex flex-col justify-center items-center text-center">
                  <h2 className="text-xl lg:text-2xl font-semibold text-high dark:text-white">
                    {item.name}
                  </h2>
                  <p className="text-brand text-base font-normal mb-3">
                    {item.role}
                  </p>
                  <p className="text-high dark:text-white md:text-base font-normal mb-10 mt-2 text-start">
                    {item.bio}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-6 md:gap-10 lg:gap-20 pb-8 w-full">
          <div className="flex items-center w-full">
            <h2 className="text-xl lg:text-2xl font-semibold text-brand dark:text-white whitespace-nowrap">
              Advisory
            </h2>
            <div className="ml-36 h-0.5 bg-primary w-24 sm:w-32 md:w-40"></div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-6 md:gap-10 lg:gap-20 pb-16">
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 lg:gap-20">
            {AdvosoryTeamsData?.map((item, index) => (
              <div
                key={index}
                className="w-full flex flex-col sm:grid sm:grid-cols-12 gap-0 md:gap-1"
              >
                <div className="w-full sm:col-span-4 lg:col-span-5 flex items-start justify-center sm:justify-start pr-2 mb-4 sm:mb-0">
                  <div className="w-auto overflow-hidden rounded-lg">
                    <img
                      src={item.imgSrc}
                      alt={item.name}
                      className="w-auto h-auto max-w-full max-h-[251px] rounded-lg"
                    />
                  </div>
                </div>
                <div className="w-full sm:col-span-8 lg:col-span-7 flex flex-col justify-center items-center text-center">
                  <h2 className="text-xl lg:text-2xl font-semibold text-high dark:text-white">
                    {item.name}
                  </h2>
                  <p className="text-brand text-base font-normal mb-3">
                    {item.role}
                  </p>
                  <p className="text-high dark:text-white md:text-base font-normal mb-10 mt-2 text-start">
                    {item.bio}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutUs;
