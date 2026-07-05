import React, { useState, useRef, useEffect } from "react";
import { Search, ChevronDown, ChevronUp } from "lucide-react";

const LABELS_OPTIONS = ["Finished", "Greige", "RFD", "Jobwork", "Yarn"];

export default function PurchaseFilterPopover({
  filters,
  setFilters,
  vendorLookup = {},
  isOpen,
  onClose,
  isCompressed = false,
}) {
  const popoverRef = useRef(null);
  const [vendorSearch, setVendorSearch] = useState("");
  const [openSection, setOpenSection] = useState("vendor"); // mutually exclusive: only tracks one active section

  useEffect(() => {
    function handleClickOutside(event) {
      if (isOpen && popoverRef.current && !popoverRef.current.contains(event.target) && !event.target.closest("#purchases-filter-visual-btn")) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleSection = (section) => setOpenSection(openSection === section ? null : section);

  const vendors = Object.entries(vendorLookup).map(([id, name]) => ({ id, name }));
  const filteredVendors = vendors.filter((v) => v.name.toLowerCase().includes(vendorSearch.toLowerCase()));

  const handleVendorToggle = (vendorId) => {
    const isSelected = filters.vendorIds.includes(vendorId);
    const newVendorIds = isSelected
      ? filters.vendorIds.filter((id) => id !== vendorId)
      : [...filters.vendorIds, vendorId];
    setFilters((prev) => ({ ...prev, vendorIds: newVendorIds }));
  };

  const toggleFilterItem = (key, val) => {
    const list = filters[key] || [];
    const updated = list.includes(val) ? list.filter((item) => item !== val) : [...list, val];
    setFilters((prev) => ({ ...prev, [key]: updated }));
  };

  const clearAll = () => {
    setFilters({ fromDate: "", toDate: "", financialYear: "", vendorIds: [], minAmount: "", maxAmount: "", labels: [] });
    setVendorSearch("");
  };

  const formatDateDDMMYY = (d) => d ? d.split("-").reverse().join("/").replace(/\/\d{4}$/, `/${d.split("-")[0].substring(2)}`) : "";

  const renderHeader = (title, key, count = 0) => (
    <button
      type="button"
      onClick={() => toggleSection(key)}
      className="w-full flex items-center justify-between px-2 py-1.5 bg-slate-50 hover:bg-slate-100 text-[10px] font-bold text-slate-600 uppercase tracking-wide cursor-pointer border-none outline-none select-none"
    >
      <span className="flex items-center gap-1 font-sans">
        {title}
        {count > 0 && <span className="bg-indigo-600 text-white text-[8px] px-1 py-0.2 rounded-xs">{count}</span>}
      </span>
      {openSection === key ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
    </button>
  );

  return (
    <div
      ref={popoverRef}
      className={`absolute ${isCompressed ? "left-0" : "right-0"} top-7 z-50 w-64 max-h-[900px] bg-white border border-slate-200 shadow-md rounded-sm p-2.5 flex flex-col gap-2 font-sans text-slate-800 text-[10px]`}
      id="purchases-filter-popover"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
        <span className="text-[10px] uppercase font-bold text-slate-700 tracking-wider">Filters</span>
        <button type="button" onClick={clearAll} className="text-[9px] text-indigo-600 hover:underline cursor-pointer border-none bg-transparent font-semibold">
          Clear All
        </button>
      </div>

      <div className="flex flex-col gap-1.5 max-h-[785px] overflow-y-auto pr-0.5">
        {/* Vendor */}
        <div className="flex flex-col border border-slate-100 rounded-sm overflow-hidden">
          {renderHeader("Vendor", "vendor", filters.vendorIds.length)}
          {openSection === "vendor" && (
            <div className="p-1.5 flex flex-col gap-1.5 bg-white">
              <div className="relative">
                <Search className="absolute left-1.5 top-1/2 -translate-y-1/2 text-slate-400" size={9} />
                <input
                  type="text"
                  placeholder="Search vendors..."
                  value={vendorSearch}
                  onChange={(e) => setVendorSearch(e.target.value)}
                  className="w-full h-5.5 bg-slate-50 border border-slate-200 rounded-xs pl-5 pr-1.5 text-[10px] outline-none focus:border-indigo-400 font-sans"
                />
              </div>
              <div className="max-h-[168px] overflow-y-auto flex flex-col gap-1 pr-0.5">
                {filteredVendors.length > 0 ? (
                  filteredVendors.map((v) => {
                    const isChecked = filters.vendorIds.includes(v.id);
                    return (
                      <label key={v.id} className="flex items-center gap-1.5 p-1 hover:bg-slate-50 rounded-xs cursor-pointer select-none text-[10px] text-slate-700">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleVendorToggle(v.id)}
                          className="rounded-xs border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer h-3 w-3"
                        />
                        <span className="truncate">{v.name}</span>
                      </label>
                    );
                  })
                ) : (
                  <span className="text-[10px] text-slate-400 text-center py-2 font-medium">No vendors found</span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Label */}
        <div className="flex flex-col border border-slate-100 rounded-sm overflow-hidden">
          {renderHeader("Label", "label", (filters.labels || []).length)}
          {openSection === "label" && (
            <div className="p-1.5 flex flex-col gap-0.5 bg-white max-h-[144px] overflow-y-auto">
              {LABELS_OPTIONS.map((lbl) => (
                <label key={lbl} className="flex items-center gap-1.5 p-1 hover:bg-slate-50 rounded-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={(filters.labels || []).includes(lbl)}
                    onChange={() => toggleFilterItem("labels", lbl)}
                    className="rounded-xs text-indigo-600 cursor-pointer h-3 w-3"
                  />
                  <span>{lbl}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Date Range Inline */}
        <div className="flex flex-col border border-slate-100 rounded-sm overflow-hidden">
          {renderHeader("Purchase Date", "date", (filters.fromDate || filters.toDate) ? 1 : 0)}
          {openSection === "date" && (
            <div className="p-1.5 grid grid-cols-2 gap-1.5 bg-white text-[9px]">
              <div className="flex flex-col gap-0.5">
                <span className="text-slate-400 font-medium">From {filters.fromDate ? `(${formatDateDDMMYY(filters.fromDate)})` : ""}</span>
                <input
                  type="date"
                  value={filters.fromDate}
                  onChange={(e) => setFilters((p) => ({ ...p, fromDate: e.target.value }))}
                  className="h-6 bg-slate-50 border border-slate-200 rounded-xs px-1 text-[10px] font-mono outline-none focus:border-indigo-500 w-full text-slate-800"
                />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-slate-400 font-medium">To {filters.toDate ? `(${formatDateDDMMYY(filters.toDate)})` : ""}</span>
                <input
                  type="date"
                  value={filters.toDate}
                  onChange={(e) => setFilters((p) => ({ ...p, toDate: e.target.value }))}
                  className="h-6 bg-slate-50 border border-slate-200 rounded-xs px-1 text-[10px] font-mono outline-none focus:border-indigo-500 w-full text-slate-800"
                />
              </div>
            </div>
          )}
        </div>

        {/* Total Value Inline */}
        <div className="flex flex-col border border-slate-100 rounded-sm overflow-hidden">
          {renderHeader("Total Value", "amount", (filters.minAmount || filters.maxAmount) ? 1 : 0)}
          {openSection === "amount" && (
            <div className="p-1.5 grid grid-cols-2 gap-1.5 bg-white text-[9px]">
              <div className="flex flex-col gap-0.5">
                <span className="text-slate-400 font-medium">Min (₹)</span>
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.minAmount}
                  onChange={(e) => setFilters((p) => ({ ...p, minAmount: e.target.value }))}
                  className="h-6 bg-slate-50 border border-slate-200 rounded-xs px-1.5 text-[10px] font-mono outline-none focus:border-indigo-500 w-full text-slate-800"
                />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-slate-400 font-medium">Max (₹)</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.maxAmount}
                  onChange={(e) => setFilters((p) => ({ ...p, maxAmount: e.target.value }))}
                  className="h-6 bg-slate-50 border border-slate-200 rounded-xs px-1.5 text-[10px] font-mono outline-none focus:border-indigo-500 w-full text-slate-800"
                />
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
