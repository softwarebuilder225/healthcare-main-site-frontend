import React, { useState } from "react";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";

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
    <div className="flex flex-wrap items-center justify-between gap-3 mt-4 rounded-xl border border-border bg-card px-4 py-2.5 text-xs text-muted-foreground shadow-sm">
      {/* Left: Rows per page + Go to page */}
      <div className="flex items-center gap-2">
        <span className="font-medium text-foreground">Rows per page</span>
        <select
          className="h-8 w-[72px] cursor-pointer appearance-none rounded-md border border-border bg-background px-2 text-xs font-medium text-foreground shadow-sm hover:border-primary/40 focus:outline-none focus:border-primary/40"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
        >
          {[5, 10, 25, 50, 100].map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>

        <form onSubmit={handleGoto} className="ml-2 flex items-center gap-2">
          <span className="font-medium text-foreground">Go to page</span>
          <input
            type="number"
            min={1}
            max={totalPages}
            value={goto}
            onChange={(e) => setGoto(Number(e.target.value))}
            className="h-8 w-16 rounded-md border border-border bg-background text-center text-xs font-medium text-foreground shadow-sm hover:border-primary/40 focus:outline-none focus:border-primary/40 no-spinner"
          />
        </form>
      </div>

      {/* Right: Page navigation */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <LeftOutlined style={{ fontSize: 11 }} />
        </button>

        {pageNumbers.map((num, idx) =>
          num === "..." ? (
            <span
              key={idx}
              className="flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-xs text-muted-foreground select-none"
            >
              …
            </span>
          ) : num === page ? (
            <span
              key={idx}
              className="flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-xs font-medium bg-primary text-primary-foreground"
            >
              {num.toString()}
            </span>
          ) : (
            <button
              key={idx}
              type="button"
              onClick={() => onPageChange(num as number)}
              className="flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {num.toString()}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RightOutlined style={{ fontSize: 11 }} />
        </button>
      </div>
    </div>
  );
}

// Custom pagination logic — unchanged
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
