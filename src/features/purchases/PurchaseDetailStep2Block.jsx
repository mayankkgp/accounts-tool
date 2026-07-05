import React, { useState, useEffect } from "react";
import { ExternalLink } from "lucide-react";
import { getConsumedQty } from "./purchaseHelpers";

export default function PurchaseDetailStep2Block({ purchase }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (!purchase || !purchase.items) {
      setItems([]);
      return;
    }
    const processed = purchase.items.map((it, idx) => ({
      ...it,
      rowId: it.rowId || `item-${idx}`,
      consumed: getConsumedQty(purchase.id, it.itemName),
    }));
    setItems(processed);
  }, [purchase]);

  if (items.length === 0) return null;

  return (
    <div className="flex flex-col gap-2 shrink-0 font-sans mt-3" id="purchase-detail-step2-block">
      <div className="flex items-center justify-between border-b border-slate-200 pb-1 mr-1">
        <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wide font-sans">
          Quantity Allocation
        </span>
        <span className="text-[8px] font-mono text-slate-400 uppercase font-bold">
          {items.length} lines
        </span>
      </div>

      <div className="flex flex-col gap-0">
        {items.map((u, index) => (
          <div
            key={u.rowId}
            className={`bg-white border-t border-b border-r border-slate-200 border-l-[4px] ${
              index % 2 === 0 ? "border-l-indigo-500 hover:border-l-indigo-500" : "border-l-slate-300 hover:border-l-slate-300"
            } p-2.5 relative shadow-xs hover:border-slate-300 transition-colors flex flex-col gap-1.5`}
            id={`step2-card-${u.rowId}`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 leading-tight flex-wrap gap-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="truncate text-slate-900 font-sans text-xs font-bold">{u.itemName}</span>
                <span className="text-[9px] font-mono font-bold text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded-xs">
                  Rate: ₹{u.rate}/m
                </span>
                <span className="text-[9px] font-mono font-bold text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded-xs">
                  HSN: {u.hsnCode || "520832"}
                </span>
              </div>
            </div>

            {/* Allocation Buckets Row */}
            <div className="flex flex-row flex-wrap gap-x-6 gap-y-2 pt-1">
              {/* Total Qty (Distinct & Highlighted) */}
              <div className="flex flex-col gap-0.5">
                <span className="text-[9px] uppercase font-bold text-indigo-700 tracking-wide">Total Qty</span>
                <span className="h-6 flex items-center font-mono text-[11px] font-extrabold text-indigo-900">
                  {u.quantity} {u.uom || "m"}
                </span>
              </div>

              {/* Consumed Bucket */}
              <div className="flex flex-col gap-0.5 min-w-[75px]">
                <div className="flex items-center gap-1">
                  <span className="text-[9px] uppercase font-bold text-slate-500">Consumed</span>
                  <a
                    href="/?module=Sales"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-400 hover:text-slate-700 transition-colors inline-flex items-center justify-center p-0.5 rounded-xs hover:bg-slate-100"
                    title="Open Sales Ledger"
                  >
                    <ExternalLink size={9} className="stroke-[2.5]" />
                  </a>
                </div>
                <span className="h-6 flex items-center font-mono text-[11px] font-semibold text-slate-800">
                  {u.consumed} {u.uom || "m"}
                </span>
              </div>

              {/* To Debit Bucket */}
              <div className="flex flex-col gap-0.5 min-w-[75px]">
                <div className="flex items-center gap-1">
                  <span className="text-[9px] uppercase font-bold text-slate-500">to debit</span>
                  <a
                    href="/?module=Ledger"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-400 hover:text-slate-700 transition-colors inline-flex items-center justify-center p-0.5 rounded-xs hover:bg-slate-100"
                    title="Open Pending Ledger"
                  >
                    <ExternalLink size={9} className="stroke-[2.5]" />
                  </a>
                </div>
                <span className="h-6 flex items-center font-mono text-[11px] font-semibold text-slate-800">
                  {u.debitPending || 0} {u.uom || "m"}
                </span>
              </div>

              {/* To Inventory Bucket */}
              <div className="flex flex-col gap-0.5 min-w-[75px]">
                <div className="flex items-center gap-1">
                  <span className="text-[9px] uppercase font-bold text-slate-500">To Inventory</span>
                  <a
                    href="/?module=Inventory"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-400 hover:text-slate-700 transition-colors inline-flex items-center justify-center p-0.5 rounded-xs hover:bg-slate-100"
                    title="Open Inventory Ledger"
                  >
                    <ExternalLink size={9} className="stroke-[2.5]" />
                  </a>
                </div>
                <span className="h-6 flex items-center font-mono text-[11px] font-semibold text-slate-800">
                  {u.toInventory || 0} {u.uom || "m"}
                </span>
              </div>

              {/* Wastage Bucket */}
              <div className="flex flex-col gap-0.5 min-w-[75px]">
                <div className="flex items-center gap-1">
                  <span className="text-[9px] uppercase font-bold text-slate-500">Wastage</span>
                  <a
                    href="/?module=Ledger"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-400 hover:text-slate-700 transition-colors inline-flex items-center justify-center p-0.5 rounded-xs hover:bg-slate-100"
                    title="Open Wastage Ledger"
                  >
                    <ExternalLink size={9} className="stroke-[2.5]" />
                  </a>
                </div>
                <span className="h-6 flex items-center font-mono text-[11px] font-semibold text-slate-800">
                  {u.wasteage || 0} {u.uom || "m"}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
