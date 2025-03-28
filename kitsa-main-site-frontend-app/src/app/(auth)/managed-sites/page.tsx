"use client";

import RequireAuth from "@/components/Contexts/RequireAuth";
import AuthenticatedLayout from "@/components/Layout/AuthenticatedLayout";

export default function SavedSitesPage() {
  return (
    <RequireAuth>
      <AuthenticatedLayout>
        <div className="container mx-auto mt-6 md:mt-14 py-4 md:py-8 px-4 md:px-6">
          <h1 className="text-xl md:text-h4 text-secondary-900 font-semibold mb-4 md:mb-8">
            Managed Sites
          </h1>

          <div className="space-y-4"></div>
        </div>
      </AuthenticatedLayout>
    </RequireAuth>
  );
}
