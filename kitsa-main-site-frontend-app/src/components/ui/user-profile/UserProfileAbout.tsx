import React from "react";

import { EditOutlined } from "@ant-design/icons";
import { UserAnswer } from "@/types/user";

interface UserProfileAboutProps {
  answers: UserAnswer;
  editable?: boolean;
  setEditAboutOpen?: (open: boolean) => void;
}

export default function UserProfileAbout({
  answers,
  editable = false,
  setEditAboutOpen,
}: UserProfileAboutProps) {
  const cardBase =
    "flex flex-col gap-4 pb-4 pt-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD] shadow-md";

  return (
    <div className={`${cardBase}`}>
      {/* EditOutlined */}
      {editable && (
        <button
          onClick={() => setEditAboutOpen?.(true)}
          className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600 transition-colors z-10"
          title="Edit About"
        >
          <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
        </button>
      )}
      <h3 className="flex text-base px-4 font-medium text-[#133882] items-center">
        About
      </h3>
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-0">
        <div className="flex flex-1 items-start text-left px-4 sm:px-8">
          <p className="text-sm text-gray-600 leading-relaxed">
            {answers?.basic_information?.personal_bio || (
              <span className="text-gray-400">No bio added yet.</span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
