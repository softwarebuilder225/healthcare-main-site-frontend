"use client";

import { useRef, useEffect, useState } from "react";
import {
  getGeocoder,
  MAP_READY_EVENT,
} from "@/app/(site)/site-finder/Mapbox/service";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";
import mapboxgl from "mapbox-gl";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";

const Landing = () => {
  const geocoderContainerRef = useRef<HTMLDivElement>(null);
  const [geocoderAdded, setGeocoderAdded] = useState(false);

  useEffect(() => {
    // Add global styles for the geocoder
    const styleTag = document.createElement("style");
    styleTag.textContent = `
      .mapboxgl-ctrl-geocoder {
        min-width: 100%;
        width: 100%;
        max-width: 100%;
        font-family: inherit;
        border-radius: 12px;
        box-shadow: none;
        border: 1px solid #e0e0e0;
        height: 47px !important;
        transition: background-color 0.3s ease;
      }
      
      .mapboxgl-ctrl-geocoder:hover {
        background-color: #f5f5f5;
      }
      
      .mapboxgl-ctrl-geocoder--input {
        height: 47px !important;
        font-size: 16px;
        padding: 20px;
        color: #6B7280; /* text-light-gray */
        background-color: transparent;
      }
      
      .mapboxgl-ctrl-geocoder--input::placeholder {
        color: #6B7280; /* text-light-gray */
        opacity: 1;
      }
      
      .mapboxgl-ctrl-geocoder .suggestions {
        z-index: 1000;
        width: 100%;
      }
      
      .mapboxgl-ctrl-geocoder--input:focus {
        border: none;
        outline: none;
      }
      
      .mapboxgl-ctrl-geocoder:focus-within {
        border: 1px solid #e0e0e0;
      }
      
      @media (min-width: 768px) {
        .mapboxgl-ctrl-geocoder {
          height: 64px;
          border-radius: 12px;
        }
        
        .mapboxgl-ctrl-geocoder--input {
          height: 64px;
          font-size: 18px; /* text-body-lg */
        }
      }

      .mapboxgl-ctrl-geocoder--button {
        position: absolute !important;
        right: 20px !important;
        top: 50% !important;
        transform: translateY(-50%) !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        height: 24px !important;
        width: 24px !important;
        padding: 0 !important;
        margin: 0 !important;
      }
      
      .mapboxgl-ctrl-geocoder--icon-close,
      .mapboxgl-ctrl-geocoder--icon-search {
        position: static !important;
        transform: none !important;
        margin: 0 !important;
      }
      
      /* Center the loading icon */
      .mapboxgl-ctrl-geocoder--icon-loading {
        position: absolute !important;
        right: 20px !important;
        top: 50% !important;
        transform: translateY(-50%) !important;
        margin: 0 !important;
      }
    `;
    document.head.appendChild(styleTag);

    return () => {
      document.head.removeChild(styleTag);
    };
  }, []);

  useEffect(() => {
    // Reset retry counter on component mount
    (window as any)._geocoderRetries = 0;

    // Function to create and add geocoder
    const initializeGeocoder = async () => {
      if (!geocoderContainerRef.current || geocoderAdded) {
        return;
      }

      try {
        // Try to get the geocoder from the service first
        let geocoder = getGeocoder();

        // If the service doesn't return a geocoder, create our own instance
        if (!geocoder) {
          const accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

          if (!accessToken) {
            console.error("Mapbox access token not found");
            setTimeout(initializeGeocoder, 500);
            return;
          }

          // Create a new geocoder instance with updated icon configuration
          // Add flyTo: false to prevent the geocoder from trying to fly to the result
          geocoder = new MapboxGeocoder({
            accessToken: accessToken,
            mapboxgl: mapboxgl as any,
            placeholder: "Enter an address, city or ZIP code",
            marker: false,
            countries: "us", // Limit to US if that's your requirement
            bbox: [-124.848974, 24.396308, -66.885444, 49.384358], // Continental US bounding box
            proximity: "ip", // Use IP geolocation for proximity bias
            trackProximity: false, // Disable proximity tracking to avoid map dependency
            clearOnBlur: false, // Prevent clearing on blur
            clearAndBlurOnEsc: true,
            flyTo: false, // Disable automatic flying to the result
          });
        }

        // Clear any existing geocoder
        while (geocoderContainerRef.current.firstChild) {
          geocoderContainerRef.current.removeChild(
            geocoderContainerRef.current.firstChild
          );
        }

        // Create a more complete mock map object with a flyTo method
        const mockMap = {
          getZoom: () => 10,
          getCenter: () => ({ lng: -98.5, lat: 39.8 }), // Center of USA
          on: () => {},
          off: () => {},
          flyTo: () => {}, // Add empty flyTo method to prevent errors
        };

        // Use the app's map instance if available, otherwise use our mock
        const mapInstance = (window as any)._mapboxInstance || mockMap;

        // Add the geocoder to the container
        geocoderContainerRef.current.appendChild(geocoder.onAdd(mapInstance));

        // When user selects a result, redirect to site finder with the location
        geocoder.on("result", (e) => {
          if (e.result && e.result.center) {
            // We can navigate to the site-finder page with the coordinates
            const [lng, lat] = e.result.center;
            window.location.href = `/site-finder?lng=${lng}&lat=${lat}`;
          }
        });

        // Style adjustments
        const geocoderContainer = geocoderContainerRef.current.querySelector(
          ".mapboxgl-ctrl-geocoder"
        ) as HTMLElement;

        if (geocoderContainer) {
          geocoderContainer.style.width = "100%";
          geocoderContainer.style.maxWidth = "100%";
          geocoderContainer.style.boxShadow = "none";
          geocoderContainer.style.border = "1px solid #e0e0e0";
          geocoderContainer.style.transition = "background-color 0.3s ease";

          // Add hover effect
          geocoderContainer.addEventListener("mouseenter", () => {
            geocoderContainer.style.backgroundColor = "#f5f5f5";
          });

          geocoderContainer.addEventListener("mouseleave", () => {
            geocoderContainer.style.backgroundColor = "transparent";
          });

          // Responsive border radius
          if (window.innerWidth >= 768) {
            geocoderContainer.style.borderRadius = "12px";
            geocoderContainer.style.setProperty("height", "64px", "important");
          } else {
            geocoderContainer.style.borderRadius = "8px";
            geocoderContainer.style.setProperty("height", "47px", "important");
          }

          // Set placeholder text and style
          const inputEl = geocoderContainer.querySelector(
            "input"
          ) as HTMLInputElement;
          if (inputEl) {
            inputEl.placeholder = "Enter an address, city or ZIP code";
            inputEl.style.padding = "20px";
            inputEl.style.color = "#6B7280"; // text-light-gray
            inputEl.style.backgroundColor = "transparent";

            // Remove border on focus
            inputEl.addEventListener("focus", () => {
              geocoderContainer.style.border = "1px solid #e0e0e0";
            });

            // Restore border on blur
            inputEl.addEventListener("blur", () => {
              geocoderContainer.style.border = "1px solid #e0e0e0";
            });

            if (window.innerWidth >= 768) {
              inputEl.style.setProperty("height", "64px", "important");
              inputEl.style.fontSize = "18px"; // text-body-lg
            } else {
              inputEl.style.setProperty("height", "47px", "important");
              inputEl.style.fontSize = "16px"; // body-lg for mobile
            }
          }

          // Style the suggestions dropdown
          const suggestionsEl = geocoderContainer.querySelector(
            ".suggestions"
          ) as HTMLElement;
          if (suggestionsEl) {
            suggestionsEl.style.zIndex = "1000";
            suggestionsEl.style.width = "100%";
          }

          // Handle icons - Remove search icon at start and toggle close/search icon
          const searchIconStart = geocoderContainer.querySelector(
            ".mapboxgl-ctrl-geocoder--icon-search"
          ) as HTMLElement;
          if (searchIconStart) {
            searchIconStart.style.display = "none";
          }

          // Toggle the clear button and search icon when input has content
          if (inputEl) {
            const clearButton = geocoderContainer.querySelector(
              ".mapboxgl-ctrl-geocoder--button"
            ) as HTMLElement;

            if (clearButton) {
              // Add these styles to center the button vertically
              clearButton.style.position = "absolute";
              clearButton.style.right = "20px";
              clearButton.style.top = "50%";
              clearButton.style.transform = "translateY(-50%)";
              clearButton.style.display = "flex";
              clearButton.style.alignItems = "center";
              clearButton.style.justifyContent = "center";
              clearButton.style.height = "24px";
              clearButton.style.width = "24px";
              clearButton.style.padding = "0";
              clearButton.style.background = "transparent";

              // Initial state - search icon visible
              clearButton.innerHTML = `
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="#6B7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              `;

              // Toggle between search and close icons
              inputEl.addEventListener("input", () => {
                if (inputEl.value.length > 0) {
                  clearButton.innerHTML = `
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M18 6L6 18M6 6L18 18" stroke="#6B7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  `;
                } else {
                  clearButton.innerHTML = `
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="#6B7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  `;
                }
              });

              // Add click handler to clear input
              clearButton.addEventListener("click", () => {
                inputEl.value = "";
                // Trigger input event to update icon
                inputEl.dispatchEvent(new Event("input"));

                // Force update the icon to search icon
                clearButton.innerHTML = `
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="#6B7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  `;
              });
            }
          }
        }

        setGeocoderAdded(true);
      } catch (error) {
        console.warn("Error adding geocoder to landing page:", error);

        // If we reach 5 retries, try a different approach
        if ((window as any)._geocoderRetries >= 5) {
          try {
            // Create a standalone DOM element for the geocoder
            const standaloneContainer = document.createElement("div");
            standaloneContainer.className =
              "mapboxgl-ctrl-geocoder mapboxgl-ctrl";

            // Create a simple input field
            const inputEl = document.createElement("input");
            inputEl.type = "text";
            inputEl.placeholder = "Enter an address, city or ZIP code";
            inputEl.className = "mapboxgl-ctrl-geocoder--input";

            standaloneContainer.appendChild(inputEl);

            // Clear existing content
            while (geocoderContainerRef.current.firstChild) {
              geocoderContainerRef.current.removeChild(
                geocoderContainerRef.current.firstChild
              );
            }

            // Add our custom input
            geocoderContainerRef.current.appendChild(standaloneContainer);

            // Style it
            standaloneContainer.style.width = "100%";
            standaloneContainer.style.maxWidth = "100%";
            standaloneContainer.style.boxShadow = "none";
            standaloneContainer.style.border = "1px solid #e0e0e0";
            standaloneContainer.style.transition = "background-color 0.3s ease";

            // Add hover effect
            standaloneContainer.addEventListener("mouseenter", () => {
              standaloneContainer.style.backgroundColor = "#f5f5f5";
            });

            standaloneContainer.addEventListener("mouseleave", () => {
              standaloneContainer.style.backgroundColor = "transparent";
            });

            // Responsive border radius
            if (window.innerWidth >= 768) {
              standaloneContainer.style.borderRadius = "12px";
              standaloneContainer.style.setProperty(
                "height",
                "64px",
                "important"
              );
            } else {
              standaloneContainer.style.borderRadius = "8px";
              standaloneContainer.style.setProperty(
                "height",
                "47px",
                "important"
              );
            }

            // Input styles
            inputEl.style.padding = "20px";
            inputEl.style.width = "100%";
            inputEl.style.border = "none";
            inputEl.style.color = "#6B7280"; // text-light-gray
            inputEl.style.fontSize = window.innerWidth >= 768 ? "18px" : "16px";
            inputEl.style.height = window.innerWidth >= 768 ? "64px" : "47px";
            inputEl.style.backgroundColor = "transparent";

            // Remove border on focus
            inputEl.addEventListener("focus", () => {
              standaloneContainer.style.border = "1px solid #e0e0e0";
            });

            // Restore border on blur
            inputEl.addEventListener("blur", () => {
              standaloneContainer.style.border = "1px solid #e0e0e0";
            });

            // Handle form submission
            inputEl.addEventListener("keydown", (e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                window.location.href = `/site-finder?q=${encodeURIComponent(
                  inputEl.value
                )}`;
              }
            });

            // Add the search/close icon toggle
            const iconContainer = document.createElement("div");
            iconContainer.style.position = "absolute";
            iconContainer.style.right = "20px";
            iconContainer.style.top = "50%";
            iconContainer.style.transform = "translateY(-50%)";
            iconContainer.style.cursor = "pointer";
            iconContainer.style.display = "flex";
            iconContainer.style.alignItems = "center";
            iconContainer.style.justifyContent = "center";
            iconContainer.style.height = "24px"; // Set fixed height
            iconContainer.innerHTML = `
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="#6B7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            `;

            // Add the icon container after the input
            standaloneContainer.style.position = "relative";
            standaloneContainer.appendChild(iconContainer);

            // Toggle icon based on input content
            inputEl.addEventListener("input", () => {
              if (inputEl.value.length > 0) {
                iconContainer.innerHTML = `
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18 6L6 18M6 6L18 18" stroke="#6B7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                `;
                // Make it clickable to clear input
                iconContainer.onclick = () => {
                  inputEl.value = "";
                  inputEl.dispatchEvent(new Event("input"));
                };
              } else {
                iconContainer.innerHTML = `
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="#6B7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                `;
                iconContainer.onclick = null;
              }
            });

            setGeocoderAdded(true);

            // Stop retrying
            return;
          } catch (fallbackError) {
            console.error("Failed to add fallback input:", fallbackError);
          }
        }

        // Increment retry counter
        (window as any)._geocoderRetries =
          ((window as any)._geocoderRetries || 0) + 1;

        // Continue retrying the main implementation, but less frequently after multiple failures
        const delay = (window as any)._geocoderRetries > 3 ? 1000 : 300;
        setTimeout(initializeGeocoder, delay);
      }
    };

    // Initialize the geocoder with a longer initial delay to ensure DOM is ready
    if (!geocoderAdded) {
      setTimeout(initializeGeocoder, 1000);
    }

    // Listen for map ready event (if we need to coordinate with map initialization elsewhere)
    const handleMapReady = () => {
      if (!geocoderAdded) {
        // If map is ready, initialize immediately
        initializeGeocoder();
      }
    };

    // Listen for window load event as a fallback
    const handleWindowLoad = () => {
      if (!geocoderAdded) {
        initializeGeocoder();
      }
    };

    window.addEventListener(MAP_READY_EVENT, handleMapReady);
    window.addEventListener("load", handleWindowLoad);

    return () => {
      window.removeEventListener(MAP_READY_EVENT, handleMapReady);
      window.removeEventListener("load", handleWindowLoad);
    };
  }, [geocoderAdded]);

  return (
    <section id="home-section" className="pb-8 sm:pb-16">
      <div className="container mx-auto px-4 pt-0 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div
            className="col-span-6 flex flex-col justify-center"
            style={{ padding: "5.82% 0" }}
          >
            <h2 className="text-h2 font-bold text-mid dark:text-white text-start hidden sm:block">
              Find the <span className="text-primary">best sites</span> for your
              Clinical Trials!
            </h2>
            <h3 className="text-28 font-semibold text-mid dark:text-white text-start mb-5 block sm:hidden">
              Find the <span className="text-primary">best sites</span> for your
              Clinical Trials!
            </h3>

            {/* Image shown only on small screens */}
            <div className="block sm:hidden">
              <img
                src="/images/Landing/banner-image.png"
                alt="Clinical trials illustration"
                className="w-auto h-auto max-w-full mx-auto"
              />
            </div>

            {/* Geocoder Search Box */}
            <div className="max-w-md relative mt-10">
              <div
                ref={geocoderContainerRef}
                className="geocoder-container w-full"
                style={{
                  minHeight:
                    window.innerWidth >= 768 ? "64px" : "47px !important",
                }}
              ></div>
            </div>
          </div>

          {/* Image for medium and large screens only */}
          <div className="col-span-6 hidden sm:flex justify-center relative items-center">
            <img
              src="/images/Landing/banner-image.png"
              alt="Clinical trials illustration"
              className="w-auto h-auto max-w-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Landing;
