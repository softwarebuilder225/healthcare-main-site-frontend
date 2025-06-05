import React, { useState } from "react";
import { CaretDownOutlined } from "@ant-design/icons";

import TextField from "@/components/ui/TextField";
import Button from "@/components/ui/Button";

type TableFooterProps = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
};

const FirstPageIcon = ({ style }: { style?: React.CSSProperties }) => (
  <svg
    viewBox="0 0 24 24"
    width={18}
    height={18}
    aria-hidden="true"
    style={style}
  >
    <path d="M18.41 16.59L13.82 12l4.59-4.59L17 6l-6 6 6 6zM6 6h2v12H6z"></path>
  </svg>
);

const PrevPageIcon = ({ style }: { style?: React.CSSProperties }) => (
  <svg
    viewBox="0 0 24 24"
    width={18}
    height={18}
    aria-hidden="true"
    style={style}
  >
    <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"></path>
  </svg>
);

const NextPageIcon = ({ style }: { style?: React.CSSProperties }) => (
  <svg
    viewBox="0 0 24 24"
    width={18}
    height={18}
    aria-hidden="true"
    style={style}
  >
    <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"></path>
  </svg>
);

const LastPageIcon = ({ style }: { style?: React.CSSProperties }) => (
  <svg
    viewBox="0 0 24 24"
    width={18}
    height={18}
    aria-hidden="true"
    style={style}
  >
    <path d="M5.59 7.41L10.18 12l-4.59 4.59L7 18l6-6-6-6zM16 6h2v12h-2z"></path>
  </svg>
);

export default function TableFooter({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}: TableFooterProps) {
  const [goto, setGoto] = useState(page);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pageNumbers = getPageNumbers(page, totalPages);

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
        <span className="text-sm text-link-50">Row per page</span>
        <div className="relative">
          <select
            className="border rounded px-2 py-1 text-sm appearance-none pr-7 focus:outline-none"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            {[5, 10, 25, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-gray-400">
            <CaretDownOutlined style={{ fontSize: 12 }} />
          </span>
        </div>
        <form onSubmit={handleGoto} className="flex items-center gap-2">
          <span className="text-sm text-link-50">Go to</span>
          <TextField
            variant="primary"
            type="number"
            min={1}
            max={totalPages}
            value={goto}
            onChange={(e) => setGoto(Number(e.target.value))}
            className="h-[29px] text-sm"
          />
        </form>
      </div>
      {/* Right: Pagination */}
      <div className="flex items-center gap-1">
        <Button
          variant="tertiary"
          title=""
          onClick={() => onPageChange(1)}
          disabled={page === 1}
          endIcon={<FirstPageIcon style={{ fontSize: 16 }} />}
          noleftborder
          norightborder
          noGap
          className="px-[5px] h-[32px]"
        />
        <Button
          variant="tertiary"
          title=""
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          endIcon={<PrevPageIcon style={{ fontSize: 16 }} />}
          noleftborder
          norightborder
          noGap
          className="px-[5px] h-[32px]"
        />
        {pageNumbers.map((num, idx) =>
          num === "..." ? (
            <span key={idx} className="px-2 py-1 text-gray-400">
              ...
            </span>
          ) : (
            <Button
              key={num}
              title={num.toString()}
              variant={num === page ? "secondary" : "tertiary"}
              onClick={() => onPageChange(num as number)}
              disabled={num === page}
              noleftborder
              norightborder
              className="px-[11px] h-[32px] text-[0.825rem]"
            />
          )
        )}
        <Button
          variant="tertiary"
          title=""
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          endIcon={<NextPageIcon style={{ fontSize: 16 }} />}
          noleftborder
          norightborder
          noGap
          className="px-[5px] h-[32px]"
        />
        <Button
          variant="tertiary"
          title=""
          onClick={() => onPageChange(totalPages)}
          disabled={page === totalPages}
          endIcon={<LastPageIcon style={{ fontSize: 16 }} />}
          noleftborder
          norightborder
          noGap
          className="px-[5px] h-[32px]"
        />
      </div>
    </div>
  );
}

// Helper to generate page numbers with ellipsis
function getPageNumbers(current: number, total: number) {
  const delta = 2;
  const range = [];
  for (
    let i = Math.max(2, current - delta);
    i <= Math.min(total - 1, current + delta);
    i++
  ) {
    range.push(i);
  }
  if (current - delta > 2) {
    range.unshift("...");
  }
  if (current + delta < total - 1) {
    range.push("...");
  }
  range.unshift(1);
  if (total > 1) range.push(total);
  return Array.from(new Set(range));
}
