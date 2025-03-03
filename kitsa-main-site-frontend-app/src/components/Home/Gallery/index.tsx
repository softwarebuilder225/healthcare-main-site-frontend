"use client";
import Image from "next/image";
import { galleryImages } from "@/app/api/data";
import Masonry from "react-masonry-css";
import Link from "next/link";

const Gallery = () => {
  return (
    <section>
      <div
        className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md"
        id="gallery-section"
      >
        <div className="text-center">
          <h2 className="text-3xl lg:text-5xl font-semibold text-black dark:text-white">
            Discover How{" "}
            <span style={{ color: "#309ce1" }}>Kitsa Can Assist You</span>!
          </h2>
        </div>
        <div className="my-16 px-6">
          <Masonry
            breakpointCols={{ default: 4, 1024: 2, 700: 1 }}
            className="flex gap-6"
            columnClassName="masonry-column"
          >
            {/* Map through images */}
            {galleryImages.map((item, index) => (
              <div
                key={index}
                className="overflow-hidden mb-6 relative group"
                style={{ height: "400px" }}
              >
                <div className="w-full h-full relative">
                  <Image
                    src={item.src}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>

                {/* Permanent name display at bottom */}
                <div className="absolute bottom-0 left-0 right-0 bg-black/70 p-3 z-10 text-center">
                  <p className="text-white text-lg font-medium truncate">
                    {item.name}
                  </p>
                </div>

                {/* Hover information panel */}
                <div className="w-full h-full absolute bg-black/40 top-full group-hover:top-0 duration-500 p-8 flex flex-col items-center gap-3 justify-start text-center z-20">
                  <p className="text-white text-xl font-medium w-full text-center">
                    {item.name}
                  </p>
                  <div className="w-full">
                    <p className="text-white text-base">{item.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </Masonry>
        </div>
      </div>
    </section>
  );
};

export default Gallery;
