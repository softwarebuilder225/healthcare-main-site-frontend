// data.tsx

export const HomeCardData: {
  imgSrc: string;
  heading: string;
  subheading: string;
}[] = [
  {
    imgSrc: "/images/Landing/active-recruiting.png",
    heading: "Actively Recruiting",
    subheading: "88,660",
  },
  {
    imgSrc: "/images/Landing/patient-needed.png",
    heading: "Patients Needed",
    subheading: "827,601,949",
  },
  {
    imgSrc: "/images/Landing/facility-recruiting.png",
    heading: "Facilities Recruiting",
    subheading: "219,931",
  },
];

export const galleryImages = [
  {
    src: "/images/Gallery/provider.png",
    name: "Providers",
    description:
      "Kitsa integrates seamlessly with your EHR, allowing you to find patient cohorts for clinical trials with a single click, without burdening your clinical staff.Kitsa simplifies patient referrals and enables participation in clinical trials as a Sub-Investigator or Principal Investigator.",
  },
  {
    src: "/images/Gallery/site.png",
    name: "Sites",
    description:
      "Kitsa enables day-zero recruitment by generating an automated list of highly matched patients for specific clinical trials while giving the Principal Investigator full control over final pre-screening decisions. Additionally, sites can broaden patient access by leveraging Kitsa’s network.",
  },
  {
    src: "/images/Gallery/patient-register.png",
    name: "Patient Registries",
    description:
      "Kitsa accurately matches patient health data to relevant clinical trials, providing live, automated recommendations to patients or their providers and guiding them through the clinical trial participation process.",
  },
  {
    src: "/images/Gallery/sponsor.png",
    name: "Sponsors",
    description:
      "Kitsa’s InSites enables the Pharma to conduct Protocol Feasibility analyses, identify unique sites and monitor enrollment progress in real-time.",
  },
];

export const PartnerData: {
  description: string;
  imgSrc: string;
}[] = [
  {
    description: "Adaptive Research is an integrated clinical trials organization dedicated to democratizing access to clinical trials. It enables community physicians to participate meaningfully in clinical research.",
    imgSrc: "/images/Partners/adaptive.png",
  },
  {
    description: "With more than 25 years of experience in clinical operations and accelerating site performance, RapidTrials is an international leader in navigating the challenges of bringing new therapies to market.",
    imgSrc: "/images/Partners/rapidtrials.png",
  },
];
