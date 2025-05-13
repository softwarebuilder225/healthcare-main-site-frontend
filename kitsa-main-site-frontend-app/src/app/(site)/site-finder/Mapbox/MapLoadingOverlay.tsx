import React from "react";

interface MapLoadingOverlayProps {
  isVisible: boolean;
  loadingType: "area" | "search" | "filter" | "initial";
  message?: string;
}

const MapLoadingOverlay: React.FC<MapLoadingOverlayProps> = ({
  isVisible,
  loadingType,
  message,
}) => {
  if (!isVisible) return null;

  // Different icons for different loading types
  const getIcon = () => {
    switch (loadingType) {
      case "area":
        return (
          <svg
            className="w-6 h-6 text-blue-500 animate-pulse"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
            />
          </svg>
        );
      case "search":
        return (
          <svg
            className="w-6 h-6 text-indigo-500 animate-pulse"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        );
      case "filter":
        return (
          <svg
            className="w-6 h-6 text-green-500 animate-pulse"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
            />
          </svg>
        );
      default:
        return (
          <svg
            className="w-6 h-6 text-gray-500 animate-pulse"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        );
    }
  };

  // Different messages based on loading type
  const getDefaultMessage = () => {
    switch (loadingType) {
      case "area":
        return "Searching this area...";
      case "search":
        return "Searching for locations...";
      case "filter":
        return "Applying filters...";
      default:
        return "Loading map data...";
    }
  };

  // Default spinner animation
  const Spinner = () => (
    <div className="spinner absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
      <div className="double-bounce1"></div>
      <div className="double-bounce2"></div>
    </div>
  );

  return (
    <div className="absolute inset-0 bg-black bg-opacity-20 z-50 backdrop-blur-sm flex items-center justify-center overflow-hidden transition-all duration-300">
      {/* Pulse circles animation */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="pulse-circle absolute"></div>
        <div className="pulse-circle absolute animation-delay-500"></div>
        <div className="pulse-circle absolute animation-delay-1000"></div>
      </div>

      {/* Loading card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 z-10 min-w-[280px] flex flex-col items-center animate-fadeIn">
        <div className="mb-4 relative">
          <div className="loading-halo"></div>
          {getIcon()}
        </div>
        <div className="text-gray-800 dark:text-gray-200 font-medium text-center">
          {message || getDefaultMessage()}
        </div>

        {/* Loading dots */}
        <div className="loading-dots mt-2">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>

      {/* Styles */}
      <style jsx>{`
        .spinner {
          width: 40px;
          height: 40px;
          position: relative;
        }
        
        .double-bounce1, .double-bounce2 {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background-color: rgba(255, 255, 255, 0.7);
          opacity: 0.6;
          position: absolute;
          top: 0;
          left: 0;
          animation: sk-bounce 2.0s infinite ease-in-out;
        }
        
        .double-bounce2 {
          animation-delay: -1.0s;
        }
        
        @keyframes sk-bounce {
          0%, 100% { 
            transform: scale(0.0);
          } 50% { 
            transform: scale(1.0);
          }
        }
        
        .pulse-circle {
          width: 100px;
          height: 100px;
          border-radius: 50%;
          background: rgba(59, 130, 246, 0.2);
          animation: pulse 2s infinite;
        }
        
        .animation-delay-500 {
          animation-delay: 0.5s;
        }
        
        .animation-delay-1000 {
          animation-delay: 1s;
        }
        
        @keyframes pulse {
          0% {
            transform: scale(0.8);
            opacity: 0.8;
          }
          70% {
            transform: scale(2);
            opacity: 0;
          }
          100% {
            transform: scale(2.5);
            opacity: 0;
          }
        }
        
        .loading-halo {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 36px;
          height: 36px;
          margin-left: -18px;
          margin-top: -18px;
          border-radius: 50%;
          border: 2px solid transparent;
          border-top-color: #3b82f6;
          border-bottom-color: #3b82f6;
          animation: loading-halo 1s linear infinite;
        }
        
        @keyframes loading-halo {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
        
        .loading-dots span {
          display: inline-block;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background-color: #6b7280;
          margin: 0 2px;
        }
        
        .loading-dots span:nth-child(1) {
          animation: bounce 1.4s ease-in-out infinite;
        }
        
        .loading-dots span:nth-child(2) {
          animation: bounce 1.4s ease-in-out 0.2s infinite;
        }
        
        .loading-dots span:nth-child(3) {
          animation: bounce 1.4s ease-in-out 0.4s infinite;
        }
        
        @keyframes bounce {
          0%, 80%, 100% { 
            transform: translateY(0);
          } 40% { 
            transform: translateY(-8px);
          }
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default MapLoadingOverlay;