import React, { useState } from "react";
import { DownOutlined, RightOutlined, LeftOutlined } from "@ant-design/icons";

import TextField from "@/components/ui/TextField";
import Button from "@/components/ui/Button";

type TableFooterProps = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
};

export default function TableFooter({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}: TableFooterProps) {
  const [goto, setGoto] = useState(page);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pageNumbers = getCustomPageNumbers(page, totalPages);

  function handleGoto(e: React.FormEvent) {
    e.preventDefault();
    if (goto >= 1 && goto <= totalPages) {
      onPageChange(goto);
    }
  }

  return (
    <div className="flex items-center justify-between mt-2 px-2 py-4">
      {/* Left: Row per page and Go to */}
      <div className="flex items-center gap-4">
        <span className="text-sm text-black flex items-center h-[36px]">
          Row per page
        </span>
        <div className="relative flex items-center h-[36px]">
          <select
            className="border border-gray-300 rounded-[48px] px-4 py-1 text-sm appearance-none pr-7 focus:outline-none h-[36px]"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            style={{ textAlignLast: "center" }}
          >
            {[5, 10, 25, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-[20px] top-1/2 -translate-y-1/2 flex items-center">
            <DownOutlined style={{ fontSize: 10, color: "#212121" }} />
          </span>
        </div>
        <form onSubmit={handleGoto} className="flex items-center gap-2">
          <span className="text-sm text-black flex items-center h-[36px]">
            Go to
          </span>
          <TextField
            variant="primary"
            type="number"
            min={1}
            max={totalPages}
            value={goto}
            onChange={(e) => setGoto(Number(e.target.value))}
            className="h-[36px] text-sm rounded-[48px] text-center no-spinner"
          />
        </form>
      </div>
      {/* Right: Pagination */}
      <div className="flex items-center gap-1">
        <Button
          variant="tertiary"
          title=""
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
          endIcon={
            <LeftOutlined
              style={{
                fontSize: 14,
                color: page === 1 ? "#A0A0A0" : "#212121",
              }}
            />
          }
          noleftborder
          norightborder
          noGap
          className="px-[5px] h-[32px] border-none"
        />
        {pageNumbers.map((num, idx) =>
          num === "..." ? (
            <span
              key={idx}
              className="flex items-center justify-center text-center text-sm text-[#212121] min-w-[32px] min-h-[32px] rounded-[6px] select-none"
            >
              ...
            </span>
          ) : num === page ? (
            <span
              key={idx}
              className="flex items-center justify-center text-center text-sm text-[#212121] min-w-[32px] min-h-[32px] rounded-[6px] bg-[#E3E7F0] px-[5px]"
            >
              {num.toString()}
            </span>
          ) : (
            <button
              key={idx}
              onClick={() => onPageChange(num as number)}
              className="flex items-center justify-center text-center text-sm text-[#212121] min-w-[32px] min-h-[32px] rounded-[6px] hover:bg-[#F0F2F5] transition-colors px-[5px]"
              style={{ cursor: "pointer" }}
            >
              {num.toString()}
            </button>
          )
        )}
        <Button
          variant="tertiary"
          title=""
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          endIcon={
            <RightOutlined
              style={{
                fontSize: 14,
                color: page === totalPages ? "#A0A0A0" : "#212121",
              }}
            />
          }
          noleftborder
          norightborder
          noGap
          className="px-[5px] h-[32px] border-none"
        />
      </div>
    </div>
  );
}

// Custom pagination logic for your requirements
function getCustomPageNumbers(current: number, total: number) {
  const pages: (number | string)[] = [];

  // Always add first page
  pages.push(1);

  if (total <= 3) {
    // If total pages is 3 or less, show all pages
    for (let i = 2; i <= total; i++) {
      pages.push(i);
    }
    return pages;
  }

  if (current === 1) {
    // First page: 1, 2, ..., total
    pages.push(2, "...", total);
  } else if (current === 2) {
    // Second page: 1, 2, 3, ..., total
    pages.push(2, 3, "...", total);
  } else if (current === 3) {
    // Third page: 1, 2, 3, 4, ..., total
    pages.push(2, 3, 4, "...", total);
  } else if (current === total - 1) {
    // Second to last page: 1, ..., total-2, total-1, total
    pages.push("...", total - 2, total - 1, total);
  } else if (current === total) {
    // Last page: 1, ..., total-1, total
    pages.push("...", total - 1, total);
  } else {
    // Middle pages: 1, ..., current-1, current, current+1, ..., total
    pages.push("...", current - 1, current, current + 1, "...", total);
  }

  // Remove duplicates and return
  return Array.from(new Set(pages));
}
