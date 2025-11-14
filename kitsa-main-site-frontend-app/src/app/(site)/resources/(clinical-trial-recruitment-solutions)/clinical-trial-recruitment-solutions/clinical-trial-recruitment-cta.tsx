"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";

const revenueImpactMetrics = [
	{
		title: "Up to $1M-$4M",
		description: "in additional site revenue annually",
	},
	{
		title: "Up to 80%",
		description: "reduction in screening failures",
	},
	{
		title: "30-40%",
		description: "more patients recruited per trial site",
	},
	{
		title: "4-6 weeks",
		description: "of manual effort saved per trial",
	},
	{
		title: "Up to 50%",
		description: "faster trial completion for Sponsors",
	},
];

const recruitmentFAQs = [
	{
		question: "How do Kitsa's clinical trial recruitment strategies help sites grow revenue?",
		answer: "By automating pre-screening and reducing failure rates by up to 80%, sites recruit more qualified patients in less time. This efficiency helps transform clinical trial recruitment into a scalable revenue driver.",
	},
	{
		question: "What makes Kitsa different from other vendors?",
		answer: "Unlike basic keyword-based tools, Kitsa applies advanced inferencing across 50+ criteria and explains each decision. This ensures accurate, transparent, and audit-ready clinical trial recruitment strategies.",
	},
	{
		question: "Can smaller sites also benefit from Kitsa?",
		answer: "Yes. The Marketplace ensures visibility for all sites, enabling broader reach and creating opportunities for sustainable clinical trial recruitment growth.",
	},
	{
		question: "What results can we expect with Kitsa?",
		answer: "Most sites see 30–40% more patients recruited, fewer failures, and millions in new revenue—all while solving their toughest clinical trial recruitment challenges.",
	},
];

const ClinicalTrialRecruitmentCTA = () => {
	const router = useRouter();
	// For revenue impact metric cards hover state
	const [hoveredMetricCard, setHoveredMetricCard] = useState<number | null>(null);
	// For FAQ accordion open/close state
	const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

	return (
		<>
			{/* CTA Section: Accelerate recruitment */}
			<section id="seo-pillar-accelerate-recruitment-cta" className="py-8 bg-[#EDF6FE]">
				<div className="container mx-auto md:w-[90%] px-6">
					<div className="text-center mb-4 md:mb-8 mx-auto px-6">
						<h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
							Accelerates Clinical Trial Recruitment with Kitsa!
						</h2>
					</div>

					<div className="w-full md:w-auto flex justify-center mt-4">
						<Button
							title="Get in Touch"
							variant="secondary"
							onClick={() => {
								router.push("/contact");
							}}
						/>
					</div>
				</div>
			</section>

			{/* Revenue Impact Metrics Section */}
			<section id="seo-pillar-revenue-impact-metrics" className="py-8">
				<div className="mx-auto md:w-[90%] px-6">
					<div className="text-start mb-4 md:mb-8 lg:max-w-[70%] px-6">
						<h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
							Drive Bigger revenue and improve screening with Kitsa Marketplace and AI-powered clinical trial software
						</h2>
					</div>
					<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 px-6">
						{revenueImpactMetrics.map((metric, index) => (
							<div
								key={index}
								onMouseEnter={() => setHoveredMetricCard(index)}
								onMouseLeave={() => setHoveredMetricCard(null)}
								onTouchStart={() => setHoveredMetricCard(index)}
								onTouchEnd={() => setHoveredMetricCard(null)}
								className={`relative h-full transition-all duration-300 ease-in-out ${hoveredMetricCard === index ? "z-10" : ""
									}`}
							>
								<div
									className={`border border-website-100 rounded-2xl p-6 h-full flex flex-col transition-all duration-300 ease-in-out ${hoveredMetricCard === index
										? "shadow-lg transform scale-105 bg-white"
										: "bg-white"
									}`}
									style={{
										transformOrigin: "50% 50% 0px",
									}}
								>
									<div className="mb-4">
										<h3 className="text-xl md:text-2xl text-website-100 font-bold">{metric.title}</h3>
									</div>
									<p className="text-base text-gray-700 mt-auto">
										{metric.description}
									</p>
								</div>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* Client Success Story Section */}
			<section id="seo-pillar-client-highlight" className="py-8 bg-[#EDF6FE]">
				<div className="container mx-auto md:w-[90%] px-6">
					<div className="text-center mb-4 md:mb-8 mx-auto px-6">
						<h3 className="text-xl md:text-2xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
							Client Highlight: Clinical Research Philadelphia
						</h3>
						<p className="text-base md:text-lg text-website-100 dark:text-gray-300 mt-1 md:mt-2">
							"Kitsa transformed our patient recruitment model. We saw an immediate revenue increase and dramatically cut screening failures."
						</p>
					</div>
				</div>
			</section>

			{/* CTA Section: Increase revenue */}
			<section id="seo-pillar-clinical-trial-revenue-cta" className="py-8 bg-[#F6F6F6]">
				<div className="container mx-auto p-2">
					<div className="text-center mb-4 md:mb-8 mx-auto px-6">
						<h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
							Increase Your Clinical Trial Revenue by Up to $4M!
						</h2>
					</div>

					<div className="w-full md:w-auto flex justify-center mt-4">
						<Button
							title="Get Started Now!"
							variant="secondary"
							onClick={() => {
								router.push("/for-sponsors/kscribe");
							}}
						/>
					</div>
				</div>
			</section>

			{/* FAQ Accordion Section */}
			<section id="seo-pillar-recruitment-faq" className="py-8">
				<div className="container mx-auto p-2">
					<div className="text-center mb-4 md:mb-8 mx-auto px-6">
						<h2 className="text-2xl md:text-3xl font-bold text-website-100 dark:text-white md:mx-0 mx-auto">
							FAQs:
						</h2>
					</div>

					<div className="max-w-4xl mx-auto px-6">
						{recruitmentFAQs.map((faq, index) => (
							<div key={index} className="mb-4">
								<div
									className="border-b border-gray-300 pb-4 cursor-pointer"
									onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
								>
									<div className="flex justify-between items-start">
										<h3 className="text-lg md:text-xl font-semibold text-website-100 pr-4 flex-1">
											{faq.question}
										</h3>
										<div className="flex-shrink-0 ml-4">
											<span className="text-xl md:text-2xl text-website-100 font-light">
												{openFaqIndex === index ? '-' : '+'}
											</span>
										</div>
									</div>
									{openFaqIndex === index && (
										<div className="mt-3 pt-3">
											<p className="text-gray-700 text-sm md:text-base leading-relaxed">
												{faq.answer}
											</p>
										</div>
									)}
								</div>
							</div>
						))}
					</div>
				</div>
			</section>
		</>
	);
};

export default ClinicalTrialRecruitmentCTA;