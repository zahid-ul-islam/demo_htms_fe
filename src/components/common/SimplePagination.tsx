import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

interface SimplePaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (itemsPerPage: number) => void;
  compact?: boolean;
}

const SimplePagination: React.FC<SimplePaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  compact = false,
}) => {
  // Safety checks to ensure valid pagination
  const safeCurrentPage = Math.max(1, Math.min(currentPage, totalPages));
  const safeTotalPages = Math.max(1, totalPages);
  const safeTotalItems = Math.max(0, totalItems);

  const startItem =
    safeTotalItems === 0 ? 0 : (safeCurrentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(safeCurrentPage * itemsPerPage, safeTotalItems);

  // Determine if buttons should be disabled
  const isFirstPage = safeCurrentPage <= 1;
  const isLastPage = safeCurrentPage >= safeTotalPages;
  const hasOnlyOnePage = safeTotalPages <= 1;

  return (
    <div className={`glass-card rounded-2xl border border-white/40 mt-6 animate-fadeIn overflow-x-auto custom-scrollbar ${compact ? "p-4" : "p-6"}`}>
      <div className={`flex flex-col flex-wrap items-center ${compact ? "2xl:flex-row justify-center sm:justify-between gap-4" : "lg:flex-row justify-between gap-6"}`}>
        {/* Items per page selector */}
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-700">Show:</span>
          <select
            value={itemsPerPage}
            onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
            className="px-4 py-2 border border-gray-300 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white hover:border-blue-400 transition-colors cursor-pointer"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
          <span className="text-sm font-medium text-gray-700">entries</span>
        </div>

        {/* Items info */}
        {!compact && (
          <div className="text-sm font-medium text-gray-600 hidden sm:block">
            {totalItems === 0 ? (
              <span className="text-gray-500">No entries found</span>
            ) : (
              <span>
                Showing{" "}
                <span className="font-bold text-gray-900">{startItem}</span> to{" "}
                <span className="font-bold text-gray-900">{endItem}</span> of{" "}
                <span className="font-bold text-gray-900">{totalItems}</span>{" "}
                entries
              </span>
            )}
          </div>
        )}

        {/* Pagination controls */}
        <div className="flex items-center justify-center flex-wrap gap-2">
          {/* First page button */}
          <button
            onClick={() => onPageChange(1)}
            disabled={isFirstPage || hasOnlyOnePage}
            className="p-2 rounded-xl border border-gray-300 hover:bg-blue-50 hover:border-blue-400 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:border-gray-300 transition-all duration-200"
            title="First page"
          >
            <ChevronsLeft className="w-4 h-4 text-gray-600" />
          </button>

          {/* Previous button */}
          <button
            onClick={() => onPageChange(safeCurrentPage - 1)}
            disabled={isFirstPage || hasOnlyOnePage}
            className="p-2 rounded-xl border border-gray-300 hover:bg-blue-50 hover:border-blue-400 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:border-gray-300 transition-all duration-200"
            title="Previous page"
          >
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          </button>

          {/* Page numbers */}
          <div className="flex gap-1">
            {Array.from({ length: Math.min(5, safeTotalPages) }, (_, i) => {
              let pageNum;
              if (safeTotalPages <= 5) {
                pageNum = i + 1;
              } else if (safeCurrentPage <= 3) {
                pageNum = i + 1;
              } else if (safeCurrentPage >= safeTotalPages - 2) {
                pageNum = safeTotalPages - 4 + i;
              } else {
                pageNum = safeCurrentPage - 2 + i;
              }

              return (
                <button
                  key={pageNum}
                  onClick={() => onPageChange(pageNum)}
                  className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-200 ${
                    safeCurrentPage === pageNum
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg scale-105"
                      : "border border-gray-300 hover:bg-blue-50 hover:border-blue-400 text-gray-700"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          {/* Next button */}
          <button
            onClick={() => onPageChange(safeCurrentPage + 1)}
            disabled={isLastPage || hasOnlyOnePage}
            className="p-2 rounded-xl border border-gray-300 hover:bg-blue-50 hover:border-blue-400 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:border-gray-300 transition-all duration-200"
            title="Next page"
          >
            <ChevronRight className="w-4 h-4 text-gray-600" />
          </button>

          {/* Last page button */}
          <button
            onClick={() => onPageChange(safeTotalPages)}
            disabled={isLastPage || hasOnlyOnePage}
            className="p-2 rounded-xl border border-gray-300 hover:bg-blue-50 hover:border-blue-400 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:border-gray-300 transition-all duration-200"
            title="Last page"
          >
            <ChevronsRight className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SimplePagination;
