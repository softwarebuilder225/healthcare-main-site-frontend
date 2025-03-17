// src/app/(site)/site-finder/Mapbox/geoCoderStyle.ts

// Create a global style element for mobile geocoder styling
export const addGeocoderStyles = () => {
  // Check if the style has already been added
  if (document.getElementById("geocoder-custom-styles")) {
    return;
  }
  const styleElement = document.createElement("style");
  styleElement.id = "geocoder-custom-styles";
  styleElement.textContent = `
    /* Mobile geocoder specific styles */
    @media (max-width: 767px) {
      /* Make the mobile geocoder look like the desktop version */
      .geocoder-container .mapboxgl-ctrl-geocoder {
        min-width: 100%;
        width: 100%;
        max-width: none;
        border-radius: 4px;
        height: 36px !important;
        min-height: 36px !important;
        font-size: 15px;
        box-shadow: none !important;
        border: 1px solid #e0e0e0;
      }
      
      .geocoder-container .mapboxgl-ctrl-geocoder--input {
        height: 36px !important;
        padding: 6px 35px !important;
        font-size: 15px !important;
        color: #404040;
      }
      
      /* Remove the focus outline/border */
      .geocoder-container .mapboxgl-ctrl-geocoder--input:focus {
        outline: none !important;
        box-shadow: none !important;
        border-color: transparent !important;
      }
      
      .geocoder-container .mapboxgl-ctrl-geocoder--icon-search {
        position: absolute;
        top: 50% !important;
        left: 10px;
        transform: translateY(-50%) !important;
      }
      
      .geocoder-container .mapboxgl-ctrl-geocoder--icon-close {
        position: absolute;
        top: 50% !important;
        right: 10px;
        transform: translateY(-50%) !important;
        margin-top: 0 !important;
      }
      
      .geocoder-container .mapboxgl-ctrl-geocoder--button {
        top: 50% !important;
        transform: translateY(-50%) !important;
      }
      
      .geocoder-container .mapboxgl-ctrl-geocoder--pin-right > * {
        top: 50% !important;
        transform: translateY(-50%) !important;
      }
      
      /* Adjust suggestions panel to match map version */
      .geocoder-container .suggestions {
        margin-top: 6px !important;
        border-radius: 4px !important;
        font-size: 15px;
        box-shadow: 0 0 10px rgba(0,0,0,0.1) !important;
      }
      
      .geocoder-container .suggestions > li > a {
        padding: 6px 10px;
        color: #404040;
      }
      
      .geocoder-container .suggestions > .active > a,
      .geocoder-container .suggestions > li > a:hover {
        color: #404040;
        background-color: #f3f3f3;
      }
    }
  `;
  document.head.appendChild(styleElement);
};
