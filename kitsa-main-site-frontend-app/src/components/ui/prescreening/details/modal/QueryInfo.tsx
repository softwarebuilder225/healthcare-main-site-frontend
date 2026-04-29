"use client";

import React from "react";
import { CloseOutlined } from "@ant-design/icons";

interface Query {
  query_display_id: string;
  query_text: string;
}

interface Criteria {
  criteria_text?: string;
  query_map?: string;
  queries?: Query[];
}

interface QueryInfoModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  criteria?: Criteria;
}

const QueryInfoModal: React.FC<QueryInfoModalProps> = ({
  open,
  setOpen,
  criteria,
}) => {
  const handleClose = () => {
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen p-4">
        {/* Background overlay */}
        <div
          className="fixed inset-0 bg-foreground/50 transition-opacity"
          onClick={handleClose}
        />

        {/* Modal panel */}
        <div className="relative z-10 inline-block w-full max-w-7xl p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-card shadow-xl rounded-2xl">
          <div className="relative">
            {/* Close button */}
            <button
              onClick={handleClose}
              className="absolute right-[-20px] top-[-40px] p-2 text-muted-foreground hover:text-muted-foreground transition-colors"
              aria-label="Close"
            >
              <CloseOutlined className="w-5 h-5" />
            </button>

            <div className="space-y-4 mt-4">
              {/* Header Row */}
              <div className="flex border-t border-b border-border p-4">
                <div className="w-[37.5%]">
                  <h6 className="text-sm font-medium text-[#212121]">
                    Criteria Text
                  </h6>
                </div>
                <div className="w-[25%]">
                  <h6 className="text-sm font-medium text-[#212121]">
                    Query Mapping Relation
                  </h6>
                </div>
                <div className="w-[37.5%]">
                  <h6 className="text-sm font-medium text-[#212121] text-center">
                    Queries
                  </h6>
                </div>
              </div>

              {/* Content Row */}
              <div className="flex">
                {/* Criteria Text Column */}
                <div className="w-[37.5%] pt-4">
                  <div className="pr-5">
                    <p className="text-[#212121] text-sm">
                      {criteria?.criteria_text || "No criteria text available"}
                    </p>
                  </div>
                </div>

                {/* Query Mapping Relation Column */}
                <div className="w-[25%] pt-4">
                  <div className="pr-5">
                    <p className="text-[#212121] text-sm line-clamp-3">
                      {criteria?.query_map || "No query mapping available"}
                    </p>
                  </div>
                </div>

                {/* Queries Column */}
                <div className="w-[37.5%]">
                  <div className="space-y-4">
                    {(criteria?.queries || []).map((query, index) => (
                      <React.Fragment key={index}>
                        <div>
                          <p className="text-[#212121] text-sm">
                            <span className="font-semibold">
                              {query.query_display_id}
                              {query.query_display_id && "."}&nbsp;
                            </span>
                            {query.query_text}
                          </p>
                        </div>
                        {index < (criteria?.queries?.length || 0) - 1 && (
                          <div className="border-t border-border my-3" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QueryInfoModal;
