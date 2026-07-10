import React from "react";
import ToDebitHistoryNode from "./ToDebitHistoryNode";

/**
 * Parses dd/mm/yyyy date strings to support correct chronological sorting.
 * Supports standard slash separated date representations or standard ISO.
 */
function parseDate(dateStr) {
  if (!dateStr) return 0;
  const parts = dateStr.split("/");
  if (parts.length === 3) {
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // 0-indexed month
    const year = parseInt(parts[2], 10);
    return new Date(year, month, day).getTime();
  }
  return new Date(dateStr).getTime() || 0;
}

/**
 * ToDebitHistoryTab Component
 * Renders sorted chronological history events of an inward toDebit item inside a compact vertical timeline.
 */
export default function ToDebitHistoryTab({ item }) {
  // Use mock data to populate history entry for 'to debit'
  const history = [
    {
      eventId: "EVT-TD-01",
      eventType: "QTY UPDATE",
      date: item?.inwardDate || "10/07/2026",
      user: "Finance Manager",
      debitIssuedQuantity: item?.buckets?.debitIssued || 120,
      toDebitQuantity: item?.buckets?.toDebit || 30,
      wastageQuantity: item?.buckets?.wasteage || 5,
      revisedToDebitQuantity: 155
    }
  ];

  // Sort history chronologically with newest events first (descending order)
  const sortedHistory = [...history].sort((a, b) => {
    const timeA = parseDate(a.date);
    const timeB = parseDate(b.date);
    if (timeA !== timeB) {
      return timeB - timeA;
    }
    // Secondary fallback: newest event ID first
    return (b.eventId || "").localeCompare(a.eventId || "");
  });

  if (sortedHistory.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 border border-dashed border-slate-200 rounded-sm bg-slate-50/40 text-center select-none" id="history-empty-state">
        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold font-mono">No History Found</span>
        <span className="text-[10px] text-slate-400 font-medium mt-1 max-w-[200px]">
          This inward item has no logged audit trail events.
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0.5" id="toDebit-history-timeline-container">
      {/* Timeline List */}
      <div className="flex flex-col pl-1">
        {sortedHistory.map((event, index) => (
          <ToDebitHistoryNode
            key={event.eventId || `evt-idx-${index}`}
            event={event}
            isLast={index === sortedHistory.length - 1}
          />
        ))}
      </div>
    </div>
  );
}
