import React from "react";
import ResultsTable from "./ResultsTable";
import { CarePlanItem } from "@/types/volunteers";

interface CarePlansTableProps {
  data: CarePlanItem[];
  searchText?: string;
}

const decodeHtml = (html: string): string => {
  if (typeof window === "undefined") {
    // Server-side rendering fallback
    return html
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
  }

  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
};

const containsHtmlTags = (str: string): boolean => {
  // Simple check: if string contains <tag> patterns
  const htmlTagPattern = /<\/?[a-z][\s\S]*>/i;
  return htmlTagPattern.test(str);
};

const CarePlansTable: React.FC<CarePlansTableProps> = ({
  data,
  searchText,
}) => {
  const columns = [
    {
      accessor: "created_date",
      name: "Created",
      highlight: true,
    },
    {
      accessor: "care_plan_text",
      name: "Text",
      highlight: true,
      render: (value: string) => {
        const decoded = decodeHtml(value);

        if (containsHtmlTags(decoded)) {
          if (typeof window === "undefined") {
            // Server-side rendering fallback - strip HTML tags
            return decoded.replace(/<[^>]*>/g, "");
          }

          const div = document.createElement("div");
          div.innerHTML = decoded;
          return div.textContent || div.innerText || "";
        }

        return value;
      },
    },
  ];

  return <ResultsTable columns={columns} searchText={searchText} data={data} />;
};

export default CarePlansTable;
