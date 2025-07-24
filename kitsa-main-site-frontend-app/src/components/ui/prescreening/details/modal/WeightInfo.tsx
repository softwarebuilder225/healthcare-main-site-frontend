"use client";

import React from "react";
import { CloseOutlined } from "@ant-design/icons";

import { weightOptions } from "@/constants/prescreening";

interface WeightInfoModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const WeightInfoModal: React.FC<WeightInfoModalProps> = ({ open, setOpen }) => {
  const handleClose = () => {
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen p-4">
        {/* Background overlay */}
        <div
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={handleClose}
        />

        {/* Modal panel */}
        <div className="relative z-10 inline-block w-full max-w-xs p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-2xl">
          <div className="relative">
            {/* Close button */}
            <button
              onClick={handleClose}
              className="absolute right-[-20px] top-[-30px] p-2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close"
            >
              <CloseOutlined className="w-5 h-5" />
            </button>

            <div className="space-y-4 mt-4">
              {/* Header Row */}
              <div className="flex border-t border-b border-gray-200 p-4">
                <div className="w-[50%] flex items-center">
                  <h6 className="text-sm font-medium text-gray-900">
                    Weight Category
                  </h6>
                </div>
                <div className="w-[50%]">
                  <h6 className="text-sm font-medium text-gray-900">
                    Weight Percentage
                  </h6>
                </div>
              </div>

              {/* Content Rows */}
              <div className="space-y-4">
                {weightOptions.map((option) => (
                  <div key={option.id} className="flex py-2 text-sm">
                    <div className="w-[50%]">
                      <div className="flex items-center">
                        <div
                          className="w-4 h-4 mr-2 rounded"
                          style={{ backgroundColor: option.backgroundColor }}
                        />
                        <span className="text-gray-700">{option.label}</span>
                      </div>
                    </div>
                    <div className="w-[50%]">
                      <span className="text-gray-700">
                        {option.percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeightInfoModal;
