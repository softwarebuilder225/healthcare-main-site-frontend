"use client";
import Image from "next/image";
import RequireAuth from "@/components/contexts/RequireAuth";
import { useRouter } from "next/navigation";

export default function AccountSettingsPage() {
  const router = useRouter();

  const handleCardClick = (path: string) => {
    router.push(path);
  };

  return (
    <RequireAuth>
      <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md py-8 px-6">
        <h1 className="text-2xl leading-[1.4] text-foreground font-semibold mb-8">
          Account Settings
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Profile & Contact Card */}
          <div
            className="bg-card rounded-2xl shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05),0_8px_16px_-2px_rgba(0,0,0,0.3)] p-6 h-[188px] flex flex-col cursor-pointer hover:shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1),0_8px_16px_-2px_rgba(0,0,0,0.4)] transition-shadow"
            onClick={() => handleCardClick("/account-settings/profile-contact")}
          >
            <div className="mb-4">
              <div className="w-12 h-12 flex items-center justify-center">
                <Image
                  src="/images/AccountSettings/profile-line.png"
                  alt="Profile & Contact"
                  width={40}
                  height={40}
                />
              </div>
            </div>
            <h2 className="text-base text-[#212121] font-medium">
              Profile & Contact
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Manage your personal details, contact information, and site
              information
            </p>
          </div>

          {/* Security Card */}
          <div
            className="bg-card rounded-2xl shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05),0_8px_16px_-2px_rgba(0,0,0,0.3)] p-6 h-[188px] flex flex-col cursor-pointer hover:shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1),0_8px_16px_-2px_rgba(0,0,0,0.4)] transition-shadow"
            onClick={() => handleCardClick("/account-settings/security")}
          >
            <div className="mb-4">
              <div className="w-12 h-12 flex items-center justify-center">
                <Image
                  src="/images/AccountSettings/security.png"
                  alt="Security"
                  width={40}
                  height={40}
                />
              </div>
            </div>
            <h2 className="text-base text-[#212121] font-medium">Security</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Change your password effortlessly in a single click
            </p>
          </div>

          {/* Preferences Card */}
          {/* <div
            className="bg-card rounded-2xl shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05),0_8px_16px_-2px_rgba(0,0,0,0.3)] p-6 h-[188px] flex flex-col cursor-pointer hover:shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1),0_8px_16px_-2px_rgba(0,0,0,0.4)] transition-shadow"
            onClick={() => handleCardClick("/account-settings/preferences")}
          >
            <div className="mb-4">
              <div className="w-12 h-12 flex items-center justify-center">
                <Image
                  src="/images/AccountSettings/preference.png"
                  alt="Preferences"
                  width={40}
                  height={40}
                />
              </div>
            </div>
            <h2 className="text-base text-[#212121] font-medium">
              Preferences
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Customize your account experience, notifications, and display
              settings
            </p>
          </div> */}
        </div>
      </div>
    </RequireAuth>
  );
}
