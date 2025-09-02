"use client";

import { useEffect, useState } from "react";

import MainHero from "./MainHero";
import FeaturedSites from "./FeaturedSites";
import BenefitsSection from "./BenefitsSection";
import GetInTouch from "./GetInTouch";

export default function Home() {
  const [headerHeight, setHeaderHeight] = useState(0);

  const [messages, setMessages] = useState<any[]>([]);
  const [status, setStatus] = useState("Connecting...");

  useEffect(() => {
    const socket = new WebSocket(
      "ws://localhost:3000/ws/abp/protocol/23/ws/34"
    );

    socket.onopen = () => {
      setStatus("Connected");
      socket.send("Hello from Next.js client!");
    };

    socket.onmessage = (event) => {
      setMessages((prev) => [...prev, event.data]);
    };

    socket.onerror = (error) => {
      console.error("WebSocket error:", error);
      setStatus("Error");
    };

    socket.onclose = () => {
      setStatus("Disconnected");
    };

    // Clean up on unmount
    return () => {
      socket.close();
    };
  }, []);

  useEffect(() => {
    // Get the header element and its height
    const headerElement = document.querySelector("header");
    if (headerElement) {
      const height = headerElement.offsetHeight;
      setHeaderHeight(height);
    }

    // Update on resize
    const handleResize = () => {
      const headerElement = document.querySelector("header");
      if (headerElement) {
        const height = headerElement.offsetHeight;
        setHeaderHeight(height);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <main
      style={{
        minHeight: `calc(100dvh - ${headerHeight}px)`,
        marginTop: `${headerHeight}px`,
      }}
    >
      <div style={{ padding: 20 }}>
        <h1>WebSocket Test</h1>
        <p>Status: {status}</p>
        <h2>Messages:</h2>
        <ul>
          {messages.map((msg, idx) => (
            <li key={idx}>{msg}</li>
          ))}
        </ul>
      </div>
      <MainHero />
      <FeaturedSites />
      <BenefitsSection />
      <GetInTouch />
    </main>
  );
}
