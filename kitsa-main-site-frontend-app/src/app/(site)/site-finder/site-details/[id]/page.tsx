"use client";
import { useRef } from "react";
import Slider from "react-slick";
import type { Settings } from "react-slick";
import Image from "next/image";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import RequireAuth from "@/components/Contexts/RequireAuth";

const mockData = {
  facility: {
    name: "Cleveland Clinical Trials",
    address: {
      street: "456 Innovation Way",
      city: "Cleveland",
      state: "Ohio",
      zip: "44101",
      country: "United States",
    },
    phone: "+1 234 567 8901",
    primaryContact: {
      name: "John Doe",
      email: "John.doe@example.com",
      phone: "+1 234 567 8901",
    },
    googleMapLink: "",
    websiteLink: "",
    sponsors: ["Pfizer", "Sanofi", "Novartis", "Eli Lilly", "Roche", "AbbVie"],
    therapeuticAreas: [
      "Type 2 Diabetes",
      "Alzheimer's Disease",
      "Hypertension",
      "Osteoarthritis",
      "Asthma",
      "Breast Cancer",
    ],
  },
  trials: {
    active: [
      {
        nctId: "NCT12345678",
        investigatorName: "John Doe",
        email: "John.doe@example.com",
        contactNumber: "+1234567890",
        condition: "Asthma",
        sponsor: "Roche",
        clinicalTrialsGovLink: "link",
      },
      {
        nctId: "NCT45673892",
        investigatorName: "Jane Doe",
        email: "Jane.doe@example.com",
        contactNumber: "+1898989899",
        condition: "Osteoarthritis",
        sponsor: "Pfizer",
        clinicalTrialsGovLink: "link",
      },
    ],
    past: [
      {
        nctId: "NCT12345338",
        investigatorName: "John Doe",
        email: "John.doe@example.com",
        contactNumber: "+1234567450",
        condition: "Hypertension",
        sponsor: "Roche",
        clinicalTrialsGovLink: "link",
        details: {
          title: "Roche – Phase 3 Hypertension- Trial C",
          duration: "Mar-2024 to Jul 2025",
          description:
            "This trial evaluates the effectiveness of a new medication in lowering blood pressure for patients with severe hypertension. It will involve approximately 500 patients and assess both short-term and long-term effects of the medication.",
        },
      },
      {
        nctId: "NCT45673322",
        investigatorName: "Jane Doe",
        email: "Jane.doe@example.com",
        contactNumber: "+1898989679",
        condition: "Osteoarthritis",
        sponsor: "AbbVie",
        clinicalTrialsGovLink: "link",
        details: {
          title: "AbbVie – Phase 3 Osteoarthritis",
          duration: "Oct-2024 to Aug 2025",
          description:
            "This trial evaluates the effectiveness of a new medication in for patients with Osteoarthritis. It will involve approximately 300 patients and assess both short-term and long-term effects of the medication.",
        },
      },
    ],
  },
  siteCapabilities: {
    equipment: [
      "Centrifuge",
      "-80°C Freezer",
      "ECG/EKG Machine",
      "-20°C Freezer",
      "Temperature-Controlled Drug Storage",
      "Portable Spirometer",
    ],
    researchTeam: {
      studyCoordinators: 2,
      mdDo: 1,
      principalInvestigators: 2,
    },
    investigators: [
      {
        name: "Jane Doe",
        role: "Principal-Investigator",
        specialty: "Internal Medicine",
        email: "Jane.doe@example.com",
      },
      {
        name: "John Doe",
        role: "Principal-Investigator",
        specialty: "Internal Medicine",
        email: "John.doe@example.com",
      },
      {
        name: "John Doe",
        role: "Sub-Investigator",
        specialty: "Internal Medicine",
        email: "John.doe@example.com",
      },
      {
        name: "John Doe",
        role: "Sub-Investigator",
        specialty: "Internal Medicine",
        email: "John.doe@example.com",
      },
    ],
    areasOfInterest: [
      "Asthma",
      "Breast Cancer",
      "Type 2 Diabetes",
      "Lung Cancer",
      "Hypertension",
      "Osteoarthritis",
    ],
    assessmentAndProcedures: [
      "Blood Sampling",
      "Patient Interviews",
      "Spirometry",
      "Imaging",
      "ECG Monitoring",
      "Drug Administration",
    ],
    languages: ["English", "Spanish", "French"],
    localLabAttached: true,
    diversityInArea: [
      {
        race: "Black",
        ageRange: "18-45",
        percentageOfPopulation: 20,
      },
      {
        race: "Asian",
        ageRange: "18-60",
        percentageOfPopulation: 10,
      },
    ],
  },
};

export default function SiteDetailPage() {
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
  };

  const sliderRef = useRef<Slider | null>(null);

  const sites = [
    {
      id: 1,
      name: "Memorial Research Center",
      address: "123 Medical Drive, Boston, MA, 02129",
      imgSrc: "/images/FeaturedSites/sites-1.png",
    },
    {
      id: 2,
      name: "GSK Investigational Site",
      address:
        "Level 1, 2, 3, Luxor North, Bagmane Capital, Ashraya Layout, Garudachar Palya, Mahadevapura",
      imgSrc: "/images/FeaturedSites/sites-2.png",
    },
    {
      id: 3,
      name: "Cleveland Clinical Trials",
      address: "456 Innovation Way, Cleveland, OH, 44101",
      imgSrc: "/images/FeaturedSites/sites-3.png",
    },
    {
      id: 4,
      name: "Pioneer Clinical Research",
      address: "789 Discovery Rd, San Jose, CA, 94103",
      imgSrc: "/images/FeaturedSites/sites-4.png",
    },
  ];

  return (
    <RequireAuth>
      <div className="container mx-auto py-8 px-4 md:px-6 my-14">
        <h1 className="text-3xl md:text-2xl text-primary font-semibold mb-2 md:mb-4">
          Site Details
        </h1>

        <div className="space-y-8">
          {/* Facility Overview Section */}
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            {/* Responsive header layout */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-4">
              <div>
                <h2 className="text-xl font-semibold mb-2">
                  {mockData.facility.name}
                </h2>
                <div className="text-sm text-gray-700">
                  <p>
                    {mockData.facility.address.street},{" "}
                    {mockData.facility.address.city},{" "}
                    {mockData.facility.address.zip},{" "}
                    {mockData.facility.address.state},{" "}
                    {mockData.facility.address.country}
                  </p>
                  <p>{mockData.facility.phone}</p>
                </div>
              </div>
              <div className="flex flex-row gap-4 mt-4 md:mt-0 md:flex-col md:text-right md:gap-1">
                <a
                  href={mockData.facility.googleMapLink}
                  className="text-brand hover:underline text-sm"
                >
                  Google map link
                </a>
                <a
                  href={mockData.facility.websiteLink}
                  className="text-brand hover:underline text-sm"
                >
                  Website link
                </a>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold">
                Primary Contact- {mockData.facility.primaryContact.name}
              </h3>
              <p>
                Email ID-{" "}
                <a
                  href={`mailto:${mockData.facility.primaryContact.email}`}
                  className="text-blue-600"
                >
                  {mockData.facility.primaryContact.email}
                </a>
              </p>
              <p>Phone Number- {mockData.facility.primaryContact.phone}</p>
            </div>

            {/* Image Slider */}
            <div className="mb-6">
              <Slider ref={sliderRef} {...settings}>
                {sites.map((site) => (
                  <div key={site.id}>
                    <div
                      className="bg-white overflow-hidden border border-secondary-50 rounded-lg"
                      style={{
                        maxWidth: "364px",
                        borderRadius: "8px",
                        margin: "0 auto",
                      }}
                    >
                      <div
                        className="relative"
                        style={{ height: "170px", width: "100%" }}
                      >
                        <Image
                          src={site.imgSrc}
                          alt={site.name}
                          fill
                          style={{ objectFit: "cover" }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </Slider>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold mb-4">
                  Sponsors Collaborated With
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {mockData.facility.sponsors.map((sponsor, index) => (
                    <div key={index} className="text-sm">
                      {sponsor}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-4">Therapeutic Areas</h3>
                <div className="grid grid-cols-2 gap-2">
                  {mockData.facility.therapeuticAreas.map((area, index) => (
                    <div key={index} className="text-sm">
                      {area}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Trial Information Section */}
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <h2 className="text-xl font-semibold mb-6">Trial Information</h2>

            <h3 className="font-semibold mb-4">Active Clinical Trials</h3>
            <div className="overflow-x-auto mb-8">
              <table className="min-w-full border-collapse border border-gray-300">
                <thead className="bg-green-600 text-white">
                  <tr>
                    <th className="border border-gray-300 px-4 py-2">NCT ID</th>
                    <th className="border border-gray-300 px-4 py-2">
                      Investigator's Name
                    </th>
                    <th className="border border-gray-300 px-4 py-2">
                      Email ID
                    </th>
                    <th className="border border-gray-300 px-4 py-2">
                      Contact Number
                    </th>
                    <th className="border border-gray-300 px-4 py-2">
                      Condition
                    </th>
                    <th className="border border-gray-300 px-4 py-2">
                      Sponsor
                    </th>
                    <th className="border border-gray-300 px-4 py-2">
                      ClinicalTrials.gov Link
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {mockData.trials.active.map((trial, index) => (
                    <tr
                      key={index}
                      className={
                        index % 2 === 0 ? "bg-green-50" : "bg-green-100"
                      }
                    >
                      <td className="border border-gray-300 px-4 py-2">
                        {trial.nctId}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {trial.investigatorName}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        <a
                          href={`mailto:${trial.email}`}
                          className="text-blue-600"
                        >
                          {trial.email}
                        </a>
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {trial.contactNumber}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {trial.condition}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {trial.sponsor}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        <a href="#" className="text-blue-600">
                          {trial.clinicalTrialsGovLink}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3 className="font-semibold mb-4">Past Trials</h3>
            <div className="overflow-x-auto mb-8">
              <table className="min-w-full border-collapse border border-gray-300">
                <thead className="bg-blue-600 text-white">
                  <tr>
                    <th className="border border-gray-300 px-4 py-2">NCT ID</th>
                    <th className="border border-gray-300 px-4 py-2">
                      Investigator's Name
                    </th>
                    <th className="border border-gray-300 px-4 py-2">
                      Email ID
                    </th>
                    <th className="border border-gray-300 px-4 py-2">
                      Contact Number
                    </th>
                    <th className="border border-gray-300 px-4 py-2">
                      Condition
                    </th>
                    <th className="border border-gray-300 px-4 py-2">
                      Sponsor
                    </th>
                    <th className="border border-gray-300 px-4 py-2">
                      ClinicalTrials.gov Link
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {mockData.trials.past.map((trial, index) => (
                    <tr
                      key={index}
                      className={index % 2 === 0 ? "bg-blue-50" : "bg-blue-100"}
                    >
                      <td className="border border-gray-300 px-4 py-2">
                        {trial.nctId}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {trial.investigatorName}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        <a
                          href={`mailto:${trial.email}`}
                          className="text-blue-600"
                        >
                          {trial.email}
                        </a>
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {trial.contactNumber}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {trial.condition}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {trial.sponsor}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        <a href="#" className="text-blue-600">
                          {trial.clinicalTrialsGovLink}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Past Trial Details */}
            {mockData.trials.past.map((trial, index) => (
              <div className="mb-4" key={index}>
                <div className="flex flex-col md:flex-row md:justify-between md:items-start">
                  <div>
                    <h4 className="font-semibold">{trial.nctId}</h4>
                    <p className="font-semibold">{trial.condition}</p>
                    <p>{trial.investigatorName}</p>
                    <p>Principal Investigator</p>
                  </div>
                  <div className="flex flex-row gap-4 mt-4 md:mt-0 md:flex-col md:text-right md:gap-1">
                    {trial.details && (
                      <>
                        <p className="font-semibold">{trial.details.title}</p>
                        <p className="">{trial.details.duration}</p>
                      </>
                    )}
                  </div>
                </div>
                <p className="mt-2">{trial.details.description}</p>
              </div>
            ))}
          </div>

          {/* Site Capabilities Section */}
          <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
            <h2 className="text-xl font-semibold mb-6">Site Capabilities</h2>

            <div className="mb-8">
              <h3 className="font-semibold mb-4">Equipment</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 md:gap-x-16 gap-y-2">
                {mockData.siteCapabilities.equipment.map((item, index) => (
                  <div key={index} className="text-sm">
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-8">
              <h3 className="font-semibold mb-4">Research Team</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 md:gap-x-16">
                <div className="text-sm">
                  {mockData.siteCapabilities.researchTeam.studyCoordinators}{" "}
                  Study Coordinator
                </div>
                <div className="text-sm">
                  {mockData.siteCapabilities.researchTeam.mdDo} MD/DO
                </div>
                <div className="text-sm">
                  {
                    mockData.siteCapabilities.researchTeam
                      .principalInvestigators
                  }{" "}
                  Principal Investigator
                </div>
              </div>
            </div>

            <div className="mb-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                {mockData.siteCapabilities.investigators.map(
                  (investigator, index) => (
                    <div key={index}>
                      <p className="font-semibold">{investigator.name}</p>
                      <p>
                        {investigator.role} ({investigator.specialty})
                      </p>
                      <p>
                        <a
                          href={`mailto:${investigator.email}`}
                          className="text-blue-600"
                        >
                          {investigator.email}
                        </a>
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="mb-8">
              <h3 className="font-semibold mb-4">Area of Interest</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 md:gap-x-16 gap-y-2">
                {mockData.siteCapabilities.areasOfInterest.map(
                  (area, index) => (
                    <div key={index} className="text-sm">
                      {area}
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="mb-8">
              <h3 className="font-semibold mb-4">Assessment and Procedures</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 md:gap-x-16 gap-y-2">
                {mockData.siteCapabilities.assessmentAndProcedures.map(
                  (procedure, index) => (
                    <div key={index} className="text-sm">
                      {procedure}
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="mb-8">
              <h3 className="font-semibold mb-4">Languages Team Speaks</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 md:gap-x-16 gap-y-2">
                {mockData.siteCapabilities.languages.map((language, index) => (
                  <div key={index} className="text-sm">
                    {language}
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-8">
              <h3 className="font-semibold mb-4">Local Lab Attached</h3>
              <p>{mockData.siteCapabilities.localLabAttached ? "Yes" : "No"}</p>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Diversity in the Area</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-300 px-4 py-2 text-left">
                        Race
                      </th>
                      <th className="border border-gray-300 px-4 py-2 text-left">
                        Age
                      </th>
                      <th className="border border-gray-300 px-4 py-2 text-left">
                        % of Population
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockData.siteCapabilities.diversityInArea.map(
                      (diversity, index) => (
                        <tr key={index}>
                          <td className="border border-gray-300 px-4 py-2">
                            {diversity.race}
                          </td>
                          <td className="border border-gray-300 px-4 py-2">
                            {diversity.ageRange}
                          </td>
                          <td className="border border-gray-300 px-4 py-2">
                            {diversity.percentageOfPopulation}
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}
