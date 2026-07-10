import React from "react";
import ToDebitGridHeader from "./ToDebitGridHeader";
import ToDebitGridSkeleton from "./ToDebitGridSkeleton";
import ToDebitGridRow from "./ToDebitGridRow";

// Keep external imports working flawlessly
export { calculateAge } from "./toDebitUtils";

/**
 * ToDebitDataGrid Component
 * Highly dense master ledger directory layout.
 * Delegating headers, skeleton, and rows to clean, decoupled child modules.
 */
export default function ToDebitDataGrid({
  toDebit = [],
  isLoading = false,
  activeToDebitId = null,
  setActiveToDebitId,
  sortConfig = { column: "age", direction: "desc" },
  setSortConfig,
}) {
  const isCompressed = !!activeToDebitId;

  // Grid columns styling
  const gridLayoutClass = isCompressed
    ? "grid-cols-[1.3fr_0.8fr_0.9fr]"
    : "grid-cols-[1.1fr_1.8fr_0.9fr_1.1fr_0.8fr_0.8fr_1fr_1.4fr_0.7fr]";

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full mt-2" id="toDebit-directory-container">
      {/* 1. Column Headers with Sorting Indicators */}
      <ToDebitGridHeader
        sortConfig={sortConfig}
        setSortConfig={setSortConfig}
        isCompressed={isCompressed}
        gridLayoutClass={gridLayoutClass}
      />

      {/* 2. Scrollable Body containing rows/skeleton/empty-state */}
      <div className="flex-1 overflow-x-hidden overflow-y-auto" id="toDebit-list-scrollable-area">
        {isLoading ? (
          <ToDebitGridSkeleton
            isCompressed={isCompressed}
            gridLayoutClass={gridLayoutClass}
          />
        ) : toDebit.length === 0 ? (
          <div className="h-32 flex flex-col items-center justify-center text-slate-500 font-medium select-none text-[10px]" id="empty-toDebit-state">
            <span>No to debit records found</span>
            <span className="text-[9px] text-slate-400 font-medium mt-0.5 font-mono">Scoped ledger partition empty</span>
          </div>
        ) : (
          toDebit.map((item) => (
            <ToDebitGridRow
              key={item.id}
              item={item}
              isCompressed={isCompressed}
              isSelected={activeToDebitId === item.id}
              onClick={() => {
                if (setActiveToDebitId) {
                  setActiveToDebitId(activeToDebitId === item.id ? null : item.id);
                }
              }}
              gridLayoutClass={gridLayoutClass}
            />
          ))
        )}
      </div>

      {/* 3. High-Density Ledger Analytics Footer */}
      <div className="text-[9px] uppercase tracking-wider font-semibold text-slate-500 border-t border-slate-200 pt-1 px-1 flex justify-between shrink-0 select-none bg-slate-100/55" id="toDebit-footer-analytics">
        <span>Active Grid Lines: {toDebit.length}</span>
        <span className="font-mono text-[8px] text-slate-500">scoped_toDebit_db</span>
      </div>
    </div>
  );
}
