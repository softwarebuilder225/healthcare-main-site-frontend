import React from "react";

const EasyToSetup: React.FC = () => {
  return (
    <section className="py-16 bg-gray-50 pb-0">
      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Easy to Set Up, Simple to Use
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            AI that works behind the scenes, so you can focus on recruiting
          </p>
        </div>

        {/* Feature 01 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="order-2 lg:order-1">
            <img
              src="/images/Sites/Prescreener/trial-map.png"
              alt="Trial search map interface"
              className="w-full rounded-lg"
            />
          </div>
          <div className="order-1 lg:order-2">
            <div className="w-9 h-9 rounded-full border-2 border-purple-200 flex items-center justify-center mb-6">
              <div className="text-sm font-medium text-blue-600">01</div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Find Your Trial in Seconds
            </h3>
            <p className="text-gray-600 leading-relaxed">
              Search for your target trial using its NCT ID or Sponsor Code from our comprehensive database and add it to your personalized "My Trials" list—no setup headaches.
            </p>
          </div>
        </div>

        {/* Feature 02 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="w-9 h-9 rounded-full border-2 border-purple-200 flex items-center justify-center mb-6">
              <div className="text-sm font-medium text-blue-600">02</div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Instantly Identify Likely Matches
            </h3>
            <p className="text-gray-600 leading-relaxed">
              K-Screener gets to work immediately, surfacing high-probability patient matches with up to 80% accuracy, right from day one of your trial launch, so your clinical team can start screening faster.
            </p>
          </div>
          <div>
            <img
              src="/images/Sites/Prescreener/patient-matches.png"
              alt="Patient matches table"
              className="w-full rounded-lg"
            />
          </div>
        </div>

        {/* Feature 03 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="order-2 lg:order-1">
            <img
              src="/images/Sites/Prescreener/patient-profile.png"
              alt="Patient profile details"
              className="w-full rounded-lg"
            />
          </div>
          <div className="order-1 lg:order-2">
            <div className="w-9 h-9 rounded-full border-2 border-purple-200 flex items-center justify-center mb-6">
              <div className="text-sm font-medium text-blue-600">03</div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Understand the 'Why' Behind Every Match
            </h3>
            <p className="text-gray-600 leading-relaxed">
              Each patient profile includes clear, AI-generated explanations showing exactly how they meet or don't meet the trial criteria, helping your team prioritize with confidence.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EasyToSetup;