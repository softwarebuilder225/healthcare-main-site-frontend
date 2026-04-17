import React from "react";
import Link from "next/link";

import { EditOutlined } from "@ant-design/icons";
import { UserInfoProfile } from "@/types/user-profile";

export default function UserProfileAssociatedOrganizations({
  userInfo,
  setEditOrgsOpen,
}: {
  userInfo: UserInfoProfile;
  setEditOrgsOpen?: (open: boolean) => void;
}) {
  const cardBase =
    "flex flex-col gap-4 pb-4 pt-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD] shadow-md";

  const orgs = userInfo.associated_orgs ?? [];

  return (
    <div className={`${cardBase}`}>
      {setEditOrgsOpen && (
        <button
          onClick={() => setEditOrgsOpen(true)}
          className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600 transition-colors z-10"
          title="Edit Associated Organizations"
        >
          <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
        </button>
      )}
      <h3 className="flex text-base px-4 font-medium text-[#133882] items-center">
        Associated Organizations
      </h3>
      <div className="flex flex-wrap gap-2 px-4 sm:px-8 pb-2">
        {orgs.map((org) => {
          const chipClass = `inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium border transition-colors ${org.is_public
            ? "bg-blue-50 text-blue-700 border-blue-200"
            : "bg-gray-100 text-gray-500 border-gray-200"
          }`;
          const title = org.is_public ? "Public · visible on profile" : "Private · hidden from profile";
          return org.profile_id ? (
            <Link
              key={org.id}
              href={`/o/${org.profile_id}`}
              title={title}
              className={`${chipClass} hover:opacity-80 cursor-pointer`}
            >
              {org.name}
            </Link>
          ) : (
            <span key={org.id} title={title} className={chipClass}>
              {org.name}
            </span>
          );
        })}
      </div>
    </div>
  );
}
