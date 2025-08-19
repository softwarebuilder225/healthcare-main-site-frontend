"use client";
import React from "react";

import { CheckCircleOutlined } from "@ant-design/icons";
import Button from "@/components/ui/Button";

export default function AuditTrails() {
  return (
    <>
      {/* Audit Trail */}
      <div className="bg-transparent border border-gray-200 rounded-2xl p-6">
        <h4 className="font-semibold text-gray-900 mb-4 text-sm">
          Audit Trail
        </h4>
        <div className="pl-2">
          <p className="text-gray-500 text-xs font-medium mb-2">Today</p>
          <div className="space-y-1 mb-4">
            <div className="flex items-center gap-1">
              <div className="mt-1">
                <div className="bg-blue-50 rounded-lg p-2 aspect-square">
                  <CheckCircleOutlined className="text-blue-500 text-base" />
                </div>
              </div>
              <div>
                <p className="text-gray-900 font-medium text-xs">
                  Mike Chen marked `Approved`
                  <Button
                    variant="secondary"
                    title="Version 2.1"
                    className="ml-2 border-transparent bg-gray-100 text-gray-500 rounded-2xl text-xs font-medium px-3 py-1 hover:bg-gray-200 hover:text-[#0958D9]"
                  />
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
