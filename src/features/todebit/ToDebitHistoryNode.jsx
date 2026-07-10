import React, { useState } from "react";

/**
 * ToDebitHistoryNode Component
 * Represents a single chronological log event node in the high-density Audit Trail.
 */
export default function ToDebitHistoryNode({ event, isLast }) {
  // Determine color scheme based on eventType
  let badgeClasses = "bg-indigo-50 text-indigo-700 border border-indigo-250";
  let dotColor = "bg-indigo-500";

  // Determine badge text
  let badgeText = (event.eventType || "QTY UPDATE").toUpperCase();

  // Number formatting utility matching the system standard
  const formatNumber = (num) => {
    if (num === undefined || num === null) return "0";
    return new Intl.NumberFormat("en-IN").format(num);
  };

  return (
    <div className="flex gap-3 min-w-0" id={`history-node-${event.eventId}`}>
      {/* Timeline left side dot & connector line */}
      <div className="flex flex-col items-center shrink-0 relative w-3 select-none">
        {/* Dot */}
        <div className={`w-2 h-2 rounded-full ${dotColor} z-10 border border-white shadow-sm mt-1.5`} />
        {/* Vertical Connector Line */}
        {!isLast && (
          <div className="w-[1px] bg-slate-200 absolute top-3.5 bottom-0 left-1/2 -translate-x-1/2 z-0" />
        )}
      </div>

      {/* Timeline right side event data */}
      <div className="flex-1 pb-4 text-left min-w-0">
        {/* Metadata Row */}
        <div className="flex items-center gap-1.5 flex-wrap mb-1 text-[9px]">
          <span className={`px-1 py-0.25 rounded-sm uppercase tracking-wider font-bold font-sans ${badgeClasses}`} id={`node-badge-${event.eventId}`}>
            {badgeText}
          </span>
          <span className="text-slate-500 font-mono font-medium">{event.date}</span>
          <span className="text-slate-400 font-mono">•</span>
          <span className="font-semibold font-mono text-slate-600 truncate max-w-[120px]" title={event.user}>
            {event.user}
          </span>
        </div>

        {/* Event Details Content */}
        <div className="text-[10px] text-slate-700 font-sans mt-0.5 pl-0.5" id={`node-content-${event.eventId}`}>
          {event.eventType === "QTY UPDATE" && (
            <div className="font-mono text-[10px] text-slate-700 flex flex-wrap items-center gap-x-2">
              <span>Debit Issued: <strong className="text-slate-900 font-bold">{formatNumber(event.debitIssuedQuantity)}m</strong></span>
              <span className="text-slate-300">|</span>
              <span>To Debit: <strong className="text-slate-900 font-bold">{formatNumber(event.toDebitQuantity)}m</strong></span>
              <span className="text-slate-300">|</span>
              <span>Wastage: <strong className="text-slate-900 font-bold">{formatNumber(event.wastageQuantity)}m</strong></span>
              <span className="text-slate-300">|</span>
              <span>Revised To Debit Qty: <strong className="text-slate-900 font-bold">{formatNumber(event.revisedToDebitQuantity || 0)}m</strong></span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
