"use client";

import { useRef } from "react";
import Slider from "react-slick";
import Image from "next/image";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// Custom arrow component types
interface ArrowProps {
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

// Custom arrow components
function NextArrow(props: ArrowProps) {
  const { className, style, onClick } = props;
  return (
    <div
      className={className}
      style={{ ...style, display: "block", background: "transparent" }}
      onClick={onClick}
    />
  );
}

function PrevArrow(props: ArrowProps) {
  const { className, style, onClick } = props;
  return (
    <div
      className={className}
      style={{ ...style, display: "block", background: "transparent" }}
      onClick={onClick}
    />
  );
}

interface SiteImage {
  id: number;
  imgSrc: string;
}

const SiteSolutions = () => {
  const settings = {
    dots: true,
    infinite: true,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: true,
    autoplay: false,
    speed: 500,
    cssEase: "linear",
    // Add custom arrow components
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
  };

  const sliderRef = useRef<Slider | null>(null);

  const sites: SiteImage[] = [
    {
      id: 1,
      imgSrc: "/images/Sites/site-image-1.png",
    },
    {
      id: 2,
      imgSrc: "/images/Sites/site-image-2.png",
    },
  ];

  return (
    <>
      <section className="relative sm:py-16" id="site-solutions">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-4 sm:mb-14 mx-auto lg:max-w-60% px-6">
            <h2 className="text-[40px] leading-[1.3] font-bold text-primary mb-2 hidden sm:block">
              Site Solutions
            </h2>
            <h3 className="text-[28px] leading-[1.3] font-semibold text-primary mb-2 block sm:hidden">
              Site Solutions
            </h3>
            <p className="text-base text-secondary hidden sm:block">
              Explore our powerful tools designed specifically for clinical
              trial sites
            </p>
            <p className="text-sm font-normal text-primary block sm:hidden">
              Explore our powerful tools designed specifically for clinical
              trial sites
            </p>
          </div>

          <div className="flex flex-col md:flex-row px-6 gap-8">
            {/* Left section - bullet points - now with vertical centering */}
            <div className="md:w-1/2 flex flex-col justify-center">
              <h4 className="text-2xl leading-[1.4] font-semibold text-[#0057c2] mb-8">
                Streamlined Site Management
              </h4>

              <ul className="space-y-4">
                <li className="flex items-start">
                  <div className="h-3 w-3 rounded-full bg-brand flex-shrink-0 mt-1"></div>
                  <span className="ml-3 text-label font-medium text-primary">
                    Update your Kitsa listing with pre-populated fields
                  </span>
                </li>

                <li className="flex items-start">
                  <div className="h-3 w-3 rounded-full bg-brand flex-shrink-0 mt-1"></div>
                  <span className="ml-3 text-label font-medium text-primary">
                    Add photos, equipment, and study details
                  </span>
                </li>

                <li className="flex items-start">
                  <div className="h-3 w-3 rounded-full bg-brand flex-shrink-0 mt-1"></div>
                  <span className="ml-3 text-label font-medium text-primary">
                    Control information sharing based on CDA status
                  </span>
                </li>

                <li className="flex items-start">
                  <div className="h-3 w-3 rounded-full bg-brand flex-shrink-0 mt-1"></div>
                  <span className="ml-3 text-label font-medium text-primary">
                    Process online budgeting & CDAs efficiently
                  </span>
                </li>
              </ul>
            </div>

            {/* Right section - image */}
            <div className="md:w-1/2 mt-8 md:mt-0 relative">
              {/* Add this div to ensure arrows have space to appear */}
              <div className="slider-container relative">
                <Slider ref={sliderRef} {...settings}>
                  {sites.map((site) => (
                    <div key={site.id} className="px-3">
                      <div
                        className="bg-card overflow-hidden border border-border/30 relative"
                        style={{
                          height: "272px",
                          maxWidth: "100%",
                          borderRadius: "12px",
                          margin: "0 auto",
                        }}
                      >
                        <Image
                          src={site.imgSrc}
                          alt={`Site solution interface ${site.id}`}
                          width={500}
                          height={300}
                          className="mx-auto h-full w-auto object-contain"
                          priority
                        />
                      </div>
                    </div>
                  ))}
                </Slider>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default SiteSolutions;
