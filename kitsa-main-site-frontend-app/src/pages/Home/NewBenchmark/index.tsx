"use client";

import { Icon } from "@iconify/react";

const NewBenchmark = () => {
  return (
    <section className="pb-4 pt-12 sm:py-16">
      <div
        className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md"
        id="gallery-section"
      >
        <div className="text-center mb-4 px-4">
          <h2
            className="text-4xl font-semibold text-high dark:text-white hidden sm:block"
            style={{ lineHeight: "140%" }}
          >
            Here’s how Kitsa Seeker sets <br />
            <span className="text-primary">a New Benchmark</span> in Clinical
            Trial Recruitment:
          </h2>
          <h2
            className="text-2-5xl font-semibold text-high dark:text-white block sm:hidden"
            style={{ lineHeight: "140%" }}
          >
            Here’s how Kitsa Seeker sets <br />
            <span className="text-primary">a New Benchmark</span> in Clinical
            Trial Recruitment:
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-2 px-6 mb-2">
          <div
            className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 h-40 flex flex-col"
            style={{
              height: "240px",
              padding: "24px 16px",
              borderRadius: "8px",
              backgroundColor: "#F7FAFD",
            }}
          >
            <h3 className="text-high text-2xl font-bold mb-4 hidden sm:block">
              Superior Contextual Understanding of Medical Data
            </h3>
            <h3 className="text-high text-2-3xl font-bold mb-4 block sm:hidden">
              Superior Contextual Understanding of Medical Data
            </h3>
            <p className="text-h4 text-low hidden sm:block">
              Seeker comprehends complex medical terms, unstructured patient
              records, and intricate trial criteria, ensuring accurate patient
              identification and eligibility matching.
            </p>
            <p className="text-base text-low block sm:hidden">
              Seeker comprehends complex medical terms, unstructured patient
              records, and intricate trial criteria, ensuring accurate patient
              identification and eligibility matching.
            </p>
          </div>

          <div
            className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 h-40 flex flex-col"
            style={{
              height: "240px",
              padding: "24px 16px",
              borderRadius: "8px",
              backgroundColor: "#F7FAFD",
            }}
          >
            <h3 className="text-high text-2xl font-bold mb-4 hidden sm:block">
              High Precision and Recall in Patient-Trial Matching
            </h3>
            <h3 className="text-high text-2-3xl font-bold mb-4 block sm:hidden">
              High Precision and Recall in Patient-Trial Matching
            </h3>
            <p className="text-h4 text-low hidden sm:block">
              Seeker reduces false matches and enhances patient-trial accuracy,
              leading to higher enrollment rates and faster, more efficient
              clinical trial timelines.
            </p>
            <p className="text-base text-low block sm:hidden">
              Seeker reduces false matches and enhances patient-trial accuracy,
              leading to higher enrollment rates and faster, more efficient
              clinical trial timelines.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-3 gap-2 px-6">
          <div
            className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 h-40 flex flex-col"
            style={{
              height: "290px",
              padding: "24px 16px",
              borderRadius: "8px",
              backgroundColor: "#F7FAFD",
            }}
          >
            <h3 className="text-high text-2xl font-bold mb-4 hidden sm:block">
              Tailored for Clinical Trial Protocols
            </h3>
            <h3 className="text-high text-2-3xl font-bold mb-4 block sm:hidden">
              Tailored for Clinical Trial Protocols
            </h3>
            <p className="text-h4 text-low hidden sm:block">
              Trained on trial protocols and historical data, Seeker is
              contextually aware of protocol requirements and patient
              characteristics, improving matching precision.
            </p>
            <p className="text-base text-low block sm:hidden">
              Trained on trial protocols and historical data, Seeker is
              contextually aware of protocol requirements and patient
              characteristics, improving matching precision.
            </p>
          </div>

          <div
            className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 h-40 flex flex-col"
            style={{
              height: "290px",
              padding: "24px 16px",
              borderRadius: "8px",
              backgroundColor: "#F7FAFD",
            }}
          >
            <h3 className="text-high text-2xl font-bold mb-4 hidden sm:block">
              Continuous Learning and Improvement
            </h3>
            <h3 className="text-high text-2-3xl font-bold mb-4 block sm:hidden">
              Continuous Learning and Improvement
            </h3>
            <p className="text-h4 text-low hidden sm:block">
              Seeker continuously learns from trial data and feedback loops,
              staying aligned with AI advancements and ensuring optimal
              performance in healthcare.
            </p>
            <p className="text-base text-low block sm:hidden">
              Seeker continuously learns from trial data and feedback loops,
              staying aligned with AI advancements and ensuring optimal
              performance in healthcare.
            </p>
          </div>

          <div
            className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 h-40 flex flex-col"
            style={{
              height: "290px",
              padding: "24px 16px",
              borderRadius: "8px",
              backgroundColor: "#F7FAFD",
            }}
          >
            <h3 className="text-high text-2xl font-bold mb-4 hidden sm:block">
              Scalable and Efficient at the Enterprise Level
            </h3>
            <h3 className="text-high text-2-3xl font-bold mb-4 block sm:hidden">
              Scalable and Efficient at the Enterprise Level
            </h3>
            <p className="text-h4 text-low hidden sm:block">
              Kitsa’s solution processes millions of patient records and trial
              criteria simultaneously, providing unmatched scalability for
              global clinical trial operations.
            </p>
            <p className="text-base text-low block sm:hidden">
              Kitsa’s solution processes millions of patient records and trial
              criteria simultaneously, providing unmatched scalability for
              global clinical trial operations.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NewBenchmark;
