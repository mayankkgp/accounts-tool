import React, { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { transitionItemToReviewed } from "../../services/inventoryService";

/**
 * ToDebitPendingAction Component
 * Handles mapping quantities and saving the item.
 */
export default function ToDebitPendingAction({ item, onUpdateSuccess }) {
  const [debitIssued, setDebitIssued] = useState(item.buckets?.debitIssued || 0);
  const [inventory, setInventory] = useState(item.buckets?.inventory || 0);
  const [wastage, setWastage] = useState(item.buckets?.wastage || 0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Sync with item prop changes
  useEffect(() => {
    setDebitIssued(item.buckets?.debitIssued || 0);
    setInventory(item.buckets?.inventory || 0);
    setWastage(item.buckets?.wastage || 0);
    setErrorMsg("");
  }, [item]);

  const handlePendingSave = async (e) => {
    e.preventDefault();
    const di = Number(debitIssued) || 0;
    const inv = Number(inventory) || 0;
    const w = Number(wastage) || 0;
    
    if (di < 0 || inv < 0 || w < 0) {
      setErrorMsg("Quantities cannot be negative");
      return;
    }
    
    if (di + inv + w > item.qty) {
      setErrorMsg(`Sum (${di + inv + w}${item.uom || 'm'}) exceeds available stock (${item.qty}${item.uom || 'm'})`);
      return;
    }

    setErrorMsg("");
    setIsSubmitting(true);

    try {
      const updated = await transitionItemToReviewed(item.id, {
        buckets: { debitIssued: di, inventory: inv, wasteage: w },
        user: "Finance Manager"
      });
      if (onUpdateSuccess) onUpdateSuccess(updated);
    } catch (err) {
      setErrorMsg(err.message || "Failed to approve item");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handlePendingSave} className="flex flex-col gap-2.5 bg-slate-50 border border-slate-200 p-2.5 rounded-sm text-left" id="pending-action-form">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex flex-col items-start gap-0.5 min-w-[40px]">
          <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold font-sans">TO DEBIT</span>
          <div className="h-6 flex items-center">
            <span className="text-xs text-slate-800 font-bold font-mono">{item.qty} {item.uom || 'm'}</span>
          </div>
        </div>
        {[
          { label: "DEBIT ISSUED", val: debitIssued, setVal: setDebitIssued, id: "debit-issued-input" },
          { label: "INVENTORY", val: inventory, setVal: setInventory, id: "inventory-input" },
          { label: "WASTAGE", val: wastage, setVal: setWastage, id: "wastage-input" }
        ].map((f) => (
          <div key={f.label} className="flex flex-col items-start gap-0.5">
            <label className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold font-sans">{f.label}</label>
            <input 
              type="number" 
              step="any" 
              value={f.val} 
              onChange={(e) => f.setVal(e.target.value)} 
              disabled={isSubmitting} 
              className="h-6 w-16 border border-slate-300 rounded-sm px-1 text-xs focus:outline-none focus:border-indigo-500 font-medium font-mono" 
              id={f.id} 
            />
          </div>
        ))}
        <div className="flex flex-col items-start gap-0.5">
          <span className="text-[9px] text-transparent select-none font-sans">Action</span>
          <button 
            type="submit" 
            disabled={isSubmitting} 
            className="h-6 w-16 bg-slate-900 hover:bg-slate-800 text-white rounded-sm text-[10px] uppercase font-bold tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1" 
            id="save-distribution-btn"
          >
            {isSubmitting ? <Loader2 size={11} className="animate-spin" /> : null}
            <span>SAVE</span>
          </button>
        </div>
      </div>
      {errorMsg && <p className="text-[10px] text-rose-500 font-mono text-left font-semibold">{errorMsg}</p>}
    </form>
  );
}
