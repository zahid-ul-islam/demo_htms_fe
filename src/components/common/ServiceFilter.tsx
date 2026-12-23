import React from "react";
import { Search, ArrowUpDown } from "lucide-react";

interface ServiceFilterProps {
  onSearch: (search: string) => void;
  onSortChange: (sortOrder: "asc" | "desc") => void;
}

const ServiceFilter: React.FC<ServiceFilterProps> = ({
  onSearch,
  onSortChange,
}) => {
  return (
    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
      {/* Search Input */}
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-4 w-4 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
        </div>
        <input
          type="text"
          placeholder="Search services..."
          onChange={(e) => onSearch(e.target.value)}
          className="w-full sm:w-64 pl-10 pr-4 py-2.5 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm font-medium shadow-sm hover:shadow-md"
        />
      </div>

      {/* Sort Dropdown */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <ArrowUpDown className="h-4 w-4 text-gray-400" />
        </div>
        <select
          onChange={(e) => onSortChange(e.target.value as "asc" | "desc")}
          className="w-full sm:w-48 pl-10 pr-8 py-2.5 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm font-medium shadow-sm hover:shadow-md appearance-none cursor-pointer text-gray-700"
        >
          <option value="asc">Oldest First</option>
          <option value="desc">Newest First</option>
        </select>
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <svg
            className="h-4 w-4 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default ServiceFilter;
