"use client";
import Slider from "react-slick";
import React from "react";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { PartnerData } from "@/app/(site)/data";

const OurPartner = () => {
  const settings = {
    dots: false,
    infinite: false,
    slidesToShow: 2,
    slidesToScroll: 1,
    arrows: false,
    autoplay: false,
    speed: 500,
    cssEase: "linear",
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 2,
        },
      },
      {
        breakpoint: 800,
        settings: {
          slidesToShow: 1,
        },
      },
    ],
  };

  return (
    <section className="bg-primary/15 pb-4 pt-12 sm:py-16">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md">
        <div className="text-center mb-8">
          <h2 className="text-h2 font-semibold text-mid dark:text-white hidden sm:block">
            Our&nbsp;<span className="text-primary">Partners</span>
          </h2>
          <h3 className="text-28 font-semibold text-mid dark:text-white block sm:hidden">
            Our&nbsp;<span className="text-primary">Partners</span>
          </h3>
        </div>
        <div className="mb-12 hidden sm:block">
          <Slider {...settings}>
            {PartnerData.map((items, i) => (
              <div key={i}>
                <div
                  className="box-shadow-card relative flex flex-col"
                  style={{
                    width: "580px",
                    height: "218px",
                    backgroundColor: "white",
                    borderRadius: "16px",
                    boxShadow: "none",
                  }}
                >
                  <div className="flex-1">
                    <h5 className="text-body-lg font-bold text-high-light dark:text-white">
                      {items.title}
                    </h5>
                    <h5 className="text-body font-normal text-mid-light dark:text-white pt-2">
                      {items.description}
                    </h5>
                  </div>
                  <div className="mt-auto w-full flex justify-end">
                    {items.imgSrc && (
                      <img
                        src={items.imgSrc}
                        alt={`${
                          items?.imgSrc?.split("/")?.pop()?.split(".")[0]
                        } logo`}
                        className="w-auto h-auto max-w-[133px] max-h-[33px]"
                      />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </Slider>
        </div>
        <div className="block sm:hidden">
          {PartnerData.map((items, i) => (
            <div key={i} className="mb-8">
              {" "}
              {/* Added larger bottom margin here */}
              <div
                className="p-4 py-8 box-shadow-card partner-slider-card relative flex flex-col"
                style={{ height: "218px", paddingBottom: "8px" }}
              >
                <div className="flex-1">
                  <h4 className="text-body font-bold text-high-light dark:text-white">
                    {items.title}
                  </h4>
                  <h5 className="text-body font-normal text-mid-light dark:text-white pt-2">
                    {items.description}
                  </h5>
                </div>
                <div className="mt-auto w-full flex justify-end">
                  {items.imgSrc && (
                    <img
                      src={items.imgSrc}
                      alt={`${
                        items?.imgSrc?.split("/")?.pop()?.split(".")[0]
                      } logo`}
                      className="w-auto h-auto max-w-[133px] max-h-[33px]"
                      style={{ alignSelf: "flex-end" }}
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OurPartner;
