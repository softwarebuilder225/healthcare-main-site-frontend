// This file configures the initialization of Sentry on the client.
// The added config here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

const isLocalhost =
  process.env.NODE_ENV === "development" &&
  (typeof window === "undefined"
    ? process.env.VERCEL_URL === undefined
    : window.location.hostname === "localhost");

Sentry.init({
  dsn: "https://770cdfca995d41dd317fa2424eb72cd6@o4507149644464128.ingest.us.sentry.io/4509275540291584",

  // Add optional integrations for additional features
  integrations: [Sentry.replayIntegration()],

  // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
  tracesSampleRate: 1,

  // Define how likely Replay events are sampled.
  // This sets the sample rate to be 10%. You may want this to be 100% while
  // in development and sample at a lower rate in production
  replaysSessionSampleRate: 0.1,

  // Define how likely Replay events are sampled when an error occurs.
  replaysOnErrorSampleRate: 1.0,

  // Setting this option to true will print useful information to the console while you're setting up Sentry.
  debug: process.env.NODE_ENV === "development", // Enable debug in development
  enabled: !isLocalhost, // Disable in localhost, enable in both development and production
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
