"use client";
import Link from "next/link";

const GetInTouch = () => {
  return (
    <section className="relative" id="get-in-touch-section">
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md">
        <div className="text-center mb-14">
          <h2 className="text-3xl lg:text-5xl font-semibold text-black dark:text-white lg:max-w-60% mx-auto flex justify-center items-center">
            Get
            <Link href="/contact" className={`flex text-primary ml-2`}>
              In Touch
            </Link>
          </h2>
        </div>
      </div>
    </section>
  );
};

export default GetInTouch;
