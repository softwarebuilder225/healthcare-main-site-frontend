import React from "react";

import { EditOutlined, LinkOutlined } from "@ant-design/icons";
import Table from "@/components/ui/table/Table";
import { UserAnswer } from "@/types/user";

const formatPublicationDate = (value: string | undefined): string => {
  if (!value) return "";
  const [year, month] = value.split("-");
  if (!year) return value;
  if (!month) return year;
  const date = new Date(Number(year), Number(month) - 1);
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short" });
};

const EmptyHint = ({ text }: { text: string }) => (
  <p className="text-sm text-gray-400 italic">{text}</p>
);

export default function UserProfilePublications({
  answers,
  editable = false,
  setEditResearchOpen,
}: {
  answers: UserAnswer;
  editable?: boolean;
  setEditResearchOpen?: (open: boolean) => void;
}) {
  const cardBase =
    "flex flex-col gap-4 pb-4 pt-4 rounded-[12px] bg-white relative border border-solid border-[#DDDDDD] shadow-md";

  const publications =
    answers?.team_expertise?.personal_research_publications ?? [];

  // Compute totals from individual publication entries
  const totalPublications = publications.length;
  const totalTrialsLed = publications.reduce(
    (sum, p) => sum + (Number(p.trials_led) || 0),
    0
  );
  const totalPatientsEnrolled = publications.reduce(
    (sum, p) => sum + (Number(p.patients_enrolled) || 0),
    0
  );

  const hasAnyTrials = publications.some((p) => p.trials_led != null);
  const hasAnyPatients = publications.some((p) => p.patients_enrolled != null);

  const summaryItems = [
    { label: "Publications", value: totalPublications, show: true },
    {
      label: "Trials Led",
      value: totalTrialsLed,
      show: hasAnyTrials,
    },
    {
      label: "Patients Enrolled",
      value: totalPatientsEnrolled.toLocaleString(),
      show: hasAnyPatients,
    },
  ].filter((item) => item.show);

  return (
    <div className={`${cardBase}`}>
      {editable && (
        <button
          onClick={() => setEditResearchOpen?.(true)}
          className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600 transition-colors z-10"
          title="Edit Research & Publications"
        >
          <EditOutlined style={{ fontSize: "16px", color: "#4A5565" }} />
        </button>
      )}
      <h3 className="flex text-base px-4 font-medium text-[#133882] items-center">
        Research &amp; Publications
      </h3>
      <div className="px-4 sm:px-8">
        {/* ── Summary strip — only shown when there are publications ──── */}
        {totalPublications > 0 && summaryItems.length > 0 && (
          <div
            className={`grid grid-cols-${summaryItems.length} divide-x divide-gray-200 border border-gray-200 rounded-xl mb-4`}
          >
            {summaryItems.map(({ label, value }) => (
              <div key={label} className="flex flex-col items-center py-3 px-2">
                <span className="text-lg font-bold text-[#101828]">
                  {value}
                </span>
                <span className="text-xs text-gray-500 text-center mt-0.5">
                  {label}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* ── Publications table ────────────────────────────────────────── */}
        {publications.length ? (
          <Table
            id="publications-table"
            columns={[
              {
                label: "Title",
                accessor: "title",
                sortable: true,
                renderCell: (row: any) => (
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-medium text-[#101828]">
                        {row.title}
                      </p>
                      {row.url && (
                        <a
                          href={row.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-500 hover:text-blue-700 flex-shrink-0"
                          title="Open publication"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <LinkOutlined style={{ fontSize: "12px" }} />
                        </a>
                      )}
                    </div>
                    {row.authors && (
                      <p className="text-xs text-gray-400 mt-0.5 truncate max-w-xs">
                        {row.authors}
                      </p>
                    )}
                    <p className="text-xs text-gray-500 mt-0.5">
                      {[row.journal, formatPublicationDate(row.year)]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {row.doi && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        DOI: {row.doi}
                      </p>
                    )}
                  </div>
                ),
              },
              {
                label: "Citations",
                accessor: "citations",
                sortable: true,
                renderCell: (row: any) => (
                  <span className="text-sm text-gray-600">
                    {row.citations ?? "—"}
                  </span>
                ),
              },
              {
                label: "Trials Led",
                accessor: "trials_led",
                sortable: true,
                renderCell: (row: any) => (
                  <span className="text-sm text-gray-600">
                    {row.trials_led ?? "—"}
                  </span>
                ),
              },
              {
                label: "Patients Enrolled",
                accessor: "patients_enrolled",
                sortable: true,
                renderCell: (row: any) => (
                  <span className="text-sm text-gray-600">
                    {row.patients_enrolled != null
                      ? row.patients_enrolled.toLocaleString()
                      : "—"}
                  </span>
                ),
              },
            ]}
            data={publications}
            loading={false}
            searchPlaceholder="Search publications..."
            filters={[]}
            onFilterChange={() => {}}
            onApplyFilters={() => {}}
            onRemoveFilter={() => {}}
            onResetFilters={() => {}}
          />
        ) : (
          <EmptyHint text="No publications yet." />
        )}
      </div>
    </div>
  );
}
