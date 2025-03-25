// src/app/(auth)/home/page.tsx
"use client";

import { useAuth } from "@/components/Auth/AuthContext";
import AuthenticatedLayout from "@/components/Layout/AuthenticatedLayout";
import Link from "next/link";

export default function AuthHomePage() {
  const { user } = useAuth();

  return (
    <AuthenticatedLayout>
      <div className="container mx-auto py-12">
        <h1 className="text-3xl font-bold">Home Dashboard</h1>
        <p className="mt-4">Welcome back, {user?.name || "User"}!</p>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Quick Links</h2>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/auth/sites"
                  className="text-primary hover:underline"
                >
                  Sites
                </Link>
              </li>
              <li>
                <Link
                  href="/auth/sponsors"
                  className="text-primary hover:underline"
                >
                  Sponsors
                </Link>
              </li>
              <li>
                <Link
                  href="/site-finder"
                  className="text-primary hover:underline"
                >
                  Site Finder
                </Link>
              </li>
            </ul>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Account</h2>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/auth/profile"
                  className="text-primary hover:underline"
                >
                  Profile
                </Link>
              </li>
              <li>
                <Link
                  href="/auth/settings"
                  className="text-primary hover:underline"
                >
                  Settings
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
