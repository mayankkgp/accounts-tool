import React from "react";
import { ExternalLink } from "lucide-react";

export default function BucketLedgerTab({ item }) {
  // Mock data for the buckets ledger.
  // Row 1: Initial state
  // Subsequent rows: Conserved movement across buckets
  // Sorting: Chronological
  const ledgerData = [
    {
      id: "bl-01",
      date: "10/05/2026",
      consumed: { balance: 0, delta: 0 },
      inventory: { balance: 500, delta: 0 },
      toDebit: { balance: 0, delta: 0 },
      debitIssued: { balance: 0, delta: 0 },
      wastage: { balance: 0, delta: 0 },
    },
    {
      id: "bl-02",
      date: "12/05/2026",
      consumed: { balance: 100, delta: 100 },
      inventory: { balance: 400, delta: -100 },
      toDebit: { balance: 0, delta: 0 },
      debitIssued: { balance: 0, delta: 0 },
      wastage: { balance: 0, delta: 0 },
    },
    {
      id: "bl-03",
      date: "15/05/2026",
      consumed: { balance: 100, delta: 0 },
      inventory: { balance: 300, delta: -100 },
      toDebit: { balance: 80, delta: 80 },
      debitIssued: { balance: 0, delta: 0 },
      wastage: { balance: 20, delta: 20 },
    },
    {
      id: "bl-04",
      date: "20/05/2026",
      consumed: { balance: 100, delta: 0 },
      inventory: { balance: 300, delta: 0 },
      toDebit: { balance: 30, delta: -50 },
      debitIssued: { balance: 50, delta: 50 },
      wastage: { balance: 20, delta: 0 },
    },
  ];

  const renderCell = (bucket, isFirstRow, isConsumed = false) => {
    if (isFirstRow || bucket.delta === 0) {
      return (
        <span className="text-[11px] font-mono font-medium text-slate-400 block text-right">
          {bucket.balance}
        </span>
      );
    }
    
    return (
      <div className="flex items-start justify-end gap-1.5">
        {isConsumed && (
          <a 
            href="#" 
            target="_blank" 
            rel="noreferrer" 
            title="View Sales Ledger" 
            className="text-slate-400 hover:text-indigo-600 transition-colors mt-0.5 shrink-0"
          >
            <ExternalLink size={10} />
          </a>
        )}
        <div className="flex flex-col items-end">
          <span className="text-[11px] font-mono font-bold text-slate-800 leading-tight">
            {bucket.balance}
          </span>
          <span className={`text-[9px] font-mono font-bold leading-tight ${bucket.delta > 0 ? "text-emerald-600" : "text-rose-600"}`}>
            {bucket.delta > 0 ? "+" : ""}{bucket.delta}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col w-full text-left bg-white border border-slate-200/60 rounded-sm overflow-hidden" id="bucket-ledger-container">
      {/* Header */}
      <div className="grid grid-cols-[1fr_1fr_1fr_1.2fr_1fr_1fr] px-2 py-1.5 bg-slate-100 border-b border-slate-200/80">
        <div className="text-[9px] uppercase tracking-wider font-semibold text-slate-500 text-left">Date</div>
        <div className="text-[9px] uppercase tracking-wider font-semibold text-slate-500 text-right">Consumed</div>
        <div className="text-[9px] uppercase tracking-wider font-semibold text-slate-500 text-right">To Debit</div>
        <div className="text-[9px] uppercase tracking-wider font-semibold text-slate-500 text-right">Debit Issued</div>
        <div className="text-[9px] uppercase tracking-wider font-semibold text-slate-500 text-right">Wastage</div>
        <div className="text-[9px] uppercase tracking-wider font-semibold text-slate-500 text-right">Inventory</div>
      </div>
      
      {/* Rows */}
      <div className="flex flex-col">
        {ledgerData.map((row, idx) => (
          <div 
            key={row.id} 
            className={`grid grid-cols-[1fr_1fr_1fr_1.2fr_1fr_1fr] px-2 py-1.5 items-center border-b border-slate-200/60 hover:bg-indigo-50 transition-colors ${idx % 2 === 0 ? "bg-white" : "bg-slate-50"}`}
          >
            <div className="text-[10px] font-mono text-slate-500 font-medium text-left">
              {row.date}
            </div>
            <div>{renderCell(row.consumed, idx === 0, true)}</div>
            <div>{renderCell(row.toDebit, idx === 0)}</div>
            <div>{renderCell(row.debitIssued, idx === 0)}</div>
            <div>{renderCell(row.wastage, idx === 0)}</div>
            <div>{renderCell(row.inventory, idx === 0)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
