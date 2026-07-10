import React, { useState } from "react";
import { Search, ListFilter, X } from "lucide-react";
import ToDebitFilterPopover from "./ToDebitFilterPopover";
import ToDebitFilterPills from "./ToDebitFilterPills";

/**
 * ToDebitListToolbar Component
 * Renders the compact top toolbar for active search, filter triggers, and segment toggles.
 * Clones the visual style and high-density structure of PurchaseListToolbar.
 */
export default function ToDebitListToolbar({
  searchQuery,
  setSearchQuery,
  isCompressed = false,
  filters,
  setFilters,
  toDebit = [],
}) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);

  return (
    <div className="flex flex-col gap-1 border-b border-slate-200 pb-1.5 shrink-0 select-none font-sans" id="toDebit-toolbar">
      <div className="max-w-md w-full flex flex-col gap-1" id="toDebit-toolbar-inner">
        {/* 3. Micro Toolbar: Compact Search Input, Filter Button */}
        <div className="flex gap-1 items-center relative" id="toDebit-search-filter-row">
          <div className="relative flex-1">
            <Search className="absolute left-1.5 top-1/2 -translate-y-1/2 text-slate-500 font-medium" size={10} />
            <input
              type="text"
              placeholder="Search to debit..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-6 bg-white border border-slate-300 rounded-sm pl-5 pr-6 text-[11px] placeholder-slate-500 font-medium outline-none focus:border-indigo-500"
              id="toDebit-search-input"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 h-4 w-4 flex items-center justify-center cursor-pointer"
                title="Clear search"
                type="button"
                id="clear-toDebit-search-btn"
              >
                <X size={10} className="stroke-[2.5]" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsPopoverOpen(!isPopoverOpen)}
            className={`h-6 bg-white border ${isPopoverOpen ? "border-indigo-500 bg-indigo-50/10 text-indigo-700" : "border-slate-300 text-slate-700"} rounded-sm px-2 text-[11px] outline-none hover:bg-slate-50 cursor-pointer font-sans flex items-center justify-center gap-1 transition-all shrink-0`}
            id="toDebit-filter-visual-btn"
          >
            <ListFilter size={10} className={`${isPopoverOpen ? "text-indigo-600" : "text-slate-500"} shrink-0`} />
            <span>Filter</span>
          </button>

          <ToDebitFilterPopover
            toDebit={toDebit}
            filters={filters}
            setFilters={setFilters}
            isOpen={isPopoverOpen}
            onClose={() => setIsPopoverOpen(false)}
            isCompressed={isCompressed}
          />
        </div>

        {/* Active Filter Pills */}
        <ToDebitFilterPills filters={filters} setFilters={setFilters} />
      </div>
    </div>
  );
}
