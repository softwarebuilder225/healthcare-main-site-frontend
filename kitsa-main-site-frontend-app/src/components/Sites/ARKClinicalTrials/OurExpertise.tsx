"use client";

import Image from "next/image";

const ARKOurExpertise = () => {
  // Array of expertise cards data
  const expertiseCards = [
    {
      imgSrc: "/images/Sites/export-1.png",
      title: "Trial Site Setup",
      description: "Infrastructure, compliance, and beyond.",
    },
    {
      imgSrc: "/images/Sites/export-2.png",
      title: "Training & Support",
      description: "Tailored for your success.",
    },
    {
      imgSrc: "/images/Sites/export-3.png",
      title: "Trial Operations",
      description: "End-to-end support for smooth execution.",
    },
    {
      imgSrc: "/images/Sites/export-4.png",
      title: "Business Development",
      description: "Securing the right clinical trials for practice.",
    },
  ];

  return (
    <>
      <section className="relative px-0">
        <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md">
          <div className="text-center mb-14 mx-auto lg:max-w-60% px-6">
            <h2 className="text-2-5xl font-semibold text-black dark:text-white mx-auto hidden sm:block">
              Our Expertise
            </h2>
            <h2 className="text-2xl font-semibold text-black dark:text-white mx-auto block sm:hidden">
              Our Expertise
            </h2>
            <p className="text-gray-600 dark:text-gray-300 text-sm font-normal mb-3 mt-5">
              With over 625+ clinical trials worth of experience combined, our
              team of researchers and AI-powered tools are here to guide your
              journey.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 px-6">
            {expertiseCards.map((card, index) => (
              <div
                key={index}
                className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 h-40 flex flex-col"
                style={{
                  height: "158px",
                  padding: "24px 16px",
                  borderRadius: "8px",
                }}
              >
                <div className="text-2xl mb-3">
                  <Image
                    src={card.imgSrc}
                    alt={card.imgSrc}
                    width={40}
                    height={40}
                    className="max-w-full object-contain"
                  />
                </div>
                <h3 className="text-base font-medium mb-1">{card.title}</h3>
                <p className="text-gray-600 dark:text-gray-300 text-xs">
                  {card.description}
                </p>
              </div>
            ))}
          </div>
          {/* Button for small screens - appears below text items */}
          <div className="flex justify-center sm:hidden order-3 mt-8">
            <button
              className="bg-primary text-white hover:bg-primary/15 hover:text-primary font-normal text-base rounded-3xl transition-colors duration-300 w-[124px] h-10 flex items-center justify-center"
              style={{
                fontSize: "1rem",
                lineHeight: "1",
                paddingTop: "2px",
              }}
            >
              Contact Us
            </button>
          </div>
        </div>
      </section>
    </>
  );
};

export default ARKOurExpertise;
