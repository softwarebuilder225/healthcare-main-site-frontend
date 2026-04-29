import React from "react";

const EasyToSetup: React.FC = () => {
  return (
    <section className="py-16 bg-background pb-0">
      <div className="container mx-auto max-w-7xl px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-2xl md:text-4xl font-bold text-foreground mb-4">
            Easy to Set Up, Simple to Use
          </h2>
          <p className="text-base md:text-lg font-semibold text-muted-foreground max-w-2xl mx-auto">
            AI that works behind the scenes, so you can focus on recruiting
          </p>
        </div>

        {/* Feature 01 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-12">
          <div className="order-2 lg:order-1">
            <div className="rounded-2xl overflow-hidden shadow-lg h-auto">
              <img
                src="/images/Sites/Prescreener/1.png"
                alt="Trial search map interface"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
          <div className="px-6 order-1 lg:order-2">
            <div className="w-9 h-9 rounded-full border-2 border-purple-200 flex items-center justify-center mb-6">
              <div className="text-sm font-medium text-primary">01</div>
            </div>
            <h3 className="text-lg md:text-2xl font-bold text-foreground mb-4">
              Find the Right Trial in Seconds
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Search for your target trial using its NCT ID or Sponsor Code from our comprehensive database and add it to your personalized "My Trials" list - no setup headaches.
            </p>
          </div>
        </div>

        {/* Feature 02 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-12">
          <div className="px-6">
            <div className="w-9 h-9 rounded-full border-2 border-purple-200 flex items-center justify-center mb-6">
              <div className="text-sm font-medium text-primary">02</div>
            </div>
            <h3 className="text-lg md:text-2xl font-bold text-foreground mb-4">
              Instantly find Likely Matches
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Kitsa Pre-Screener gets to work immediately, surfacing high-probability patient matches with up to 90% accuracy, right from day one of your trial launch, so your clinical team can start screening faster.
            </p>
          </div>
          <div className="flex justify-end">
            <div className="rounded-2xl overflow-hidden shadow-lg h-auto">
              <img
                src="/images/Sites/Prescreener/2.png"
                alt="Patient matches table"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>

        {/* Feature 03 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="order-2 lg:order-1">
            <div className="rounded-2xl overflow-hidden shadow-lg h-auto">
              <img
                src="/images/Sites/Prescreener/3.png"
                alt="Patient profile details"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
          <div className="px-6 order-1 lg:order-2">
            <div className="w-9 h-9 rounded-full border-2 border-purple-200 flex items-center justify-center mb-6">
              <div className="text-sm font-medium text-primary">03</div>
            </div>
            <h3 className="text-lg md:text-2xl font-bold text-foreground mb-4">
              Understand the 'Why' Behind Every Match
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Every patient recommendation comes with a clear, system-generated rationale, showing exactly why they match (or don't match) your trial criteria, so your team can prioritize with confidence.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EasyToSetup;