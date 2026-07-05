import React, { useState, useEffect } from "react";
import InvoiceScanPreview from "./InvoiceScanPreview";
import PurchaseHeaderFormGrid from "./PurchaseHeaderFormGrid";
import { savePurchase } from "../../services/purchaseService";

export default function PurchaseCreateForm({ onClose, onSaveSuccess, initialFile = null }) {
  const [vendorId, setVendorId] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [vendors, setVendors] = useState([]);
  const [lineItems, setLineItems] = useState([
    { rowId: "item-1", itemName: "Yarn Lot A", hsnCode: "5208", rate: "120", quantity: "250", uom: "kg" }
  ]);
  const [isSaving, setIsSaving] = useState(false);
  const [isCheckingDuplicate, setIsCheckingDuplicate] = useState(false);
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const calculateTotalAmount = (items) => {
    return items.reduce((acc, item) => acc + (Number(item.rate) || 0) * (Number(item.quantity) || 0), 0);
  };

  const getDerivedFinancialYear = (dateStr) => {
    if (!dateStr) return "2025-2026";
    const parts = dateStr.split("/");
    const year = parts[2] ? (parts[2].length === 2 ? 2000 + parseInt(parts[2]) : parseInt(parts[2])) : 2026;
    const month = parseInt(parts[1]) || 4;
    return month >= 4 ? `${year}-${year + 1}` : `${year - 1}-${year}`;
  };

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("fabrito_entities") || "[]");
    setVendors(stored.filter((ent) => ent.type === "vendor" && ent.status === "active"));
    const today = new Date();
    setPurchaseDate(`${String(today.getDate()).padStart(2, "0")}/${String(today.getMonth() + 1).padStart(2, "0")}/${String(today.getFullYear()).substring(2)}`);
  }, []);

  useEffect(() => {
    if (!invoiceNumber) {
      setIsDuplicate(false);
      return;
    }
    setIsCheckingDuplicate(true);
    const timer = setTimeout(() => {
      const stored = JSON.parse(localStorage.getItem("fabrito_purchases") || "[]");
      setIsDuplicate(stored.some((p) => p.invoiceNumber?.trim().toLowerCase() === invoiceNumber.trim().toLowerCase()));
      setIsCheckingDuplicate(false);
    }, 400);
    return () => clearTimeout(timer);
  }, [invoiceNumber]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!vendorId) return setErrorMessage("Vendor entity is required");
    if (!invoiceNumber) return setErrorMessage("Invoice number is required");
    if (isDuplicate) return setErrorMessage("Cannot submit a duplicate invoice!");
    
    setIsSaving(true);
    try {
      const payload = {
        vendorId,
        invoiceNumber,
        purchaseDate,
        financialYear: getDerivedFinancialYear(purchaseDate),
        items: lineItems,
        totalAmount: calculateTotalAmount(lineItems)
      };
      await savePurchase(payload, "draft");
      onSaveSuccess?.();
    } catch (err) {
      setErrorMessage(err.message || "Failed to record purchase");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row gap-4 p-4 h-full min-h-0 bg-slate-50 overflow-hidden font-sans" id="purchase-create-form-parent">
      {initialFile && (
        <div className="w-full md:w-1/3 shrink-0 h-full">
          <InvoiceScanPreview file={initialFile} extractedData={{ invoiceNumber, purchaseDate, items: lineItems }} />
        </div>
      )}
      <div className="flex-1 flex flex-col gap-4 overflow-y-auto h-full min-w-0">
        <PurchaseHeaderFormGrid
          vendorId={vendorId} setVendorId={setVendorId}
          invoiceNumber={invoiceNumber} setInvoiceNumber={setInvoiceNumber}
          purchaseDate={purchaseDate} setPurchaseDate={setPurchaseDate}
          vendors={vendors} isSaving={isSaving} isCheckingDuplicate={isCheckingDuplicate}
          isDuplicate={isDuplicate} errorMessage={errorMessage}
        />
        <div className="flex justify-end gap-3 shrink-0 mt-auto pt-4 border-t border-slate-200">
          <button type="button" onClick={onClose} className="px-4 h-9 rounded-sm border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer font-medium text-xs">
            Cancel
          </button>
          <button type="submit" onClick={handleSubmit} disabled={isSaving || isCheckingDuplicate} className="px-5 h-9 rounded-sm bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer font-semibold text-xs flex items-center justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed">
            {isSaving ? "Saving..." : "Record Purchase"}
          </button>
        </div>
      </div>
    </div>
  );
}
