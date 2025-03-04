"use client";
import Slider from "react-slick";
import React from "react";
import Image from "next/image";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { PartnerData } from "@/app/api/data";

const OurPartner = () => {
  const settings = {
    dots: false,
    infinite: true,
    slidesToShow: 2,
    slidesToScroll: 1,
    arrows: false,
    autoplay: true,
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
          slidesToShow: 2,
        },
      },
      {
        breakpoint: 450,
        settings: {
          slidesToShow: 1,
        },
      },
    ],
  };

  return (
    <section className="bg-primary/15">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md">
        <div className="text-center mb-14">
          <h2 className="text-3xl lg:text-5xl font-semibold text-black dark:text-white lg:max-w-60% mx-auto flex justify-center items-center">
            Our <span style={{ color: "#309ce1" }}>Partners</span>
          </h2>
        </div>
        <Slider {...settings}>
          {PartnerData.map((items, i) => (
            <div key={i}>
              <div className="m-3 py-14 my-10 text-center box-shadow-card partner-slider-card">
                <h4 className="text-lg font-normal text-black dark:text-white pt-4 pb-2">
                  {items.description}
                </h4>
                <div className="mt-4">
                  {items.imgSrc && (
                    <Image
                      src={items.imgSrc}
                      alt={`${items.imgSrc} logo`}
                      width={173}
                      height={52}
                      className="mx-auto"
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
};

export default OurPartner;
