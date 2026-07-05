import React from "react";

export default function PurchaseDetailStep1Block({ purchase, taxDetail, isIntrastate }) {
  const items = purchase?.items || [];
  const freight = Number(purchase?.freight) || 0;
  const discount = Number(purchase?.overallDiscount) || 0;

  // calculate basic sum and totals
  const basicSum = items.reduce((acc, curr) => acc + (Number(curr.rate) || 0) * (Number(curr.quantity) || 0), 0);
  const taxSum = items.reduce((acc, curr) => {
    const qtyVal = Number(curr.quantity) || 0;
    const rateVal = Number(curr.rate) || 0;
    const rowBasic = qtyVal * rateVal;
    if (isIntrastate) {
      const cgstRate = curr.cgst !== undefined ? Number(curr.cgst) : 9;
      const sgstRate = curr.sgst !== undefined ? Number(curr.sgst) : 9;
      return acc + (rowBasic * (cgstRate + sgstRate) / 100);
    } else {
      const igstRate = curr.igst !== undefined ? Number(curr.igst) : 18;
      return acc + (rowBasic * igstRate / 100);
    }
  }, 0);
  const totalWithTax = basicSum + taxSum;

  return (
    <div className="flex flex-col gap-2 shrink-0 font-sans text-xs" id="purchase-detail-step1-block">
      <div className="border border-slate-200/80 rounded-sm bg-white overflow-hidden flex flex-col" id="step1-table-wrapper">
        <div className="h-6 bg-slate-900 px-3 flex items-center justify-between shrink-0 font-sans border-b border-slate-950">
          <span className="text-[9px] uppercase tracking-wide font-bold text-slate-400">Purchase Items Grid</span>
          <span className="text-[9px] font-mono text-slate-400">{items.length} records</span>
        </div>

        <div className="overflow-auto max-h-[220px]">
          <table className="w-full border-collapse text-left text-slate-700 text-xs">
            <thead className="bg-slate-100 text-[10px] uppercase tracking-wider text-slate-500 font-bold h-6 sticky top-0 border-b border-slate-250 select-none z-10 font-sans">
              <tr>
                <th className="py-0.5 px-2 text-center w-[4%]">#</th>
                <th className="py-0.5 px-1 text-left w-[36%]">Item Description</th>
                <th className="py-0.5 px-1 text-center w-[10%]">HSN</th>
                <th className="py-0.5 px-1 text-center w-[80px]">Qty</th>
                <th className="py-0.5 px-1 text-center w-[8%]">Rate (₹)</th>
                {!isIntrastate ? (
                  <th className="py-0.5 px-1 text-center w-[10%]">IGST</th>
                ) : (
                  <>
                    <th className="py-0.5 px-1 text-center w-[6%]">CGST</th>
                    <th className="py-0.5 px-1 text-center w-[6%]">SGST</th>
                  </>
                )}
                <th className="py-0.5 px-1 text-right w-[10%]">Subtotal</th>
                <th className="py-0.5 px-1 text-right w-[12%] pr-3">Adj Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 font-mono text-xs bg-white">
              {items.map((it, idx) => {
                const igstRate = it.igst !== undefined ? Number(it.igst) : 18;
                const cgstRate = it.cgst !== undefined ? Number(it.cgst) : 9;
                const sgstRate = it.sgst !== undefined ? Number(it.sgst) : 9;

                const qtyVal = Number(it.quantity) || 0;
                const rateVal = Number(it.rate) || 0;
                const rowBasic = qtyVal * rateVal;
                
                const rowTax = isIntrastate 
                  ? (rowBasic * (cgstRate + sgstRate) / 100) 
                  : (rowBasic * igstRate / 100);
                const rowSubtotal = rowBasic + rowTax;

                const propPercent = basicSum > 0 ? rowBasic / basicSum : 0;
                const proportionalAdjustment = (freight - discount) * propPercent;
                const rowAdjustedTotal = rowSubtotal + proportionalAdjustment;

                return (
                  <tr key={it.rowId || idx} className="h-7 hover:bg-slate-50/40 border-b border-slate-200">
                    <td className="py-0.5 px-2 text-center font-bold text-slate-400 font-sans">{idx + 1}</td>
                    <td className="py-0.5 px-1 font-sans font-semibold text-slate-800 truncate" title={it.itemName}>
                      {it.itemName}
                    </td>
                    <td className="py-0.5 px-1 text-center text-slate-600">{it.hsnCode || "—"}</td>
                    <td className="py-0.5 px-1 text-center text-slate-900 font-bold">
                      {qtyVal} <span className="font-sans text-[10px] text-slate-500 font-medium">{it.uom || "m"}</span>
                    </td>
                    <td className="py-0.5 px-1 text-center text-slate-600">₹{rateVal.toFixed(2)}</td>
                    {!isIntrastate ? (
                      <td className="py-0.5 px-1 text-center text-slate-600">{igstRate}%</td>
                    ) : (
                      <>
                        <td className="py-0.5 px-1 text-center text-slate-600">{cgstRate}%</td>
                        <td className="py-0.5 px-1 text-center text-slate-600">{sgstRate}%</td>
                      </>
                    )}
                    <td className="py-0.5 px-1 text-right text-slate-800 pr-1 font-bold">₹{rowSubtotal.toFixed(2)}</td>
                    <td className="py-0.5 px-1 text-right text-indigo-700 pr-3 font-bold bg-indigo-50/10">₹{rowAdjustedTotal.toFixed(2)}</td>
                  </tr>
                );
              })}
              {items.length === 0 && (
                <tr>
                  <td colSpan={!isIntrastate ? 8 : 9} className="py-6 text-center italic text-slate-400">No items defined.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 bg-slate-50 border border-slate-200 rounded-sm p-2 shrink-0 font-sans" id="purchase-financial-summary">
        <div className="flex flex-col gap-1">
          <label className="text-[9px] uppercase tracking-wide text-slate-500 font-bold">Freight (₹)</label>
          <div className="h-6 bg-slate-50 border border-slate-250 rounded-[1px] px-1.5 text-xs font-mono font-bold text-slate-600 flex items-center justify-start select-none">
            ₹{freight.toFixed(2)}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[9px] uppercase tracking-wide text-slate-500 font-bold">Discount (₹)</label>
          <div className="h-6 bg-slate-50 border border-slate-250 rounded-[1px] px-1.5 text-xs font-mono font-bold text-slate-600 flex items-center justify-start select-none">
            ₹{discount.toFixed(2)}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[9px] uppercase tracking-wide text-slate-500 font-bold">Total Excl. Taxes (₹)</label>
          <div className="h-6 bg-slate-100 border border-slate-300 rounded-[1px] px-1.5 text-xs font-mono font-bold text-slate-600 flex items-center justify-start select-none">
            ₹{basicSum.toFixed(2)}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[9px] uppercase tracking-wide text-slate-500 font-bold">Total Incl. Taxes (₹)</label>
          <div className="h-6 bg-indigo-50 border border-indigo-200 rounded-[1px] px-1.5 text-xs font-mono font-bold text-indigo-700 flex items-center justify-start select-none">
            ₹{totalWithTax.toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
}
