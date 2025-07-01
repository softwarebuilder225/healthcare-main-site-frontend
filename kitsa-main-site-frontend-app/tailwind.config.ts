import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        inter: ["var(--font-inter)"],
      },
      colors: {
        primary: {
          DEFAULT: "#3395FF",
          0: "#F8F8F8",
          50: "#F0F7FF",
          100: "#E0EEFF",
          200: "#C2DDFF",
          300: "#A3CCFF",
          400: "#3395FF",
          500: "#3395FF",
          600: "#0073FF",
          700: "#0057C2",
          800: "#004099",
          900: "#002F70",
        },
        secondary: {
          DEFAULT: "#F1F1F1",
          50: "#F8F8F8",
          100: "#F1F1F1",
          200: "#E2E2E2",
          300: "#C4C4C4",
          400: "#A0A0A0",
          500: "#717171",
          600: "#5A5A5A",
          700: "#3E3E3E",
          800: "#292929",
          900: "#111111",
        },
        tertiary: "#E2E2E2",
        brand: {
          DEFAULT: "#3395FF",
          subtle: "#F0F7FF",
        },
        success: {
          DEFAULT: "#00C853",
          50: "#EDFCF2",
          100: "#D3F8DF",
          200: "#A7F1C1",
          300: "#79E6A1",
          400: "#4CD97F",
          500: "#00C853",
          600: "#00A846",
          700: "#008A05",
          800: "#006D04",
          900: "#005303",
        },
        warning: {
          DEFAULT: "#FFAB00",
          50: "#FFF9EB",
          100: "#FFF0C2",
          200: "#FFE599",
          300: "#FFD96F",
          400: "#FFC233",
          500: "#FFAB00",
          600: "#E09600",
          700: "#C28100",
          800: "#9E6900",
          900: "#7A5200",
        },
        error: {
          DEFAULT: "#F43F5E",
          50: "#FFF1F2",
          100: "#FFE4E6",
          200: "#FECDD3",
          300: "#FDA4AF",
          400: "#FB7185",
          500: "#F43F5E",
          600: "#E11D48",
          700: "#BE123C",
          800: "#9F1239",
          900: "#881337",
        },
        border: {
          default: "#C4C4C4",
          strong: "#A0A0A0",
          brand: "#0073FF",
          success: "#00A846",
          warning: "#E09600",
          error: "#E11D48",
        },
        link: {
          DEFAULT: "#8c8c8c",
          50: "#757575",
          100: "#595959",
          200: "#454545",
          300: "#262626",
          400: "#1E293B",
        },
        text: {
          primary: "#111111",
          secondary: "#3E3E3E",
          tertiary: "#717171",
          disabled: "#A0A0A0",
          brand: "#006FE7",
          brand1: "#133882",
          brand2: "#4B679F",
          success: "#008A05",
          warning: "#C28100",
          error: "#BE123C",
          high: "#030405",
          "high-light": "#1A1D2A",
          mid: "#2B303B",
          "mid-light": "#4F4F4F",
          low: "#525866",
          "dark-gray": "#212121",
          "mid-gray": "#757575",
          "light-gray": "#9E9E9E",
        },
      },
      spacing: {
        "60%": "60%",
        "70%": "70%",
        "82": "82px",
      },
      letterSpacing: {
        widest: "0.515em",
      },
      fontSize: {
        h1: ["56px", "120%"],
        h2: ["40px", "130%"],
        h3: ["32px", "130%"],
        "28": ["28px", "130%"],
        h4: ["24px", "140%"],
        "body-lg": ["18px", "150%"],
        body: ["16px", "150%"],
        "body-sm": ["14px", "150%"],
        "primary-button": [
          "16px",
          {
            lineHeight: "120%",
            fontWeight: "500",
          },
        ],
        link: [
          "16px",
          {
            lineHeight: "150%",
            fontWeight: "500",
          },
        ],
        "sub-link": [
          "16px",
          {
            lineHeight: "120%",
            fontWeight: "500",
          },
        ],
        label: ["14px", "130%"],
        button: [
          "14px",
          {
            lineHeight: "18px",
            fontWeight: "500",
          },
        ],
        caption: ["12px", "150%"],
        "label-xs": ["10px", "auto"],
        sm: "0.875rem", // Customize text-sm (14px)
        xs: "0.75rem", // 12px
        base: "1rem", // 16px
        lg: "1.125rem", // 18px
        xl: "1.25rem", // 20px
        "2xl": "1.5rem", // 24px
        "3xl": "1.875rem", // 30px
        "4xl": "2.25rem", // 36px
      },
      boxShadow: {
        card: "-2px 0px 5px #0000002e",
        responsive: "-5px 5px 5px 0px #0000001c",
      },
    },
  },
  plugins: [],
};
export default config;
