import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalSites: number;
  onPageChange: (page: number) => void;
}

const Pagination = ({ currentPage, totalPages, totalSites, onPageChange }: PaginationProps) => {
  const generatePageNumbers = () => {
    const maxVisiblePages = 5;
    const pages: (number | string)[] = [];

    if (totalPages <= maxVisiblePages) {
      // Show all pages if total is small
      for (let i = 0; i < totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(0);

      // Show ellipsis if current page is far from start
      if (currentPage > 2) {
        pages.push("...");
      }

      // Show pages around current page
      const start = Math.max(1, currentPage - 1);
      const end = Math.min(totalPages - 2, currentPage + 1);

      for (let i = start; i <= end; i++) {
        if (i !== 0 && i !== totalPages - 1) {
          pages.push(i);
        }
      }

      // Show ellipsis if current page is far from end
      if (currentPage < totalPages - 3) {
        pages.push("...");
      }

      // Always show last page
      if (totalPages > 1) {
        pages.push(totalPages - 1);
      }
    }

    return pages;
  };

  const pageNumbers = generatePageNumbers();

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-6 px-4 bg-white border-t border-gray-200">
      {/* Page Info and Results */}
      <div className="flex flex-col sm:flex-row items-center gap-4 text-sm text-gray-600">
        {/* Page selector */}
        <div className="flex items-center gap-2">
          <span>Page</span>
          <select
            value={currentPage + 1}
            onChange={(e) => onPageChange(Number(e.target.value) - 1)}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
          >
            {Array.from({ length: totalPages }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
          <span>of {totalPages}</span>
        </div>

        {/* Total results */}
        <div className="text-center sm:text-left">
          <span className="font-medium">{totalSites}</span> total results
        </div>
      </div>

      {/* Navigation Controls */}
      <div className="flex items-center gap-1">
        {/* Previous button */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 0}
          className={`p-2 rounded-md transition-colors ${currentPage === 0
              ? "text-gray-300 cursor-not-allowed"
              : "text-gray-600 hover:text-blue-600 hover:bg-gray-50"
            }`}
          aria-label="Previous page"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Page number buttons */}
        <div className="flex items-center gap-1">
          {pageNumbers.map((pageNum, index) => {
            if (pageNum === "...") {
              return (
                <span
                  key={`ellipsis-${index}`}
                  className="px-2 py-1 text-gray-500"
                >
                  ...
                </span>
              );
            }

            const pageNumber = typeof pageNum === "number" ? pageNum : parseInt(pageNum);
            const displayNumber = pageNumber + 1;
            const isCurrentPage = currentPage === pageNumber;

            return (
              <button
                key={pageNumber}
                onClick={() => onPageChange(pageNumber)}
                className={`min-w-[2.5rem] px-3 py-2 text-sm font-medium rounded-md transition-colors ${isCurrentPage
                    ? "bg-blue-500 text-white shadow-sm"
                    : "text-gray-700 hover:text-blue-600 hover:bg-gray-50"
                  }`}
                aria-label={`Go to page ${displayNumber}`}
                aria-current={isCurrentPage ? "page" : undefined}
              >
                {displayNumber.toString().padStart(2, "0")}
              </button>
            );
          })}
        </div>

        {/* Next button */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages - 1}
          className={`p-2 rounded-md transition-colors ${currentPage === totalPages - 1
              ? "text-gray-300 cursor-not-allowed"
              : "text-gray-600 hover:text-blue-600 hover:bg-gray-50"
            }`}
          aria-label="Next page"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;