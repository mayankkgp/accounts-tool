import React from "react";
import { AlertCircle, CheckCircle } from "lucide-react";

export default function PurchaseHeaderFormGrid({
  vendorId,
  setVendorId,
  invoiceNumber,
  setInvoiceNumber,
  purchaseDate,
  setPurchaseDate,
  vendors = [],
  isSaving = false,
  isCheckingDuplicate = false,
  isDuplicate = false,
  errorMessage = ""
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-sm p-4 flex flex-col gap-3 font-sans text-xs" id="purchase-header-form-grid">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="header-grid-wrapper">
        {/* 1. Vendor Selection */}
        <div className="flex flex-col gap-1" id="vendor-field-wrapper">
          <label className="text-[10px] uppercase tracking-wide text-slate-500 font-bold" id="label-vendor">
            Vendor Entity *
          </label>
          <select
            value={vendorId}
            onChange={(e) => setVendorId(e.target.value)}
            disabled={isSaving}
            className="w-full h-8 bg-white border border-slate-300 rounded-sm px-2 text-xs font-semibold hover:border-slate-400 focus:border-indigo-500 outline-none"
            id="input-select-vendor"
          >
            <option value="">-- Choose Vendor --</option>
            {vendors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.brandName || v.businessName || v.name}
              </option>
            ))}
          </select>
        </div>

        {/* 2. Invoice Number with Validation Indicators */}
        <div className="flex flex-col gap-1" id="invoice-field-wrapper">
          <label className="text-[10px] uppercase tracking-wide text-slate-500 font-bold" id="label-invoice">
            Invoice No *
          </label>
          <div className="relative">
            <input
              type="text"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              disabled={isSaving}
              className={`w-full h-8 bg-white border rounded-sm px-2 pr-8 text-xs text-slate-800 leading-tight outline-none font-semibold ${
                isDuplicate ? "border-rose-300 focus:border-rose-500" : "border-slate-300 focus:border-indigo-500"
              }`}
              placeholder="e.g. INV-2026-001"
              id="input-invoice-number"
            />
            <div className="absolute right-2 top-2.5 flex items-center">
              {isCheckingDuplicate && <span className="w-3 h-3 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />}
              {!isCheckingDuplicate && isDuplicate && <AlertCircle size={13} className="text-rose-500" title="Duplicate Invoice Number Detected!" />}
              {!isCheckingDuplicate && !isDuplicate && invoiceNumber?.trim() && <CheckCircle size={13} className="text-emerald-500" />}
            </div>
          </div>
        </div>

        {/* 3. Purchase Date */}
        <div className="flex flex-col gap-1" id="date-field-wrapper">
          <label className="text-[10px] uppercase tracking-wide text-slate-500 font-bold" id="label-date">
            Purchase Date (DD/MM/YY) *
          </label>
          <input
            type="text"
            value={purchaseDate}
            onChange={(e) => setPurchaseDate(e.target.value)}
            disabled={isSaving}
            className="w-full h-8 bg-white border border-slate-300 rounded-sm px-2 text-xs text-slate-800 outline-none focus:border-indigo-500 font-semibold"
            placeholder="DD/MM/YY"
            id="input-purchase-date"
          />
        </div>
      </div>

      {/* Error and Warning Messages */}
      {errorMessage && (
        <div className="flex items-center gap-1.5 text-rose-600 font-medium text-[11px] bg-rose-50 border border-rose-100 p-2 rounded-sm" id="header-error-message">
          <AlertCircle size={13} />
          <span>{errorMessage}</span>
        </div>
      )}
      {!errorMessage && isDuplicate && (
        <div className="flex items-center gap-1.5 text-rose-600 font-medium text-[11px] bg-rose-50 border border-rose-100 p-2 rounded-sm" id="header-duplicate-warning">
          <AlertCircle size={13} />
          <span>Warning: Invoice Number is already recorded in the system.</span>
        </div>
      )}
    </div>
  );
}
