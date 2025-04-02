"use client";
import { useRef } from "react";
import Slider from "react-slick";
import Image from "next/image";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const FeaturedSites = () => {
  const settings = {
    dots: false,
    infinite: true,
    slidesToShow: 3,
    slidesToScroll: 1,
    arrows: false,
    autoplay: true,
    speed: 500,
    cssEase: "linear",
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 3,
        },
      },
      {
        breakpoint: 1080,
        settings: {
          slidesToShow: 2,
        },
      },
      {
        breakpoint: 720,
        settings: {
          slidesToShow: 1,
        },
      },
    ],
  };

  const sliderRef = useRef(null);

  const sites = [
    {
      id: 1,
      name: "Memorial Research Center",
      address: "123 Medical Drive, Boston, MA, 02129",
      imgSrc: "/images/FeaturedSites/sites-1.png",
      stats: {
        currentlyRecruiting: 5,
        sponsorRelationships: 12,
        conditions: 8,
        pastTrials: 24,
      },
    },
    {
      id: 2,
      name: "GSK Investigational Site",
      address:
        "Level 1, 2, 3, Luxor North, Bagmane Capital, Ashraya Layout, Garudachar Palya, Mahadevapura",
      imgSrc: "/images/FeaturedSites/sites-2.png",
      stats: {
        currentlyRecruiting: 1,
        sponsorRelationships: 3,
        conditions: 12,
        pastTrials: 54,
      },
    },
    {
      id: 3,
      name: "Cleveland Clinical Trials",
      address: "456 Innovation Way, Cleveland, OH, 44101",
      imgSrc: "/images/FeaturedSites/sites-3.png",
      stats: {
        currentlyRecruiting: 4,
        sponsorRelationships: 8,
        conditions: 6,
        pastTrials: 30,
      },
    },
    {
      id: 4,
      name: "Pioneer Clinical Research",
      address: "789 Discovery Rd, San Jose, CA, 94103",
      imgSrc: "/images/FeaturedSites/sites-4.png",
      stats: {
        currentlyRecruiting: 3,
        sponsorRelationships: 5,
        conditions: 10,
        pastTrials: 18,
      },
    },
  ];

  return (
    <section id="featured-sites-section" className="py-8 md:py-16">
      <div className="container mx-auto px-4">
        <div className="mb-10">
          <h2 className="text-h2 font-bold text-primary mb-2">
            Featured Sites
          </h2>
          <p className="text-secondary">
            Discover top-performing research facilities in your area
          </p>
        </div>
        <div className="mx-auto md:mx-8">
          <Slider ref={sliderRef} {...settings}>
            {sites.map((site) => (
              <div key={site.id} className="px-3">
                <div
                  className="bg-white overflow-hidden border border-gray-200"
                  style={{
                    height: "430px",
                    maxWidth: "364px", // Changed from width: "364px" to maxWidth: "430px"
                    borderRadius: "8px",
                    margin: "0 auto",
                  }}
                >
                  <div
                    className="relative"
                    style={{ height: "170px", width: "100%" }} // Changed from width: "364px" to width: "100%"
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
                    <div className="flex items-start mb-3">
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

                    <div className="space-y-2 mt-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <svg
                            className="w-4 h-4 text-blue-500 mr-2"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                              clipRule="evenodd"
                            />
                          </svg>
                          <span className="text-sm text-gray-600">
                            Currently Recruiting
                          </span>
                        </div>
                        <span className="text-sm font-semibold text-gray-800">
                          {site.stats.currentlyRecruiting}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <svg
                            className="w-4 h-4 text-yellow-500 mr-2"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z"
                              clipRule="evenodd"
                            />
                          </svg>
                          <span className="text-sm text-gray-600">
                            Sponsor Relationships
                          </span>
                        </div>
                        <span className="text-sm font-semibold text-gray-800">
                          {site.stats.sponsorRelationships}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <svg
                            className="w-4 h-4 text-green-500 mr-2"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                            <path
                              fillRule="evenodd"
                              d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3z"
                              clipRule="evenodd"
                            />
                          </svg>
                          <span className="text-sm text-gray-600">
                            Conditions
                          </span>
                        </div>
                        <span className="text-sm font-semibold text-gray-800">
                          {site.stats.conditions}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <svg
                            className="w-4 h-4 text-purple-500 mr-2"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                              clipRule="evenodd"
                            />
                          </svg>
                          <span className="text-sm text-gray-600">
                            Past Trials
                          </span>
                        </div>
                        <span className="text-sm font-semibold text-gray-800">
                          {site.stats.pastTrials}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </Slider>
        </div>
      </div>
    </section>
  );
};

export default FeaturedSites;
