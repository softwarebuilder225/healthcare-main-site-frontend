"use client";

import { Icon } from "@iconify/react";
import { useState } from "react";

const ClinicalTrialRecruitment = () => {
  const [activeItem, setActiveItem] = useState(0);

  const features = [
    {
      title: "Superior Contextual Understanding of Medical Data",
      description:
        "Seeker comprehends complex medical terms, unstructured patient records, and intricate trial criteria, ensuring accurate patient identification and eligibility matching.",
    },
    {
      title: "High Precision and Recall in Patient-Trial Matching",
      description:
        "Seeker reduces false matches and enhances patient-trial accuracy, leading to higher enrollment rates and faster, more efficient clinical trial timelines.",
    },
    {
      title: "Tailored for Clinical Trial Protocols",
      description:
        "Trained on trial protocols and historical data, Seeker is contextually aware of protocol requirements and patient characteristics, improving matching precision.",
    },
    {
      title: "Continuous Learning and Improvement",
      description:
        "Seeker continuously learns from trial data and feedback loops, staying aligned with AI advancements and ensuring optimal performance in healthcare.",
    },
    {
      title: "Scalable and Efficient at the Enterprise Level",
      description:
        "Kitsa's solution processes millions of patient records and trial criteria simultaneously, providing unmatched scalability for global clinical trial operations.",
    },
  ];

  return (
    <section className="pb-4 pt-12 sm:py-16">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md">
        <div className="flex flex-col md:flex-row px-4">
          <div className="w-full md:w-4/12 lg:w-5/12 p-0 sm:p-4 order-first">
            <h3 className="text-h3 font-semibold text-mid dark:text-white mb-8 text-center sm:text-start">
              How <span className="text-primary">Kitsa Seeker</span> Redefines
              Clinical Trial Recruitment
            </h3>
            <div className="flex justify-start hidden sm:block">
              <button
                className="bg-primary text-white hover:bg-primary/15 hover:text-primary font-normal text-base rounded-lg transition-colors duration-300 w-[124px] h-10 flex items-center justify-center"
                style={{
                  fontSize: "1rem",
                  lineHeight: "1",
                }}
              >
                Contact Us
              </button>
            </div>
          </div>
          <div className="w-full md:w-8/12 lg:w-7/12">
            {features.map((feature, index) => (
              <div
                key={index}
                className="border-b border-gray-200 dark:border-gray-700 p-0 sm:pb-4"
              >
                <div
                  className="flex items-center p-4 cursor-pointer"
                  onClick={() =>
                    setActiveItem(activeItem === index ? -1 : index)
                  }
                >
                  <h3
                    className={`text-body-lg font-bold ${
                      activeItem === index ? "text-primary" : "text-mid"
                    }`}
                  >
                    {feature.title}
                  </h3>
                  <Icon
                    icon={
                      activeItem === index
                        ? "fa6-solid:chevron-up"
                        : "fa6-solid:chevron-down"
                    }
                    className="ml-auto text-primary"
                    width="16"
                    height="16"
                  />
                </div>

                {activeItem === index && (
                  <div className="p-4 pt-0">
                    <p className="text-body-lg text-mid">
                      {feature.description}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-center block sm:hidden order-last mt-4">
            <button
              className="bg-primary text-white hover:bg-primary/15 hover:text-primary font-normal text-base rounded-lg transition-colors duration-300 w-[124px] h-10 flex items-center justify-center"
              style={{
                fontSize: "1rem",
                lineHeight: "1",
              }}
            >
              Contact Us
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ClinicalTrialRecruitment;
