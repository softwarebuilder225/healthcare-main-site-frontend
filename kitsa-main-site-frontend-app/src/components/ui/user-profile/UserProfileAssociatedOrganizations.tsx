import React from "react";
import Link from "next/link";
import { EditOutlined } from "@ant-design/icons";
import { Building2 } from "lucide-react";
import { UserInfoProfile } from "@/types/user-profile";
import ProfileCard from "@/components/ui/user-profile/ProfileCard";

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

export default function UserProfileAssociatedOrganizations({
  userInfo,
  setEditOrgsOpen,
}: {
  userInfo: UserInfoProfile;
  setEditOrgsOpen?: (open: boolean) => void;
}) {
  const orgs = userInfo.associated_orgs ?? [];

  return (
    <ProfileCard>
      <div className="px-6 pt-5 pb-3 flex items-center justify-between border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary/5 flex items-center justify-center flex-shrink-0">
            <Building2 className="h-4 w-4 text-primary" />
          </div>
          <h3 className="text-[14px] font-semibold text-foreground">Associated Organizations</h3>
        </div>
        {setEditOrgsOpen && (
          <button
            onClick={() => setEditOrgsOpen(true)}
            className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-muted-foreground transition-colors"
            title="Edit Associated Organizations"
          >
            <EditOutlined style={{ fontSize: "15px" }} />
          </button>
        )}
      </div>
      <div className="px-6 py-4 flex flex-col gap-[8px]">
        {orgs.map((org) => {
          const rowClass =
            "flex items-center gap-3 p-[10px_14px] rounded-lg bg-[#f8f9fb] border border-[#e8edf5]";
          const logoBox = (
            <div className="w-9 h-9 rounded-[7px] bg-[#133882] flex items-center justify-center text-white text-[13px] font-bold flex-shrink-0">
              {getInitials(org.name)}
            </div>
          );
          const content = (
            <>
              {logoBox}
              <div>
                <p className="text-[14px] font-semibold text-[#0f1a2e]">{org.name}</p>
                {org.role && (
                  <p className="text-[12px] text-[#6b7280] mt-[1px]">
                    {org.role}{org.is_active ? " · Active" : ""}
                  </p>
                )}
              </div>
            </>
          );

          return org.profile_id ? (
            <Link key={org.id} href={`/o/${org.profile_id}`} className={`${rowClass} hover:border-[#c7d2fe] transition-colors`}>
              {content}
            </Link>
          ) : (
            <div key={org.id} className={rowClass}>
              {content}
            </div>
          );
        })}
        {orgs.length === 0 && (
          <p className="text-[14px] text-muted-foreground">No organizations yet.</p>
        )}
      </div>
    </ProfileCard>
  );
}
