"use client";

const BenefitsSection = () => {
  const sponsorBenefits = [
    {
      id: "automate",
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="12" cy="12" r="9" stroke="#1A1A1A" strokeWidth="1.5" />
          <path
            d="M12 7V12L15 15"
            stroke="#1A1A1A"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      title: "Automate site selection",
      description:
        "Save weeks of data collection with our AI-powered matching system",
    },
    {
      id: "discover",
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="12" cy="12" r="3.25" stroke="#1A1A1A" strokeWidth="1.5" />
          <path
            d="M20.188 10.9343C20.5762 11.4056 20.7703 11.6412 20.7703 12C20.7703 12.3588 20.5762 12.5944 20.188 13.0657C18.7679 14.7899 15.6357 18 12 18C8.36427 18 5.23206 14.7899 3.81197 13.0657C3.42381 12.5944 3.22973 12.3588 3.22973 12C3.22973 11.6412 3.42381 11.4056 3.81197 10.9343C5.23206 9.21014 8.36427 6 12 6C15.6357 6 18.7679 9.21014 20.188 10.9343Z"
            stroke="#1A1A1A"
            strokeWidth="1.5"
          />
        </svg>
      ),
      title: "Discover unique sites",
      description:
        "Find sites with relevant patient populations for your specific needs",
    },
    {
      id: "workflow",
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M2 8C2 6.34315 3.34315 5 5 5H19C20.6569 5 22 6.34315 22 8V16C22 17.6569 20.6569 19 19 19H5C3.34315 19 2 17.6569 2 16V8Z"
            stroke="#1A1A1A"
            strokeWidth="1.5"
          />
          <circle cx="7" cy="9" r="1" fill="#1A1A1A" />
          <circle cx="7" cy="12" r="1" fill="#1A1A1A" />
          <circle cx="7" cy="15" r="1" fill="#1A1A1A" />
          <path
            d="M10 9H17"
            stroke="#1A1A1A"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M10 12H17"
            stroke="#1A1A1A"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M10 15H17"
            stroke="#1A1A1A"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      ),
      title: "Online workflows",
      description: "Streamline CDA, budgeting and site-feasibility processes",
    },
  ];

  const siteBenefits = [
    {
      id: "get-discovered",
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 12L12 19"
            stroke="#1A1A1A"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M8 15L12 19L16 15"
            stroke="#1A1A1A"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="7" r="2.25" stroke="#1A1A1A" strokeWidth="1.5" />
        </svg>
      ),
      title: "Get discovered",
      description:
        "Be found by sponsors looking for sites with your capabilities",
    },
    {
      id: "self-service",
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="3"
            y="7"
            width="18"
            height="10"
            rx="1"
            stroke="#1A1A1A"
            strokeWidth="1.5"
          />
          <path
            d="M7 12H17"
            stroke="#1A1A1A"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      ),
      title: "Self-service tools",
      description: "Manage your profile and information to be shared",
    },
    {
      id: "online-repository",
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="2"
            stroke="#1A1A1A"
            strokeWidth="1.5"
          />
          <path
            d="M14 3V10H21"
            stroke="#1A1A1A"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      ),
      title: "Online repository",
      description: "Secure document storage with digital signatures",
    },
  ];

  const trophyIcon = (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M8 21H16"
        stroke="#1A1A1A"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M12 17V21"
        stroke="#1A1A1A"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M7 4.5H17C17 4.5 17 14 12 14C7 14 7 4.5 7 4.5Z"
        stroke="#1A1A1A"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17 9H19C19.5523 9 20 8.55228 20 8V6C20 5.44772 19.5523 5 19 5H17"
        stroke="#1A1A1A"
        strokeWidth="1.5"
      />
      <path
        d="M7 9H5C4.44772 9 4 8.55228 4 8V6C4 5.44772 4.44772 5 5 5H7"
        stroke="#1A1A1A"
        strokeWidth="1.5"
      />
    </svg>
  );

  const hospitalIcon = (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="3"
        y="6"
        width="18"
        height="15"
        rx="2"
        stroke="#1A1A1A"
        strokeWidth="1.5"
      />
      <path
        d="M7 14H11M11 14H17M11 14V10M11 14V18"
        stroke="#1A1A1A"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M9 3L9 6"
        stroke="#1A1A1A"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M15 3L15 6"
        stroke="#1A1A1A"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-h2 font-bold text-primary mb-2">
            How can we help you
          </h2>
          <p className="text-secondary max-w-2xl mx-auto">
            Kitsa bridges the gap between sponsors and sites, making clinical
            trials more accessible.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Sponsor Benefits */}
          <div
            className="border border-secondary-100 rounded-[16px] p-8"
            style={{ maxWidth: "584px", justifySelf: "end" }}
          >
            <div className="flex items-center mb-6">
              <div className="w-10 h-10 flex items-center justify-center bg-primary-50 rounded-lg mr-3">
                {trophyIcon}
              </div>
              <div>
                <h3 className="text-body-lg font-semibold">Sponsor Benefits</h3>
                <p className="text-secondary text-sm">
                  Streamline your trial setup process
                </p>
              </div>
            </div>

            <div className="space-y-6">
              {sponsorBenefits.map((benefit) => (
                <div key={benefit.id} className="flex items-start px-2">
                  <div className="mt-1 mr-3 flex-shrink-0">{benefit.icon}</div>
                  <div>
                    <h4 className="text-body-sm font-medium text-primary">
                      {benefit.title}
                    </h4>
                    <p className="text-body-sm text-tertiary">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6">
              <a
                href="#"
                className="text-blue-600 font-medium inline-flex items-center hover:underline"
              >
                Learn More
                <svg
                  className="ml-1 h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M5 12H19"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M12 5L19 12L12 19"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </div>
          </div>

          {/* Site Benefits */}
          <div
            className="border border-secondary-100 rounded-[16px] p-8"
            style={{ maxWidth: "584px" }}
          >
            <div className="flex items-center mb-6">
              <div className="w-10 h-10 flex items-center justify-center bg-primary-50 rounded-lg mr-3">
                {hospitalIcon}
              </div>
              <div>
                <h3 className="text-body-lg font-semibold">Site Benefits</h3>
                <p className="text-secondary text-sm">
                  Maximize your research potential
                </p>
              </div>
            </div>

            <div className="space-y-6">
              {siteBenefits.map((benefit) => (
                <div key={benefit.id} className="flex items-start px-2">
                  <div className="mt-1 mr-3 flex-shrink-0">{benefit.icon}</div>
                  <div>
                    <h4 className="text-body-sm font-medium text-primary">
                      {benefit.title}
                    </h4>
                    <p className="text-sm text-tertiary">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6">
              <a
                href="#"
                className="text-blue-600 font-medium inline-flex items-center hover:underline"
              >
                Learn More
                <svg
                  className="ml-1 h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M5 12H19"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M12 5L19 12L12 19"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;
