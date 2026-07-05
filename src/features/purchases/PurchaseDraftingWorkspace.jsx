import React, { useState, useEffect } from "react";
import { GripVertical } from "lucide-react";
import { extractInvoiceAI, savePurchase, calculatePurchaseTaxesSync } from "../../services/purchaseService";
import PurchaseDocViewer from "./PurchaseDocViewer";
import PurchaseDraftingHeader from "./PurchaseDraftingHeader";
import PurchaseDraftingGrid from "./PurchaseDraftingGrid";
import PurchaseDraftingFooter from "./PurchaseDraftingFooter";
import UnlinkedPurchasesList from "../sales/UnlinkedPurchasesList";
import { fileCache } from "./purchaseHelpers";

const getFinancialYear = (d) => {
  if (!d) return "2025-2026";
  const p = d.trim().split(/[-/]/);
  let y = p[0]?.length === 4 ? parseInt(p[0]) : parseInt(p[2]);
  if (!isNaN(y) && y < 100) {
    y = 2000 + y;
  }
  const m = parseInt(p[1]);
  if (isNaN(y) || isNaN(m)) return "2025-2026";
  return m >= 4 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
};

export default function PurchaseDraftingWorkspace({ file, onClose, onSaveSuccess, editingPurchase }) {
  const [leftWidth, setLeftWidth] = useState(35);
  const [isLeftOpen, setIsLeftOpen] = useState(true);
  const [currentStep, setCurrentStep] = useState(1);

  const [vendors, setVendors] = useState([]);
  const [vendorId, setVendorId] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [poNumber, setPoNumber] = useState("");
  const [lValue, setLValue] = useState("");
  const [label, setLabel] = useState("Finished");
  const [isVerifying, setIsVerifying] = useState(false);
  const [overallDiscount, setOverallDiscount] = useState("");
  const [freight, setFreight] = useState("");
  const [lineItems, setLineItems] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [unlinkedPurchases, setUnlinkedPurchases] = useState([]);

  const handleUpdateUnlinkedBucket = (id, field, value) => {
    setUnlinkedPurchases((prev) =>
      prev.map((u) => (u.id === id ? { ...u, [field]: Number(value) || 0 } : u))
    );
  };

  const isStep1Valid = () => {
    if (!vendorId) return false;
    if (!invoiceNumber || !invoiceNumber.trim()) return false;
    if (!purchaseDate || !purchaseDate.trim()) return false;
    if (!label || !label.trim()) return false;
    if (lValue === undefined || lValue === null || String(lValue).trim() === "") return false;

    if (!lineItems || lineItems.length === 0) return false;
    
    for (const item of lineItems) {
      if (!item.itemName || !item.itemName.trim()) return false;
      if (!item.hsnCode || !item.hsnCode.trim()) return false;
      const qty = Number(item.quantity);
      const rate = Number(item.rate);
      if (isNaN(qty) || qty <= 0) return false;
      if (isNaN(rate) || rate <= 0) return false;
    }

    return true;
  };

  const isStep2Valid = () => {
    if (!unlinkedPurchases || unlinkedPurchases.length === 0) return false;
    return unlinkedPurchases.every((u) => {
      const inv = Number(u.toInventory) || 0;
      const pending = Number(u.debitPending) || 0;
      const waste = Number(u.wasteage) || 0;
      return (inv + pending + waste) === u.availableQty;
    });
  };

  const convertDateToDDMMYY = (dateStr) => {
    if (!dateStr) return "";
    const parts = dateStr.split(/[-/]/);
    if (parts.length === 3) {
      let day = parts[0] || "";
      let month = parts[1] || "";
      let year = parts[2] || "";
      if (day.length === 1) day = "0" + day;
      if (month.length === 1) month = "0" + month;
      if (year.length === 4) year = year.substring(2, 4);
      else if (year.length === 1) year = "0" + year;
      return `${day}/${month}/${year}`;
    }
    return dateStr;
  };

  const handleVerify = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
    }, 1000);
  };

  useEffect(() => {
    if (editingPurchase) {
      setVendorId(editingPurchase.vendorId || "");
      setInvoiceNumber(editingPurchase.invoiceNumber || "");
      setPurchaseDate(editingPurchase.purchaseDate || "");
      setPoNumber(editingPurchase.poNumber || "");
      setLValue(editingPurchase.lValue !== undefined && editingPurchase.lValue !== null ? String(editingPurchase.lValue) : "");
      setLabel(editingPurchase.label || "Finished");
      setOverallDiscount(editingPurchase.overallDiscount || "");
      setFreight(editingPurchase.freight || "");
      setLineItems(editingPurchase.items?.map((it, idx) => ({ ...it, rowId: it.rowId || `item-${idx}` })) || []);

      const step = editingPurchase.currentStep || 1;
      setCurrentStep(step);
      if (step === 2) {
        setUnlinkedPurchases(editingPurchase.items?.map((it, idx) => ({
          id: it.rowId || `item-${idx}`,
          itemName: it.itemName || `Item ${idx + 1}`,
          availableQty: Number(it.quantity) || 0,
          rate: Number(it.rate) || 0,
          hsnCode: it.hsnCode || "520832",
          lValue: Number(editingPurchase.lValue) || 100,
          toInventory: it.toInventory !== undefined ? Number(it.toInventory) : Number(it.quantity) || 0,
          debitIssued: Number(it.debitIssued) || 0,
          debitPending: Number(it.debitPending) || 0,
          wasteage: Number(it.wasteage) || 0,
          uom: it.uom || "m"
        })) || []);
      }
    } else if (file) {
      extractInvoiceAI(file).then((data) => {
        setVendorId(data.vendorId || "");
        setInvoiceNumber(data.invoiceNumber || "");
        setPurchaseDate(convertDateToDDMMYY(data.purchaseDate || ""));
        setPoNumber(data.poNumber || "");
        setLValue(data.lValue || "");
        if (data.label) {
          setLabel(data.label);
        }
        setOverallDiscount(data.overallDiscount || "");
        setFreight(data.freight || "");
        setLineItems(data.items || []);
      }).catch(() => {});
    }
  }, [file, editingPurchase]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("fabrito_entities") || "[]");
    setVendors(stored.filter((ent) => ent.type === "vendor" && ent.status === "active"));
  }, []);

  const handleSeparatorMouseDown = (e) => {
    e.preventDefault();
    const startX = e.clientX, startW = leftWidth, totalW = window.innerWidth;
    const onMove = (me) => {
      let next = startW + ((me.clientX - startX) / totalW) * 100;
      setLeftWidth(Math.max(15, Math.min(75, next)));
    };
    const onUp = () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  };

  const handleSave = async (status) => {
    if (!vendorId) return alert("Vendor selection is mandatory!");
    
    if (status === "finalized" && currentStep === 2) {
      const unbalancedItem = unlinkedPurchases.find(
        (u) => (Number(u.toInventory) || 0) + (Number(u.debitPending) || 0) + (Number(u.wasteage) || 0) !== u.availableQty
      );
      if (unbalancedItem) {
        alert(`Quantity of "${unbalancedItem.itemName}" is not balanced. Total must equal ${unbalancedItem.availableQty}.`);
        return;
      }
    }

    setIsSaving(true);
    try {
      const payload = {
        id: editingPurchase?.id,
        origin: "ai",
        fileName: file?.name || editingPurchase?.fileName,
        currentStep,
        vendorId,
        invoiceNumber: invoiceNumber.trim(),
        purchaseDate: purchaseDate.trim(),
        financialYear: getFinancialYear(purchaseDate),
        poNumber: poNumber.trim(),
        lValue: String(lValue).trim(),
        label,
        overallDiscount: Number(overallDiscount) || 0,
        freight: Number(freight) || 0,
        items: lineItems.map((it) => {
          const unlinked = unlinkedPurchases.find((u) => u.id === it.rowId);
          return {
            rowId: it.rowId,
            itemName: it.itemName.trim(),
            description: (it.description || "").trim(),
            hsnCode: (it.hsnCode || "").trim(),
            rate: Number(it.rate) || 0,
            quantity: Number(it.quantity) || 0,
            uom: it.uom || "m",
            itemDiscount: Number(it.itemDiscount) || 0,
            cgst: it.cgst !== undefined ? Number(it.cgst) : undefined,
            sgst: it.sgst !== undefined ? Number(it.sgst) : undefined,
            igst: it.igst !== undefined ? Number(it.igst) : undefined,
            toInventory: unlinked ? unlinked.toInventory : (Number(it.quantity) || 0),
            debitIssued: unlinked ? unlinked.debitIssued : 0,
            debitPending: unlinked ? unlinked.debitPending : 0,
            wasteage: unlinked ? unlinked.wasteage : 0,
          };
        })
      };
      const saved = await savePurchase(payload, status);
      if (status === "draft" && saved && saved.id) {
        if (file) {
          fileCache.set(saved.id, file);
        }
      }
      if (status === "finalized") {
        const stock = JSON.parse(localStorage.getItem("fabrito_stock") || "{}");
        lineItems.forEach((it) => {
          const k = it.itemName.trim().toLowerCase();
          if (k) {
            const unlinked = unlinkedPurchases.find((u) => u.id === it.rowId);
            const amtToAdd = unlinked ? unlinked.toInventory : (Number(it.quantity) || 0);
            stock[k] = (stock[k] || 0) + amtToAdd;
          }
        });
        localStorage.setItem("fabrito_stock", JSON.stringify(stock));
        setIsSaving(false);
        onSaveSuccess();
      } else {
        setIsSaving(false);
        alert("Draft saved successfully!");
      }
    } catch {
      setIsSaving(false);
    }
  };

  const computedTaxes = calculatePurchaseTaxesSync(lineItems, vendorId, Number(overallDiscount) || 0);

  return (
    <div className="flex-1 flex flex-col bg-slate-100 font-sans text-xs select-none p-2 h-full gap-2 relative" id="purchase-drafting-workspace">
      <div className="flex-1 flex overflow-hidden min-h-0 items-stretch" id="purchase-drafting-panes">
        {isLeftOpen && (
          <>
            <div style={{ width: `${leftWidth}%` }} className="flex flex-col select-none min-h-0 shrink-0 h-full">
              <PurchaseDocViewer
                file={file}
                extractedData={{ invoiceNumber, purchaseDate, poNumber, overallDiscount, freight, items: lineItems }}
                onCollapse={() => setIsLeftOpen(false)}
              />
            </div>
            <div onMouseDown={handleSeparatorMouseDown} className="w-1 h-full bg-slate-200 hover:bg-slate-300 active:bg-indigo-500 cursor-col-resize flex items-center justify-center transition-colors group z-20" title="Drag to resize">
              <span className="w-0.5 h-6 bg-slate-350 group-hover:bg-indigo-600 transition-colors rounded-xs" />
            </div>
          </>
        )}
        <div style={{ width: isLeftOpen ? `${100 - leftWidth}%` : "100%" }} className="flex-1 flex flex-col min-h-0 h-full bg-transparent pl-2.5 pr-0 py-0 shrink-0">
          <PurchaseDraftingHeader
            vendorId={vendorId}
            setVendorId={setVendorId}
            invoiceNumber={invoiceNumber}
            setInvoiceNumber={setInvoiceNumber}
            purchaseDate={purchaseDate}
            setPurchaseDate={setPurchaseDate}
            lValue={lValue}
            setLValue={setLValue}
            label={label}
            setLabel={setLabel}
            vendors={vendors}
            isLeftPaneOpen={isLeftOpen}
            onToggleLeftPane={() => setIsLeftOpen(true)}
            onVerify={handleVerify}
            isVerifying={isVerifying}
            isSaving={isSaving}
            onClose={onClose}
            badgeText={currentStep === 2 ? "SETTLE PURCHASE" : "Record Purchase"}
            readOnly={currentStep === 2}
          />
          {currentStep === 1 ? (
            <div className="flex-1 overflow-y-auto my-2 min-h-0" id="purchase-renderer-wrapper">
              <PurchaseDraftingGrid
                lineItems={lineItems}
                setLineItems={setLineItems}
                computedTaxes={computedTaxes}
                freight={freight}
                setFreight={setFreight}
                discount={overallDiscount}
                setDiscount={setOverallDiscount}
                isLocked={isVerifying || isSaving}
              />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto my-2 min-h-0 relative [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-200 [&::-webkit-scrollbar-thumb]:rounded-full" id="purchase-renderer-wrapper-step2">
              <UnlinkedPurchasesList
                unlinkedPurchases={unlinkedPurchases}
                handleUpdateUnlinkedBucket={handleUpdateUnlinkedBucket}
                hideHeader={true}
                hideBorder={true}
                isStep2={true}
              />
            </div>
          )}
          <PurchaseDraftingFooter
            step={currentStep}
            isSaving={isSaving}
            onSave={handleSave}
            isNextDisabled={!isStep1Valid()}
            isBookDisabled={!isStep2Valid()}
            onNext={() => {
              if (!vendorId) {
                alert("Vendor selection is mandatory!");
                return;
              }
              // Map lineItems to unlinkedPurchases
              setUnlinkedPurchases(
                lineItems.map((it, idx) => ({
                  id: it.rowId || `item-${idx}`,
                  itemName: it.itemName || `Item ${idx + 1}`,
                  availableQty: Number(it.quantity) || 0,
                  rate: Number(it.rate) || 0,
                  hsnCode: it.hsnCode || "520832",
                  lValue: Number(lValue) || 100,
                  toInventory: Number(it.quantity) || 0, // default distribute everything to inventory
                  debitIssued: 0,
                  debitPending: 0,
                  wasteage: 0,
                  uom: it.uom || "m"
                }))
              );
              setCurrentStep(2);
            }}
            onBook={() => handleSave("finalized")}
            onBack={() => setCurrentStep(1)}
          />
        </div>
      </div>
    </div>
  );
}
