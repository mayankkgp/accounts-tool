import React from "react";
import { Loader2, ArrowRight, ArrowLeft } from "lucide-react";

/**
 * PurchaseDraftingFooter Component
 * 
 * Renders the compact, highly styled action bar footer at the bottom of the right pane.
 * Layout and container classes cloned 1:1 from Sales Cost Inwarding / ConditionBDrafting.jsx.
 */
export default function PurchaseDraftingFooter({
  step = 1,
  isSaving,
  onSave,
  onNext,
  onBook,
  onBack,
  isNextDisabled = false,
  isBookDisabled = false
}) {
  return (
    <div
      className={`h-12 shrink-0 bg-slate-50 border-t border-black px-4 py-2 flex items-center font-sans select-none ${
        step === 2 && onBack ? "justify-between" : "justify-end"
      }`}
      id="purchase-drafting-footer"
    >
      {step === 2 && onBack && (
        <button
          type="button"
          onClick={onBack}
          disabled={isSaving}
          className="h-6 bg-white border border-slate-300 hover:bg-slate-50 hover:border-slate-400 disabled:opacity-40 text-slate-700 rounded-sm px-3 text-xs uppercase font-bold tracking-wider cursor-pointer flex items-center justify-center gap-1.5 shrink-0 transition-all shadow-xs"
          id="btn-drafting-back"
        >
          <ArrowLeft size={11} className="stroke-[2.5]" />
          <span>Back</span>
        </button>
      )}

      {/* Right action button group with increased horizontal spacing */}
      <div className="flex items-center gap-4 select-none" id="drafting-footer-cta-group">
        <button
          type="button"
          onClick={() => onSave("draft")}
          disabled={isSaving}
          className="h-6 bg-white border border-slate-300 hover:bg-slate-50 hover:border-slate-400 disabled:opacity-40 text-indigo-700 rounded-sm px-4 text-xs uppercase font-bold tracking-wider cursor-pointer flex items-center justify-center gap-1.5 shrink-0 transition-all shadow-xs"
          id="btn-drafting-save"
        >
          {isSaving ? (
            <Loader2 size={11} className="animate-spin text-slate-450" />
          ) : (
            <span>Save</span>
          )}
        </button>

        {step === 1 ? (
          <button
            type="button"
            onClick={onNext}
            disabled={isSaving || isNextDisabled}
            className="h-6 bg-indigo-700 hover:bg-indigo-600 disabled:opacity-40 text-white rounded-sm px-4.5 text-xs uppercase font-bold tracking-wider cursor-pointer flex items-center justify-center gap-1.5 shrink-0 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-xs"
            id="btn-drafting-next"
          >
            <span>Next</span>
            <ArrowRight size={11} className="stroke-[2.5]" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onBook}
            disabled={isSaving || isBookDisabled}
            className="h-6 bg-indigo-700 hover:bg-indigo-600 disabled:opacity-40 text-white rounded-sm px-4.5 text-xs uppercase font-bold tracking-wider cursor-pointer flex items-center justify-center gap-1.5 shrink-0 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-xs"
            id="btn-drafting-book"
          >
            {isSaving ? (
              <Loader2 size={11} className="animate-spin text-white" />
            ) : (
              <span>Book Purchase</span>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
