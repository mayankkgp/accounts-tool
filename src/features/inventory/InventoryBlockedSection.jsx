import React from "react";
import { ExternalLink } from "lucide-react";

/**
 * InventoryBlockedSection Component
 * Displays blocked inventory allocations (Type, Request ID, Date, Qty Blocked)
 * matching the flat card layout of the inventory details right pane.
 */
export default function InventoryBlockedSection({ item }) {
  const blockedItems = Array.isArray(item?.blockedInventory) ? item.blockedInventory : [];
  const uom = item?.uom || "m";

  const formatNumber = (num) => {
    return new Intl.NumberFormat("en-IN").format(Number(num) || 0);
  };

  const totalBlocked = blockedItems.reduce((sum, entry) => sum + (Number(entry.qty) || 0), 0);

  return (
    <div
      className="flex flex-col gap-2 bg-slate-50 border border-slate-200 p-2.5 rounded-sm text-left"
      id="blocked-inventory-section"
    >
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-wider text-slate-700 font-bold font-sans">
          Blocked Inventory
        </span>
        {blockedItems.length > 0 && (
          <span
            className="text-[10px] uppercase tracking-wider text-slate-700 font-bold font-sans"
            id="blocked-inventory-total"
          >
            Total:{" "}
            <span className="font-mono normal-case tracking-normal">
              {formatNumber(totalBlocked)} {uom}
            </span>
          </span>
        )}
      </div>

      {/* Flat List Directly Inside Card */}
      {blockedItems.length > 0 ? (
        <div className="flex flex-col" id="blocked-inventory-list">
          {/* Column Labels */}
          <div className="grid grid-cols-[0.85fr_1.25fr_1fr_1fr] gap-x-2 pb-1 border-b border-slate-200/70">
            <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold font-sans text-left">
              Type
            </span>
            <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold font-sans text-left">
              Request ID
            </span>
            <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold font-sans text-left">
              Date
            </span>
            <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold font-sans text-right">
              Qty Blocked
            </span>
          </div>

          {/* Rows */}
          <div className="flex flex-col divide-y divide-slate-200/40">
            {blockedItems.map((entry, idx) => {
              const typeLabel = entry.type || (entry.requestId ? "Sales" : "To Debit");
              return (
                <div
                  key={`${typeLabel}-${entry.requestId || "inv"}-${entry.date}-${idx}`}
                  className="grid grid-cols-[0.85fr_1.25fr_1fr_1fr] gap-x-2 py-1.5 last:pb-0 items-center"
                  id={`blocked-inventory-row-${idx}`}
                >
                  <span className="text-[11px] font-sans font-medium text-slate-600 text-left truncate">
                    {typeLabel}
                  </span>
                  <div className="flex items-center gap-1 min-w-0">
                    {entry.requestId ? (
                      <>
                        <span className="text-[11px] font-mono font-semibold text-slate-800 truncate">
                          {entry.requestId}
                        </span>
                        <a
                          href={`?module=Sales&role=Finance&requestId=${encodeURIComponent(entry.requestId)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={`Open ${entry.requestId} in new tab`}
                          aria-label={`Open ${entry.requestId} in new tab`}
                          className="text-slate-400 hover:text-indigo-600 transition-colors shrink-0 inline-flex items-center justify-center"
                          id={`open-blocked-req-${entry.requestId}-${idx}`}
                        >
                          <ExternalLink size={10} />
                        </a>
                      </>
                    ) : (
                      <span className="text-[11px] font-mono font-medium text-slate-400">
                        —
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-mono font-medium text-slate-500 text-left">
                    {entry.date || "—"}
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-slate-800 text-right">
                    {formatNumber(entry.qty)} {uom}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div
          className="border-t border-slate-200/40 pt-2 pb-0.5 text-[10px] font-medium text-slate-400 font-sans"
          id="blocked-inventory-empty-state"
        >
          No blocked inventory for this item
        </div>
      )}
    </div>
  );
}
