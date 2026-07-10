import React, { useState } from "react";
import { ArrowLeft, Download, CheckCircle2 } from "lucide-react";
import CostInwardingWorkspace from "./CostInwardingWorkspace";
import FinanceMappingWorkspace from "./FinanceMappingWorkspace";

/**
 * FinanceFulfilledViewWorkspace Component
 * Read-only viewer for Fulfilled Sales Requests, supporting toggling between
 * Purchase (Cost Inwarding) and Sales (Sales Mapping) screens.
 */
export default function FinanceFulfilledViewWorkspace({ req, onClose, onRefresh }) {
  const [activeTab, setActiveTab] = useState("Sales"); // Toggles: "Purchase" or "Sales"
  const [showNotification, setShowNotification] = useState(false);

  const handleDownloadInvoice = () => {
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  };

  if (!req) return null;

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-100 relative font-sans text-xs select-none p-2 h-full gap-2" id="fulfilled-view-workspace-root">
      
      {/* 1. Global Custom Sticky Top Header matching exactly sales mapping/ cost inward screen header */}
      <div className="h-8 bg-white px-2.5 flex items-center justify-between text-slate-800 font-sans text-xs select-none shrink-0" id="fulfilled-view-header">
        
        {/* Left Side: Back CTA & Request Info (matching btn-triage-back perfectly) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-5 px-1.5 rounded-sm border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium transition-colors bg-white flex items-center gap-1 cursor-pointer"
            id="fulfilled-view-back-btn"
          >
            <ArrowLeft size={10} className="stroke-[3]" />
            <span className="text-[10px] font-sans">Back</span>
          </button>
          
          <span className="text-slate-300 select-none">|</span>
          
          <span className="text-[11px] font-mono font-bold text-indigo-600 bg-indigo-50 border border-indigo-100/50 px-1.5 py-0.2 rounded-xs">
            {req.id}
          </span>
          <span className="text-[10px] font-sans font-semibold tracking-wide border border-emerald-200 bg-emerald-50 text-emerald-705 px-1.5 py-0.2 rounded-xs uppercase">
            FULFILLED
          </span>
        </div>

        {/* Center: "Purchase" and "Sales" Toggle (Matching Overview/History style exactly) */}
        <div className="flex items-center gap-1 border-b-0 h-6">
          <button
            type="button"
            onClick={() => setActiveTab("Purchase")}
            className={`h-6 px-2.5 text-[10px] font-semibold uppercase tracking-wider transition-all cursor-pointer flex items-center border-b-2 ${
              activeTab === "Purchase"
                ? "text-indigo-600 border-indigo-600"
                : "text-slate-500 hover:text-slate-800 border-transparent"
            }`}
          >
            Purchase
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("Sales")}
            className={`h-6 px-2.5 text-[10px] font-semibold uppercase tracking-wider transition-all cursor-pointer flex items-center border-b-2 ${
              activeTab === "Sales"
                ? "text-indigo-600 border-indigo-600"
                : "text-slate-500 hover:text-slate-800 border-transparent"
            }`}
          >
            Sales
          </button>
        </div>

        {/* Right Side: Download Sales Invoice CTA (matching font size and padding of back button) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadInvoice}
            className="h-5 px-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-sm text-[10px] uppercase transition-colors flex items-center gap-1 cursor-pointer shadow-xs"
            id="download-sales-invoice-btn"
          >
            <Download size={10} className="stroke-[3]" />
            <span>Download Sales Invoice</span>
          </button>
        </div>
      </div>

      {/* 2. Success Alert Banner */}
      {showNotification && (
        <div className="bg-emerald-600 text-white px-4 py-2 text-center font-bold text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md animate-fade-in shrink-0 rounded-sm">
          <CheckCircle2 size={13} />
          <span>Generating and downloading official Sales Invoice PDF for {req.id}...</span>
        </div>
      )}

      {/* 3. Screen Body Conditional Content */}
      <div className="flex-1 flex flex-col min-h-0 bg-transparent" id="fulfilled-tab-view-content">
        {activeTab === "Purchase" ? (
          <CostInwardingWorkspace
            req={req}
            onClose={onClose}
            onRefresh={onRefresh}
            isReadOnly={true}
          />
        ) : (
          <FinanceMappingWorkspace
            req={req}
            onClose={onClose}
            onRefresh={onRefresh}
            isReadOnly={true}
          />
        )}
      </div>

    </div>
  );
}
