"use client";
import { useRef } from "react";
import Slider from "react-slick";
import type { Settings } from "react-slick";
import Image from "next/image";
import { Icon } from "@iconify/react";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { Site } from "@/types/sites/site-finder";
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
    swipe: true,
    swipeToSlide: true,
    centerMode: false,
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
      name: "Clinical Research Philadelphia",
      address: "Philadelphia, Pennsylvania, 19114, United States",
      imgSrc: "/images/FeaturedSites/sites-1.png",
      stats: {
        currentlyRecruiting: 15,
        sponsorRelationships: 18,
        conditions: 37,
        totalTrials: 75,
      },
    },
    {
      id: 2,
      name: "Care United Research",
      address:
        "Forney, Texas, 75126, United States",
      imgSrc: "/images/FeaturedSites/sites-1.png",
      stats: {
        currentlyRecruiting: 3,
        sponsorRelationships: 13,
        conditions: 18,
        totalTrials: 12,
      },
    },
    {
      id: 3,
      name: "Omega Research Group",
      address: "Orlando, Florida, 32810, United States",
      imgSrc: "/images/FeaturedSites/sites-1.png",
      stats: {
        currentlyRecruiting: 13,
        sponsorRelationships: 69,
        conditions: 78,
        totalTrials: 111,
      },
    },
    {
      id: 4,
      name: "Arizona Kidney Disease & Hypertension Centers",
      address: "Phoenix, Arizona, 85012, United States",
      imgSrc: "/images/FeaturedSites/sites-1.png",
      stats: {
        currentlyRecruiting: 3,
        sponsorRelationships: 25,
        conditions: 47,
        totalTrials: 26,
      },
    },
  ];

  return (
    <section id="featured-sites-section" className="py-8 md:py-16">
      <div className="container mx-auto px-4">
        <div className="mb-10 flex justify-between items-center">
          <div>
            <h2 className="text-h2 font-bold text-primary dark:text-white text-center hidden sm:block">
              Featured Sites
            </h2>
            <h3 className="text-28 font-semibold text-primary dark:text-white mb-5 block sm:hidden">
              Featured Sites
            </h3>
            <p className="text-body font-normal text-primary dark:text-white/50 mt-4 text-center hidden sm:block">
              Discover top-performing research facilities in your area
            </p>
            <p className="text-body-sm font-normal text-primary dark:text-white/50 block sm:hidden">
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
              <Icon icon="material-symbols:keyboard-arrow-left" width="24" height="24" />
            </button>
            <button
              onClick={goToNext}
              className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
              aria-label="Next slide"
            >
              <Icon icon="material-symbols:keyboard-arrow-right" width="24" height="24" />
            </button>
          </div>
        </div>

        <div className="mx-auto">
          <Slider ref={sliderRef} {...settings} className="featured-sites-slider">
            {sites.map((site) => (
              <div key={site.id} className="h-full">
                <Link href={`/sites`} className="block h-full">
                  <div className="bg-white overflow-hidden border border-secondary-50 rounded-lg hover:shadow-lg transition-shadow duration-300 cursor-pointer h-full flex flex-col mx-1">
                    <div
                      className="relative w-full"
                      style={{ height: "170px" }}
                    >
                      <Image
                        src={site.imgSrc}
                        alt={site.name}
                        fill
                        style={{ objectFit: "cover" }}
                      />
                    </div>
                    <div className="p-6 flex flex-col flex-grow"> {/* Use p-6 instead of inline style */}
                      <h3 className="text-xl font-semibold text-gray-800 mb-1">
                        {site.name}
                      </h3>
                      <div className="flex items-start mb-2">
                        <Icon icon="material-symbols:location-on-rounded" width="16" height="16" color="#4b5563" />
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
