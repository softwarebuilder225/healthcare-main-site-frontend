"use client";
import { useRef } from "react";
import Slider from "react-slick";
import type { Settings } from "react-slick";
import Image from "next/image";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { Site } from "@/types/sitefinder";
import Link from "next/link";

const FeaturedSites = () => {
  const settings: Settings = {
    dots: false,
    infinite: true,
    slidesToShow: 4,
    slidesToScroll: 1,
    arrows: false,
    autoplay: true,
    speed: 500,
    cssEase: "linear",
    responsive: [
      {
        breakpoint: 1400,
        settings: {
          slidesToShow: 4,
        },
      },
      {
        breakpoint: 1300,
        settings: {
          slidesToShow: 3,
        },
      },
      {
        breakpoint: 980,
        settings: {
          slidesToShow: 2,
        },
      },
      {
        breakpoint: 500,
        settings: {
          slidesToShow: 1,
        },
      },
    ],
  };

  const sliderRef = useRef<Slider | null>(null);

  // Add navigation functions
  const goToPrevious = (): void => {
    if (sliderRef.current) {
      sliderRef.current.slickPrev();
    }
  };

  const goToNext = (): void => {
    if (sliderRef.current) {
      sliderRef.current.slickNext();
    }
  };

  const sites: Site[] = [
    {
      id: 1,
      name: "Memorial Research Center",
      address: "123 Medical Drive, Boston, MA, 02129",
      imgSrc: "/images/FeaturedSites/sites-1.png",
      stats: {
        currentlyRecruiting: 5,
        sponsorRelationships: 12,
        conditions: 8,
        totalTrials: 24,
      },
    },
    {
      id: 2,
      name: "GSK Investigational Site",
      address:
        "Level 1, 2, 3, Luxor North, Bagmane Capital, Ashraya Layout, Garudachar Palya, Mahadevapura",
      imgSrc: "/images/FeaturedSites/sites-1.png",
      stats: {
        currentlyRecruiting: 1,
        sponsorRelationships: 3,
        conditions: 12,
        totalTrials: 54,
      },
    },
    {
      id: 3,
      name: "Cleveland Clinical Trials",
      address: "456 Innovation Way, Cleveland, OH, 44101",
      imgSrc: "/images/FeaturedSites/sites-1.png",
      stats: {
        currentlyRecruiting: 4,
        sponsorRelationships: 8,
        conditions: 6,
        totalTrials: 30,
      },
    },
    {
      id: 4,
      name: "Pioneer Clinical Research",
      address: "789 Discovery Rd, San Jose, CA, 94103",
      imgSrc: "/images/FeaturedSites/sites-1.png",
      stats: {
        currentlyRecruiting: 3,
        sponsorRelationships: 5,
        conditions: 10,
        totalTrials: 18,
      },
    },
  ];

  return (
    <section id="featured-sites-section" className="py-8 md:py-16">
      <div className="container mx-auto px-4">
        <div className="mb-10 flex justify-between items-center">
          <div>
            <h2 className="text-h2 font-bold text-primary mb-2">
              Featured Sites
            </h2>
            <p className="text-secondary">
              Discover top-performing research facilities in your area
            </p>
          </div>

          {/* Navigation Buttons */}
          <div className="flex space-x-2">
            <button
              onClick={goToPrevious}
              className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
              aria-label="Previous slide"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M15 19L8 12L15 5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              onClick={goToNext}
              className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
              aria-label="Next slide"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M9 5L16 12L9 19"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>

        <div className="mx-auto">
          <Slider ref={sliderRef} {...settings}>
            {sites.map((site) => (
              <div key={site.id}>
                <Link href={`/sites/${site.id}`} className="block">
                  <div
                    className="bg-white overflow-hidden border border-secondary-50 rounded-lg hover:shadow-lg transition-shadow duration-300 cursor-pointer"
                    style={{
                      minHeight: "434px",
                      maxWidth: "364px",
                      borderRadius: "8px",
                      margin: "0 auto",
                    }}
                  >
                    <div
                      className="relative"
                      style={{ height: "170px", width: "100%" }}
                    >
                      <Image
                        src={site.imgSrc}
                        alt={site.name}
                        fill
                        style={{ objectFit: "cover" }}
                      />
                    </div>
                    <div style={{ padding: "24px" }} className="flex flex-col">
                      <h3 className="text-xl font-semibold text-gray-800 mb-1">
                        {site.name}
                      </h3>
                      <div className="flex items-start mb-2">
                        <svg
                          className="w-4 h-4 text-gray-500 mt-0.5 mr-1 flex-shrink-0"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            fillRule="evenodd"
                            d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                            clipRule="evenodd"
                          ></path>
                        </svg>
                        <p className="text-xs text-gray-600 line-clamp-2">
                          {site.address}
                        </p>
                      </div>

                      <div className="mt-1">
                        {/* Stats section with divider lines between items */}
                        <div className="flex items-center justify-between py-2">
                          <div className="flex items-center">
                            <div
                              className="mr-2"
                              style={{
                                width: "16px",
                                height: "16px",
                                flexShrink: 0,
                              }}
                            >
                              <Image
                                src="/images/FeaturedSites/recruiting_icon.png"
                                alt="Currently Recruiting"
                                width={16}
                                height={16}
                                style={{ width: "16px", height: "16px" }}
                              />
                            </div>
                            <span className="text-sm text-gray-600">
                              Currently Recruiting
                            </span>
                          </div>
                          <span className="text-sm font-semibold text-gray-800">
                            {site.stats.currentlyRecruiting}
                          </span>
                        </div>

                        <div className="border-t border-secondary-50"></div>

                        <div className="flex items-center justify-between py-2">
                          <div className="flex items-center">
                            <div
                              className="mr-2"
                              style={{
                                width: "16px",
                                height: "16px",
                                flexShrink: 0,
                              }}
                            >
                              <Image
                                src="/images/FeaturedSites/sponsor_relationship_icon.png"
                                alt="Sponsor Relationships"
                                width={16}
                                height={16}
                                style={{ width: "16px", height: "16px" }}
                              />
                            </div>
                            <span className="text-sm text-gray-600">
                              Sponsor Relationships
                            </span>
                          </div>
                          <span className="text-sm font-semibold text-gray-800">
                            {site.stats.sponsorRelationships}
                          </span>
                        </div>

                        <div className="border-t border-secondary-50"></div>

                        <div className="flex items-center justify-between py-2">
                          <div className="flex items-center">
                            <div
                              className="mr-2"
                              style={{
                                width: "16px",
                                height: "16px",
                                flexShrink: 0,
                              }}
                            >
                              <Image
                                src="/images/FeaturedSites/condition_icon.png"
                                alt="Conditions"
                                width={16}
                                height={16}
                                style={{ width: "16px", height: "16px" }}
                              />
                            </div>
                            <span className="text-sm text-gray-600">
                              Conditions
                            </span>
                          </div>
                          <span className="text-sm font-semibold text-gray-800">
                            {site.stats.conditions}
                          </span>
                        </div>

                        <div className="border-t border-secondary-50"></div>

                        <div className="flex items-center justify-between py-2">
                          <div className="flex items-center">
                            <div
                              className="mr-2"
                              style={{
                                width: "16px",
                                height: "16px",
                                flexShrink: 0,
                              }}
                            >
                              <Image
                                src="/images/FeaturedSites/past_trials_icon.png"
                                alt="Total Trials"
                                width={16}
                                height={16}
                                style={{ width: "16px", height: "16px" }}
                              />
                            </div>
                            <span className="text-sm text-gray-600">
                              Total Trials
                            </span>
                          </div>
                          <span className="text-sm font-semibold text-gray-800">
                            {site.stats.totalTrials}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </Slider>
        </div>
      </div>
    </section>
  );
};

export default FeaturedSites;
