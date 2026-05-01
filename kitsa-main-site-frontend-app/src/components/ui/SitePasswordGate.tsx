"use client";

import { useEffect, useState, useRef } from "react";

const STORAGE_KEY = "kitsa_site_access";
const CORRECT_PASSWORD = "kitsa@0706";
const LIFETIME_MS = 12 * 60 * 60 * 1000; // 12 hours

function isAccessValid(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const { grantedAt } = JSON.parse(raw) as { grantedAt: number };
    return Date.now() - grantedAt < LIFETIME_MS;
  } catch {
    return false;
  }
}

function grantAccess() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ grantedAt: Date.now() }));
}

export default function SitePasswordGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const [status, setStatus] = useState<"loading" | "locked" | "unlocked">(
    "loading"
  );
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);
  const [shaking, setShaking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Only enforce the gate when explicitly enabled via env var.
    // Set NEXT_PUBLIC_ENABLE_PASSWORD_GATE=true in dev/staging deployments.
    if (process.env.NEXT_PUBLIC_ENABLE_PASSWORD_GATE !== "true") {
      setStatus("unlocked");
      return;
    }
    setStatus(isAccessValid() ? "unlocked" : "locked");
  }, []);

  useEffect(() => {
    if (status === "locked") {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [status]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (input === CORRECT_PASSWORD) {
      grantAccess();
      setStatus("unlocked");
    } else {
      setError(true);
      setShaking(true);
      setInput("");
      setTimeout(() => setShaking(false), 500);
    }
  }

  if (status === "loading") return null;
  if (status === "unlocked") return <>{children}</>;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#f3f4f6]">
      <div className="w-full max-w-sm px-4">
        <form
          onSubmit={handleSubmit}
          className={`bg-white rounded-2xl shadow-lg px-8 py-10 flex flex-col items-center gap-5 ${shaking ? "animate-shake" : ""
            }`}
        >
          {/* Lock icon */}
          <div className="w-14 h-14 rounded-full bg-indigo-50 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-7 h-7 text-indigo-400"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"
              />
            </svg>
          </div>

          <div className="text-center">
            <h1 className="text-xl font-semibold text-gray-900">
              Password Required
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Enter the password to access this site.
            </p>
          </div>

          <div className="w-full flex flex-col gap-2">
            <input
              ref={inputRef}
              type="password"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setError(false);
              }}
              placeholder="Password"
              className={`w-full rounded-lg border px-4 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-indigo-400 focus:border-transparent ${error
                  ? "border-red-400 bg-red-50 placeholder-red-300"
                  : "border-gray-300 bg-gray-50"
                }`}
              autoComplete="current-password"
            />
            {error && (
              <p className="text-xs text-red-500 text-center">
                Incorrect password. Please try again.
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-indigo-500 hover:bg-indigo-600 active:bg-indigo-700 text-white font-medium py-2.5 text-sm transition"
          >
            Enter
          </button>
        </form>
      </div>

      <style jsx global>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%       { transform: translateX(-8px); }
          40%       { transform: translateX(8px); }
          60%       { transform: translateX(-5px); }
          80%       { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.45s ease-in-out;
        }
      `}</style>
    </div>
  );
}
