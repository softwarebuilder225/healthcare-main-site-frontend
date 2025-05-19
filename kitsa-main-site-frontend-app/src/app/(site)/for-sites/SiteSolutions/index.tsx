"use client";
import { useState } from 'react';

const SiteSolutions = () => {
  const [activeTab, setActiveTab] = useState('listing');

  // Function to get tab styling based on active state
  const getTabStyle = (tabName: string): string => {
    if (tabName === activeTab) {
      return "bg-sky-400 text-white p-4 cursor-pointer transition-all duration-300 shadow-sm";
    }
    return "bg-white text-rose-500 p-4 cursor-pointer hover:bg-sky-50 transition-all duration-300 border-t border-gray-200";
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'listing':
        return (
          <div className="bg-gradient-to-br from-sky-500 to-sky-600 text-white p-8 rounded-lg shadow-md h-full transition-all duration-300 transform">
            <h3 className="text-2xl font-semibold mb-6">Manage your Kitsa Listing</h3>
            <ul className="space-y-4">
              <li className="flex items-start group">
                <span className="mr-2 mt-1 text-sky-200">•</span>
                <span className="group-hover:translate-x-1 transition-transform duration-200">Manage your Site data on Kitsa</span>
              </li>
              <li className="flex items-start group">
                <span className="mr-2 mt-1 text-sky-200">•</span>
                <span className="group-hover:translate-x-1 transition-transform duration-200">Add Photos, Equipment, and study Preferences</span>
              </li>
              <li className="flex items-start group">
                <span className="mr-2 mt-1 text-sky-200">•</span>
                <span className="group-hover:translate-x-1 transition-transform duration-200">Connect EHR for automated feasibility</span>
              </li>
              <li className="flex items-start group">
                <span className="mr-2 mt-1 text-sky-200">•</span>
                <span className="group-hover:translate-x-1 transition-transform duration-200">Keep your profile up to date and visible to Pharma and CROs</span>
              </li>
              <li className="flex items-start group">
                <span className="mr-2 mt-1 text-sky-200">•</span>
                <span className="group-hover:translate-x-1 transition-transform duration-200">Highlight your site's specialties, capabilities, and track record</span>
              </li>
              <li className="flex items-start group">
                <span className="mr-2 mt-1 text-sky-200">•</span>
                <span className="group-hover:translate-x-1 transition-transform duration-200">Define your preferred therapeutic areas, study types, and enrollment targets</span>
              </li>
              <li className="flex items-start group">
                <span className="mr-2 mt-1 text-sky-200">•</span>
                <span className="group-hover:translate-x-1 transition-transform duration-200">Seamless integration with your electronic health record system</span>
              </li>
            </ul>
          </div>
        );
      case 'trial':
        return (
          <div className="bg-gradient-to-br from-sky-500 to-sky-600 text-white p-8 rounded-lg shadow-md h-full transition-all duration-300 transform">
            <h3 className="text-2xl font-semibold mb-6">Trial Recommendation & Feasibility Analysis</h3>
            <ul className="space-y-4">
              <li className="flex items-start group">
                <span className="mr-2 mt-1 text-sky-200">•</span>
                <span className="group-hover:translate-x-1 transition-transform duration-200">Receive personalized trial recommendations based on your capabilities and patient population</span>
              </li>
              <li className="flex items-start group">
                <span className="mr-2 mt-1 text-sky-200">•</span>
                <span className="group-hover:translate-x-1 transition-transform duration-200">Automate protocol feasibility assessments based on real-time patient data</span>
              </li>
              <li className="flex items-start group">
                <span className="mr-2 mt-1 text-sky-200">•</span>
                <span className="group-hover:translate-x-1 transition-transform duration-200">Accept or decline opportunities with a single click</span>
              </li>
              <li className="flex items-start group">
                <span className="mr-2 mt-1 text-sky-200">•</span>
                <span className="group-hover:translate-x-1 transition-transform duration-200">View upcoming study opportunities and operational metrics</span>
              </li>
              <li className="flex items-start group">
                <span className="mr-2 mt-1 text-sky-200">•</span>
                <span className="group-hover:translate-x-1 transition-transform duration-200">Share site availability, interest, and feasibility directly with Pharma</span>
              </li>
              <li className="flex items-start group">
                <span className="mr-2 mt-1 text-sky-200">•</span>
                <span className="group-hover:translate-x-1 transition-transform duration-200">Streamlined communication and document exchange</span>
              </li>
            </ul>
          </div>
        );
      case 'patient':
        return (
          <div className="bg-gradient-to-br from-sky-500 to-sky-600 text-white p-8 rounded-lg shadow-md h-full transition-all duration-300 transform">
            <h3 className="text-2xl font-semibold mb-6">K-Screener</h3>
            <ul className="space-y-4">
              <li className="flex items-start group">
                <span className="mr-2 mt-1 text-sky-200">•</span>
                <span className="group-hover:translate-x-1 transition-transform duration-200">AI-powered tools to identify eligible patients from your EHR</span>
              </li>
              <li className="flex items-start group">
                <span className="mr-2 mt-1 text-sky-200">•</span>
                <span className="group-hover:translate-x-1 transition-transform duration-200">Smart assistant to guide staff through protocol review, pre-screening, and patient engagement workflows</span>
              </li>
              <li className="flex items-start group">
                <span className="mr-2 mt-1 text-sky-200">•</span>
                <span className="group-hover:translate-x-1 transition-transform duration-200">Track pre-screening progress and recruitment readiness for each trial</span>
              </li>
              <li className="flex items-start group">
                <span className="mr-2 mt-1 text-sky-200">•</span>
                <span className="group-hover:translate-x-1 transition-transform duration-200">Monitor recruitment performance and site activity across trials</span>
              </li>
              <li className="flex items-start group">
                <span className="mr-2 mt-1 text-sky-200">•</span>
                <span className="group-hover:translate-x-1 transition-transform duration-200">Built-in compliance and documentation tracking</span>
              </li>
            </ul>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <section className="relative sm:py-16" id="site-solutions">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-4 sm:mb-14 mx-auto lg:max-w-60% px-6">
            <h2 className="text-h2 font-bold text-primary mb-2 hidden sm:block">
              Site Solutions
            </h2>
            <h3 className="text-28 font-semibold text-primary mb-2 block sm:hidden">
              Site Solutions
            </h3>
            <p className="text-body text-secondary hidden sm:block">
              From Trial Discovery to Patient Discovery
            </p>
            <p className="text-body-sm font-normal text-primary block sm:hidden">
              From Trial Discovery to Patient Discovery
            </p>
          </div>

          <div className="flex flex-col md:flex-row px-6 gap-8">
            {/* Left navigation menu */}
            <div className="md:w-1/3 lg:w-1/4 mb-4 md:mb-0">
              <div className="border border-gray-200 overflow-hidden rounded-lg shadow-sm">
                <div
                  className={getTabStyle('listing')}
                  onClick={() => setActiveTab('listing')}
                >
                  <h3 className="text-lg font-semibold">Site Listing</h3>
                </div>
                <div
                  className={getTabStyle('trial')}
                  onClick={() => setActiveTab('trial')}
                >
                  <h4 className="text-lg font-semibold">Trial Recommendation</h4>
                </div>
                <div
                  className={getTabStyle('patient')}
                  onClick={() => setActiveTab('patient')}
                >
                  <h4 className="text-lg font-semibold">Patient Pre-Screening</h4>
                </div>
              </div>
            </div>

            {/* Main content area */}
            <div className="md:w-2/3 lg:w-3/4">
              {renderContent()}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default SiteSolutions;