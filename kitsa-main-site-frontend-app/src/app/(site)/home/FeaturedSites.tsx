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
      imgSrc: "/images/FeaturedSites/philadelphia.png",
      link: "/s/clinical-resear-philadelph-pennsylvania-f7b195",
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
      address: "Forney, Texas, 75126, United States",
      imgSrc: "/images/FeaturedSites/care_united.png",
      link: "/s/care-united-res-forney-texas-d26c7d",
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
      imgSrc: "/images/FeaturedSites/omega.png",
      link: "/s/omega-research-orlando-florida-30c1e3",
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
      imgSrc: "/images/FeaturedSites/arizona.png",
      link: "/s/arizona-kidney-phoenix-arizona-384e3b",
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
            <h2 className="text-h2 font-semibold text-website-100 dark:text-white hidden sm:block">
              Featured Sites
            </h2>
            <h3 className="text-28 font-semibold text-website-100 dark:text-white mb-5 block sm:hidden">
              Featured Sites
            </h3>
            <p className="text-body font-normal text-website-800 dark:text-white/50 mt-4 text-center hidden sm:block">
              Discover top-performing research facilities in your area
            </p>
            <p className="text-body-sm font-normal text-website-800 dark:text-white/50 block sm:hidden">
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
              <Icon
                icon="material-symbols:keyboard-arrow-left"
                width="24"
                height="24"
              />
            </button>
            <button
              onClick={goToNext}
              className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
              aria-label="Next slide"
            >
              <Icon
                icon="material-symbols:keyboard-arrow-right"
                width="24"
                height="24"
              />
            </button>
          </div>
        </div>

        <div className="mx-auto">
          <Slider
            ref={sliderRef}
            {...settings}
            className="featured-sites-slider"
          >
            {sites.map((site) => (
              <div key={site.id} className="h-full">
                <Link href={site.link} className="block h-full pb-2">
                  <div className="bg-white overflow-hidden border border-[#F5F5F5] rounded-[12px] shadow-sm transition-shadow duration-300 cursor-pointer h-full flex flex-col mx-1 p-2">
                    <div
                      className="relative w-full"
                      style={{ height: "170px" }}
                    >
                      <Image
                        src={site.imgSrc}
                        alt={site.name}
                        fill
                        style={{ objectFit: "cover", borderRadius: "8px" }}
                      />
                    </div>
                    <div className="p-2 flex flex-col flex-grow justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-website-100 mb-1">
                          {site.name}
                        </h3>
                        <div className="flex items-start mb-2">
                          <p className="text-xs text-website-800 line-clamp-2">
                            {site.address}
                          </p>
                        </div>
                      </div>
                      <div className="mt-1 flex flex-col gap-2">
                        {/* Stats section with divider lines between items */}
                        <div className="flex items-center justify-between py-2 pl-2 pr-3 bg-[#F6F6F6] rounded-[8px]">
                          <div className="flex items-center">
                            <div
                              className="mr-2"
                              style={{
                                width: "24px",
                                height: "24px",
                                flexShrink: 0,
                              }}
                            >
                              <Image
                                src="/images/FeaturedSites/person.svg"
                                alt="Currently Recruiting"
                                width={24}
                                height={24}
                              />
                            </div>
                            <span className="text-sm text-website-800">
                              Currently Recruiting
                            </span>
                          </div>
                          <span className="text-md font-semibold text-website-100">
                            {site.stats.currentlyRecruiting}
                          </span>
                        </div>

                        <div className="flex items-center justify-between py-2 pl-2 pr-3 bg-[#F6F6F6] rounded-[8px]">
                          <div className="flex items-center">
                            <div
                              className="mr-2"
                              style={{
                                width: "24px",
                                height: "24px",
                                flexShrink: 0,
                              }}
                            >
                              <Image
                                src="/images/FeaturedSites/trophy.svg"
                                alt="Sponsor Relationships"
                                width={24}
                                height={24}
                              />
                            </div>
                            <span className="text-sm text-website-800">
                              Sponsor Relationships
                            </span>
                          </div>
                          <span className="text-md font-semibold text-website-100">
                            {site.stats.sponsorRelationships}
                          </span>
                        </div>

                        <div className="flex items-center justify-between py-2 pl-2 pr-3 bg-[#F6F6F6] rounded-[8px]">
                          <div className="flex items-center">
                            <div
                              className="mr-2"
                              style={{
                                width: "24px",
                                height: "24px",
                                flexShrink: 0,
                              }}
                            >
                              <Image
                                src="/images/FeaturedSites/list.svg"
                                alt="Conditions"
                                width={24}
                                height={24}
                              />
                            </div>
                            <span className="text-sm text-website-800">
                              Conditions
                            </span>
                          </div>
                          <span className="text-md font-semibold text-website-100">
                            {site.stats.conditions}
                          </span>
                        </div>

                        <div className="flex items-center justify-between py-2 pl-2 pr-3 bg-[#F6F6F6] rounded-[8px]">
                          <div className="flex items-center">
                            <div
                              className="mr-2"
                              style={{
                                width: "24px",
                                height: "24px",
                                flexShrink: 0,
                              }}
                            >
                              <Image
                                src="/images/FeaturedSites/clock.svg"
                                alt="Total Trials"
                                width={24}
                                height={24}
                              />
                            </div>
                            <span className="text-sm text-website-800">
                              Total Trials
                            </span>
                          </div>
                          <span className="text-md font-semibold text-website-100">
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
