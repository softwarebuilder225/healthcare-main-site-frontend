// This file configures the initialization of Sentry on the server.
// The config you add here will be used whenever the server handles a request.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

const isLocalhost =
  process.env.NODE_ENV === "development" &&
  (typeof window === "undefined"
    ? process.env.VERCEL_URL === undefined
    : window.location.hostname === "localhost");

Sentry.init({
  dsn: "https://770cdfca995d41dd317fa2424eb72cd6@o4507149644464128.ingest.us.sentry.io/4509275540291584",

  // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
  tracesSampleRate: 1,

  environment: process.env.NODE_ENV || "development",
  debug: process.env.NODE_ENV === "development", // Enable debug in development
  enabled: !isLocalhost, // Disable in localhost, enable in both development and production
});
