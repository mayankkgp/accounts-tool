import React, { useState, useEffect } from "react";
import PurchaseDraftingHeader from "./PurchaseDraftingHeader";
import PurchaseDraftingGrid from "./PurchaseDraftingGrid";
import PurchaseDraftingFooter from "./PurchaseDraftingFooter";
import UnlinkedPurchasesList from "../sales/UnlinkedPurchasesList";
import { savePurchase, calculatePurchaseTaxesSync } from "../../services/purchaseService";
import { getFinancialYear } from "./purchaseHelpers";

export default function PurchaseManualWorkspace({ onClose, onSaveSuccess, editingPurchase }) {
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
  const [lineItems, setLineItems] = useState([
    { rowId: "r_1", itemName: "", description: "", hsnCode: "", rate: "", quantity: "", uom: "kg", itemDiscount: "" }
  ]);
  const [isSaving, setIsSaving] = useState(false);
  const [unlinkedPurchases, setUnlinkedPurchases] = useState([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("fabrito_entities") || "[]");
    const activeVendors = stored.filter((ent) => ent.type === "vendor" && ent.status === "active");
    setVendors(activeVendors);
    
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
    } else if (activeVendors.length > 0) {
      setVendorId(activeVendors[0].id);
      const today = new Date();
      const dd = String(today.getDate()).padStart(2, "0");
      const mm = String(today.getMonth() + 1).padStart(2, "0");
      const yy = String(today.getFullYear()).substring(2, 4);
      setPurchaseDate(`${dd}/${mm}/${yy}`);
    }
  }, [editingPurchase]);

  const isStep1Valid = () => {
    if (!vendorId || !invoiceNumber?.trim() || !purchaseDate?.trim() || !label?.trim()) return false;
    if (lValue === undefined || lValue === null || String(lValue).trim() === "") return false;
    return lineItems.length > 0 && lineItems.every(it => 
      it.itemName?.trim() && it.hsnCode?.trim() && Number(it.quantity) > 0 && Number(it.rate) > 0
    );
  };

  const isStep2Valid = () => {
    if (!unlinkedPurchases || unlinkedPurchases.length === 0) return false;
    return unlinkedPurchases.every(u => (Number(u.toInventory) || 0) + (Number(u.debitPending) || 0) + (Number(u.wasteage) || 0) === u.availableQty);
  };

  const handleSave = async (status) => {
    if (!vendorId) return alert("Vendor selection is mandatory!");
    if (status === "finalized" && currentStep === 2) {
      const unbalancedItem = unlinkedPurchases.find(u => (Number(u.toInventory) || 0) + (Number(u.debitPending) || 0) + (Number(u.wasteage) || 0) !== u.availableQty);
      if (unbalancedItem) return alert(`Quantity of "${unbalancedItem.itemName}" is not balanced. Total must equal ${unbalancedItem.availableQty}.`);
    }
    setIsSaving(true);
    try {
      const payload = {
        id: editingPurchase?.id,
        origin: "manual",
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
      await savePurchase(payload, status);
      if (status === "finalized") {
        const stock = JSON.parse(localStorage.getItem("fabrito_stock") || "{}");
        lineItems.forEach((it) => {
          const k = it.itemName.trim().toLowerCase();
          if (k) {
            const unlinked = unlinkedPurchases.find((u) => u.id === it.rowId);
            stock[k] = (stock[k] || 0) + (unlinked ? unlinked.toInventory : (Number(it.quantity) || 0));
          }
        });
        localStorage.setItem("fabrito_stock", JSON.stringify(stock));
        onSaveSuccess();
      } else {
        alert("Draft saved successfully!");
      }
    } catch {} finally { setIsSaving(false); }
  };

  const computedTaxes = calculatePurchaseTaxesSync(lineItems, vendorId, Number(overallDiscount) || 0);

  return (
    <div className="flex-1 flex flex-col bg-slate-100 font-sans text-xs select-none p-2 h-full gap-2 relative" id="purchase-manual-workspace">
      <div className="flex-1 flex flex-col min-h-0 h-full bg-transparent p-0 shrink-0">
        <PurchaseDraftingHeader
          vendorId={vendorId} setVendorId={setVendorId} invoiceNumber={invoiceNumber} setInvoiceNumber={setInvoiceNumber}
          purchaseDate={purchaseDate} setPurchaseDate={setPurchaseDate} lValue={lValue} setLValue={setLValue}
          label={label} setLabel={setLabel} vendors={vendors} onVerify={() => { setIsVerifying(true); setTimeout(() => setIsVerifying(false), 1000); }}
          isVerifying={isVerifying} isSaving={isSaving} onClose={onClose} badgeText={currentStep === 2 ? "SETTLE PURCHASE" : "Record Purchase"} readOnly={currentStep === 2}
        />
        {currentStep === 1 ? (
          <div className="flex-1 overflow-y-auto my-2 min-h-0" id="purchase-renderer-wrapper">
            <PurchaseDraftingGrid lineItems={lineItems} setLineItems={setLineItems} computedTaxes={computedTaxes} freight={freight} setFreight={setFreight} discount={overallDiscount} setDiscount={setOverallDiscount} isLocked={isVerifying || isSaving} />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto my-2 min-h-0 relative" id="purchase-renderer-wrapper-step2">
            <UnlinkedPurchasesList unlinkedPurchases={unlinkedPurchases} handleUpdateUnlinkedBucket={(id, field, value) => setUnlinkedPurchases((prev) => prev.map((u) => (u.id === id ? { ...u, [field]: Number(value) || 0 } : u)))} hideHeader={true} hideBorder={true} isStep2={true} />
          </div>
        )}
        <PurchaseDraftingFooter
          step={currentStep} isSaving={isSaving} onSave={handleSave} isNextDisabled={!isStep1Valid()} isBookDisabled={!isStep2Valid()}
          onNext={() => {
            if (!vendorId) return alert("Vendor selection is mandatory!");
            setUnlinkedPurchases(lineItems.map((it, idx) => ({ id: it.rowId || `item-${idx}`, itemName: it.itemName || `Item ${idx + 1}`, availableQty: Number(it.quantity) || 0, rate: Number(it.rate) || 0, hsnCode: it.hsnCode || "520832", lValue: Number(lValue) || 100, toInventory: Number(it.quantity) || 0, debitIssued: 0, debitPending: 0, wasteage: 0, uom: it.uom || "m" })));
            setCurrentStep(2);
          }}
          onBook={() => handleSave("finalized")} onBack={() => setCurrentStep(1)}
        />
      </div>
    </div>
  );
}
