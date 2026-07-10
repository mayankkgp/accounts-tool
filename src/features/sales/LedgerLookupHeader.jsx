import React, { useRef } from "react";
import { Search, PanelLeftOpen } from "lucide-react";

// Common list of fallback vendor options
const defaultVendors = [
  "Trident Group",
  "Arvind Mills",
  "Loom & Co Dyeing Unit",
  "Vogue Garments",
  "Mysore Silk Board Vendor",
  "Shree Textiles",
  "DEEPSHIKHA FASHIONS",
  "Arvind Textiles"
];

const labelsList = ["Finished", "Greige", "RFD", "Yarn", "Jobwork"];

/**
 * Compact form header for cost inwarding. Contains ledger lookups and metadata parameters inline.
 */
export default function LedgerLookupHeader({
  vendor,
  setVendor,
  invoiceNo,
  setInvoiceNo,
  lValue,
  setLValue,
  label,
  setLabel,
  purchaseDate = "",
  setPurchaseDate = () => {},
  isLocked,
  onSearch,
  isSearching,
  companies = [],
  isLeftPaneOpen = true,
  onToggleLeftPane,
  isReadOnly = false
}) {
  const currentVendors = companies.length > 0 ? companies : defaultVendors;

  const ddRef = useRef(null);
  const mmRef = useRef(null);
  const yyRef = useRef(null);

  const dateParts = (purchaseDate || "").split("/");
  const dd = dateParts[0] || "";
  const mm = dateParts[1] || "";
  const yy = dateParts[2] || "";

  const handleDatePartChange = (partIndex, value) => {
    const cleanVal = value.replace(/[^0-9]/g, "").substring(0, 2);
    
    const currentParts = ["", "", ""];
    const splitted = (purchaseDate || "").split("/");
    currentParts[0] = splitted[0] || "";
    currentParts[1] = splitted[1] || "";
    currentParts[2] = splitted[2] || "";
    
    currentParts[partIndex] = cleanVal;
    
    const joined = currentParts.join("/");
    setPurchaseDate(joined);
    
    if (cleanVal.length === 2) {
      if (partIndex === 0) mmRef.current?.focus();
      else if (partIndex === 1) yyRef.current?.focus();
    }
  };

  const handleDateKeyDown = (partIndex, e) => {
    if (e.key === "Backspace") {
      const currentParts = ["", "", ""];
      const splitted = (purchaseDate || "").split("/");
      currentParts[0] = splitted[0] || "";
      currentParts[1] = splitted[1] || "";
      currentParts[2] = splitted[2] || "";
      
      if (!currentParts[partIndex]) {
        if (partIndex === 1) {
          ddRef.current?.focus();
          e.preventDefault();
        } else if (partIndex === 2) {
          mmRef.current?.focus();
          e.preventDefault();
        }
      }
    }
  };

  // Handle keypress enter on the invoice input to trigger immediate search
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      onSearch();
    }
  };

  return (
    <div className="bg-slate-50 border border-slate-200/80 rounded-sm p-2 flex flex-col gap-2 shrink-0 font-sans text-xs select-none shadow-xs" id="ledger-lookup-header-container">
      {/* 
        Strict Directive: Completely delete the "lookup triggers..." subheader text.
      */}

      {/* 
        Strict Directive: "Vendor Entity", "Invoice No", "Invoice Label" (Dropdown), and "L-Value" sitting inline.
      */}
      <div className="flex flex-col sm:flex-row gap-2 items-end">
        {!isLeftPaneOpen && onToggleLeftPane && (
          <button
            type="button"
            onClick={onToggleLeftPane}
            className="h-6 w-6 flex items-center justify-center bg-white border border-slate-300 rounded-[1px] hover:bg-slate-50 text-slate-500 hover:text-indigo-600 cursor-pointer shadow-xs shrink-0"
            title="Expand Document Panel"
          >
            <PanelLeftOpen size={13} className="stroke-[2.5]" />
          </button>
        )}
        {/* 1. Vendor Entity Dropdown Selector */}
        <div className="flex-1 min-w-[140px] flex flex-col gap-1 w-full sm:w-auto">
          <label className="text-[9px] uppercase tracking-wide text-slate-500 font-bold">Vendor Entity{isReadOnly ? "" : " *"}</label>
          <select
            value={vendor}
            onChange={(e) => setVendor(e.target.value)}
            disabled={isReadOnly ? false : (isLocked || isSearching)}
            className={`w-full h-6 bg-white border border-slate-300 rounded-[1px] px-1 text-xs font-semibold hover:border-slate-400 focus:border-indigo-500 outline-none select-none ${isReadOnly ? "pointer-events-none appearance-none" : ""}`}
            id="lookup-select-vendor"
          >
            <option value="">-- Choose Vendor --</option>
            {currentVendors.map((vend, idx) => (
              <option key={idx} value={vend}>{vend}</option>
            ))}
          </select>
        </div>

        {/* 2. Invoice Number Input */}
        <div className="flex-1 min-w-[140px] flex flex-col gap-1 w-full sm:w-auto">
          <label className="text-[9px] uppercase tracking-wide text-slate-500 font-bold">Invoice No{isReadOnly ? "" : " *"}</label>
          <div className="relative">
            <input
              type="text"
              value={invoiceNo}
              onChange={(e) => setInvoiceNo(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isReadOnly ? false : (isLocked || isSearching)}
              className={`w-full h-6 bg-white border border-slate-300 rounded-[1px] pl-1 pr-6 text-xs text-slate-800 leading-tight outline-none focus:border-indigo-500 font-semibold ${isReadOnly ? "pointer-events-none" : ""}`}
              placeholder="e.g. PI_Trident_441.pdf"
              id="lookup-input-invoice"
            />
            {!isReadOnly && (
              <button
                type="button"
                onClick={onSearch}
                disabled={isSearching}
                className="absolute right-0 top-0 h-6 w-6 bg-slate-100 hover:bg-slate-205 border-l border-slate-300 flex items-center justify-center cursor-pointer disabled:opacity-50"
                title="Click to search ledger"
              >
                <Search size={11} className="text-slate-550 shrink-0" />
              </button>
            )}
          </div>
        </div>

        {/* 3. Invoice Label (Dropdown selector sits inline) */}
        <div className="w-[92px] flex flex-col gap-1 shrink-0">
          <label className="text-[9px] uppercase tracking-wide text-slate-500 font-bold truncate" title={isReadOnly ? "Label" : "Label *"}>Label{isReadOnly ? "" : " *"}</label>
          <select
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            disabled={isReadOnly ? false : (isLocked || isSearching)}
            className={`w-full h-6 bg-white border border-slate-300 rounded-[1px] px-1 text-xs font-semibold outline-none focus:border-indigo-500 ${isReadOnly ? "pointer-events-none appearance-none" : ""}`}
          >
            {labelsList.map((lbl, idx) => (
              <option key={idx} value={lbl}>{lbl}</option>
            ))}
          </select>
        </div>

        {/* 3.5. Purchase Date (Segmented DD/MM/YY input with persistent stable slashes) */}
        <div className="w-[82px] flex flex-col gap-1 shrink-0">
          <label className="text-[9px] uppercase tracking-wide text-slate-500 font-bold whitespace-nowrap">Purchase Date{isReadOnly ? "" : " *"}</label>
          <div
            className={`w-full h-6 px-1 flex items-center justify-center gap-0 border border-slate-300 rounded-[1px] hover:border-slate-400 focus-within:border-indigo-500 ${
              isReadOnly ? "bg-white pointer-events-none" : (isLocked ? "bg-slate-100 text-slate-500 cursor-not-allowed" : "bg-white")
            }`}
          >
            <input
              ref={ddRef}
              type="text"
              placeholder="DD"
              maxLength={2}
              value={dd}
              onChange={(e) => handleDatePartChange(0, e.target.value)}
              onKeyDown={(e) => handleDateKeyDown(0, e)}
              disabled={isReadOnly ? false : (isLocked || isSearching)}
              className={`w-[18px] text-center bg-transparent outline-none p-0 text-xs font-semibold text-slate-800 placeholder:text-[9px] placeholder:font-normal placeholder:text-slate-400 focus:text-indigo-600 ${isReadOnly ? "pointer-events-none" : "disabled:text-slate-500"}`}
            />
            <span className="text-slate-400 font-semibold select-none text-[10px] mx-[2px] scale-90">/</span>
            <input
              ref={mmRef}
              type="text"
              placeholder="MM"
              maxLength={2}
              value={mm}
              onChange={(e) => handleDatePartChange(1, e.target.value)}
              onKeyDown={(e) => handleDateKeyDown(1, e)}
              disabled={isReadOnly ? false : (isLocked || isSearching)}
              className={`w-[18px] text-center bg-transparent outline-none p-0 text-xs font-semibold text-slate-800 placeholder:text-[9px] placeholder:font-normal placeholder:text-slate-400 focus:text-indigo-600 ${isReadOnly ? "pointer-events-none" : "disabled:text-slate-500"}`}
            />
            <span className="text-slate-400 font-semibold select-none text-[10px] mx-[2px] scale-90">/</span>
            <input
              ref={yyRef}
              type="text"
              placeholder="YY"
              maxLength={2}
              value={yy}
              onChange={(e) => handleDatePartChange(2, e.target.value)}
              onKeyDown={(e) => handleDateKeyDown(2, e)}
              disabled={isReadOnly ? false : (isLocked || isSearching)}
              className={`w-[18px] text-center bg-transparent outline-none p-0 text-xs font-semibold text-slate-800 placeholder:text-[9px] placeholder:font-normal placeholder:text-slate-400 focus:text-indigo-600 ${isReadOnly ? "pointer-events-none" : "disabled:text-slate-500"}`}
            />
          </div>
        </div>

        {/* 4. L-Value Input (Strictly constrained width to match single-line label) */}
        <div className="w-14 flex flex-col gap-1 shrink-0">
          <label className="text-[9px] uppercase tracking-wide text-slate-500 font-bold whitespace-nowrap">L-Value{isReadOnly ? "" : " *"}</label>
          <input
            type="number"
            min={0}
            max={500}
            value={lValue}
            onChange={(e) => setLValue(e.target.value)}
            disabled={isReadOnly ? false : (isLocked || isSearching)}
            className={`w-full h-6 px-1 border border-slate-300 rounded-[1px] outline-none text-right font-mono font-bold hover:border-slate-400 focus:border-indigo-500 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [-moz-appearance:textfield] ${
              isReadOnly ? "bg-white pointer-events-none" : (isLocked ? "bg-slate-100 text-slate-500 cursor-not-allowed" : "bg-white")
            }`}
          />
        </div>
      </div>
    </div>
  );
}
