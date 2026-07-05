import React from "react";
import { Plus, Trash2 } from "lucide-react";
import EditableTaxCell from "../sales/EditableTaxCell";

export default function PurchaseDraftingGrid({
  lineItems = [],
  setLineItems,
  computedTaxes,
  freight = 0,
  setFreight,
  discount = 0,
  setDiscount,
  isLocked,
}) {
  const isHaryana = computedTaxes?.isIntrastate ?? true;

  const handleAddLineRow = () => {
    if (isLocked) return;
    const newId = "r_" + Math.random().toString(36).substr(2, 5);
    setLineItems([
      ...lineItems,
      {
        rowId: newId,
        itemName: "Draft Fabric / Blend",
        hsnCode: "520832",
        quantity: 100,
        rate: 150,
        uom: "m"
      }
    ]);
  };

  const handleRowChange = (rowId, field, value) => {
    if (isLocked) return;
    setLineItems(
      lineItems.map((item) => (item.rowId === rowId ? { ...item, [field]: value } : item))
    );
  };

  const handleDeleteRow = (rowId) => {
    if (isLocked) return;
    if (lineItems.length <= 1) {
      setLineItems([
        {
          rowId: "r_1",
          itemName: "",
          description: "",
          hsnCode: "",
          rate: "",
          quantity: "",
          uom: "m"
        }
      ]);
      return;
    }
    setLineItems(lineItems.filter((item) => item.rowId !== rowId));
  };

  const basicSum = lineItems.reduce((acc, curr) => acc + (Number(curr.rate) || 0) * (Number(curr.quantity) || 0), 0);
  
  const taxSum = lineItems.reduce((acc, curr) => {
    const qtyVal = Number(curr.quantity) || 0;
    const rateVal = Number(curr.rate) || 0;
    const rowBasic = qtyVal * rateVal;
    if (isHaryana) {
      const cgstRate = curr.cgst !== undefined ? Number(curr.cgst) : 9;
      const sgstRate = curr.sgst !== undefined ? Number(curr.sgst) : 9;
      return acc + (rowBasic * (cgstRate + sgstRate) / 100);
    } else {
      const igstRate = curr.igst !== undefined ? Number(curr.igst) : 18;
      return acc + (rowBasic * igstRate / 100);
    }
  }, 0);

  const totalWithTax = basicSum + taxSum;
  const numericInputClass = "[&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [-moz-appearance:textfield]";

  return (
    <div className="flex-1 flex flex-col gap-2 min-h-0 select-none font-sans text-xs" id="purchase-drafting-grid-container">
      <div className="flex-1 border border-slate-200/80 rounded-sm bg-white overflow-hidden flex flex-col min-h-[160px]" id="purchase-table-scroller">
        <div className="h-6 bg-slate-900 px-3 flex items-center justify-between shrink-0 font-sans border-b border-slate-950">
          <div className="flex items-center gap-2">
            <span className="text-[9px] uppercase tracking-wide font-bold text-slate-400">Purchase Items Grid</span>
          </div>
          <span className="text-[9px] font-mono text-slate-400">{lineItems.length} records</span>
        </div>

        <div className="flex-1 overflow-auto bg-slate-200/10">
          <table className="w-full border-collapse text-left text-slate-700 text-xs">
            <thead className="bg-slate-100 text-[10px] uppercase tracking-wider text-slate-500 font-bold h-6 sticky top-0 border-b border-slate-250 select-none z-10 font-sans">
              <tr>
                <th className="py-0.5 px-2 text-center w-[4%] whitespace-normal break-words">#</th>
                <th className="py-0.5 px-1 text-left w-[36%] whitespace-normal break-words">Item Description *</th>
                <th className="py-0.5 px-1 text-center w-[10%] whitespace-normal break-words">HSN</th>
                <th className="py-0.5 px-1 text-center w-[80px] whitespace-normal break-words">Qty</th>
                <th className="py-0.5 px-1 text-center w-[8%] whitespace-normal break-words">Rate (₹)</th>
                {!isHaryana ? (
                  <th className="py-0.5 px-1 text-center w-[10%] whitespace-normal break-words">IGST</th>
                ) : (
                  <>
                    <th className="py-0.5 px-1 text-center w-[6%] whitespace-normal break-words">CGST</th>
                    <th className="py-0.5 px-1 text-center w-[6%] whitespace-normal break-words">SGST</th>
                  </>
                )}
                <th className="py-0.5 px-1 text-right w-[10%] whitespace-normal break-words">Subtotal</th>
                <th className="py-0.5 px-1 text-right w-[12%] whitespace-normal break-words">Adj Total</th>
                <th className="py-0.5 px-1 text-right w-[6%] pr-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 font-mono text-xs bg-white">
              {lineItems.map((it, idx) => {
                const igstRate = it.igst !== undefined ? Number(it.igst) : 18;
                const cgstRate = it.cgst !== undefined ? Number(it.cgst) : 9;
                const sgstRate = it.sgst !== undefined ? Number(it.sgst) : 9;

                const qtyVal = Number(it.quantity) || 0;
                const rateVal = Number(it.rate) || 0;
                const rowBasic = qtyVal * rateVal;
                
                const rowTax = isHaryana 
                  ? (rowBasic * (cgstRate + sgstRate) / 100) 
                  : (rowBasic * igstRate / 100);
                const rowSubtotal = rowBasic + rowTax;

                const propPercent = basicSum > 0 ? rowBasic / basicSum : 0;
                const proportionalAdjustment = (Number(freight) - Number(discount)) * propPercent;
                const rowAdjustedTotal = rowSubtotal + proportionalAdjustment;

                return (
                  <tr key={it.rowId || idx} className="h-7 hover:bg-slate-50/40 border-b border-slate-200">
                    <td className="py-0.5 px-2 text-center font-bold text-slate-400 font-sans">{idx + 1}</td>

                    <td className="py-0.5 px-1">
                      <textarea
                        rows={1}
                        value={it.itemName || ""}
                        onChange={(e) => handleRowChange(it.rowId, "itemName", e.target.value)}
                        disabled={isLocked}
                        className="w-full bg-transparent border border-transparent hover:border-slate-300 focus:border-indigo-500 rounded-sm text-xs py-0.5 px-1 font-sans font-semibold text-slate-800 resize-none whitespace-normal break-words leading-tight outline-none"
                        style={{ height: "auto", minHeight: "22px" }}
                      />
                    </td>

                    <td className="py-0.5 px-1 text-center">
                      <textarea
                        rows={1}
                        value={it.hsnCode || ""}
                        onChange={(e) => handleRowChange(it.rowId, "hsnCode", e.target.value)}
                        disabled={isLocked}
                        className="w-full text-center bg-transparent border border-transparent hover:border-slate-300 focus:border-indigo-500 rounded-sm text-xs py-0.5 px-1 font-mono resize-none whitespace-normal break-words leading-tight outline-none"
                        style={{ height: "auto", minHeight: "22px" }}
                      />
                    </td>

                    <td className="py-0.5 px-1 text-center">
                      <div className="w-[80px] min-w-[80px] max-w-[80px] mx-auto p-0 flex flex-wrap items-center border border-slate-200 rounded-sm bg-white overflow-hidden focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-shadow h-auto min-h-5">
                        <textarea
                          rows={1}
                          value={it.quantity}
                          onChange={(e) => {
                            const val = e.target.value.replace(/[^0-9.]/g, '');
                            handleRowChange(it.rowId, "quantity", val);
                            e.target.style.height = "auto";
                            e.target.style.height = `${e.target.scrollHeight}px`;
                          }}
                          ref={(el) => {
                            if (el) {
                              el.style.height = "auto";
                              el.style.height = `${el.scrollHeight}px`;
                            }
                          }}
                          disabled={isLocked}
                          className="flex-1 bg-transparent p-0 text-right font-mono text-xs font-bold outline-none resize-none whitespace-normal break-all leading-tight min-w-0"
                          style={{ minHeight: "18px" }}
                        />
                        <select
                          value={it.uom || "m"}
                          onChange={(e) => handleRowChange(it.rowId, "uom", e.target.value)}
                          disabled={isLocked}
                          className="h-full text-[10px] p-0 font-sans font-medium focus:bg-slate-50/80 hover:bg-slate-50 border-l border-slate-200 outline-none bg-transparent text-slate-600 disabled:opacity-60 disabled:cursor-not-allowed appearance-none text-center [-moz-appearance:none] [-webkit-appearance:none] shrink-0"
                        >
                          <option value="m">m</option>
                          <option value="kg">kg</option>
                          <option value="pcs">pcs</option>
                          <option value="yd">yd</option>
                        </select>
                      </div>
                    </td>

                    <td className="py-0.5 px-1 text-center">
                      <textarea
                        rows={1}
                        value={it.rate}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^0-9.]/g, '');
                          handleRowChange(it.rowId, "rate", val);
                        }}
                        disabled={isLocked}
                        className="w-full text-center bg-transparent border border-transparent hover:border-slate-300 focus:border-indigo-500 rounded-sm text-xs py-0.5 px-1 font-mono resize-none whitespace-normal break-all leading-tight outline-none"
                        style={{ height: "auto", minHeight: "22px" }}
                      />
                    </td>

                    {!isHaryana ? (
                      <td className="p-0 h-7 text-center">
                        <EditableTaxCell
                          value={igstRate}
                          rowBasic={rowBasic}
                          onChange={(newVal) => handleRowChange(it.rowId, "igst", newVal)}
                          disabled={isLocked}
                        />
                      </td>
                    ) : (
                      <>
                        <td className="p-0 h-7 text-center">
                          <EditableTaxCell
                            value={cgstRate}
                            rowBasic={rowBasic}
                            onChange={(newVal) => handleRowChange(it.rowId, "cgst", newVal)}
                            disabled={isLocked}
                          />
                        </td>
                        <td className="p-0 h-7 text-center">
                          <EditableTaxCell
                            value={sgstRate}
                            rowBasic={rowBasic}
                            onChange={(newVal) => handleRowChange(it.rowId, "sgst", newVal)}
                            disabled={isLocked}
                          />
                        </td>
                      </>
                    )}

                    <td className="py-0.5 px-1 text-right text-slate-800 pr-1 select-none font-bold whitespace-normal break-all">₹{rowSubtotal.toFixed(1)}</td>
                    <td className="py-0.5 px-1 text-right text-indigo-700 pr-1 select-none font-bold bg-indigo-50/10 whitespace-normal break-all">₹{rowAdjustedTotal.toFixed(1)}</td>

                    <td className="py-0.5 px-1 text-right pr-3">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleDeleteRow(it.rowId)}
                          disabled={isLocked}
                          className="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-red-600 disabled:opacity-30 border-none bg-transparent cursor-pointer"
                          title="Delete line"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {lineItems.length === 0 && (
                <tr>
                  <td colSpan={!isHaryana ? 9 : 10} className="py-7 text-center italic text-slate-400 font-sans">
                    No items defined. Click bottom button to insert.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="h-8 shrink-0 bg-slate-50 border-t border-slate-200 px-3 flex items-center justify-between" id="purchase-actions-bar">
          <button
            type="button"
            onClick={handleAddLineRow}
            disabled={isLocked}
            className="h-5 bg-white border border-slate-300 hover:bg-slate-50 hover:border-slate-400 disabled:opacity-40 text-indigo-700 rounded-sm px-2 text-[10px] uppercase font-bold tracking-wider cursor-pointer flex items-center justify-center gap-1 shrink-0"
          >
            <Plus size={10} className="stroke-[2.5]" />
            <span>Add Row Entry</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 bg-slate-50 border border-slate-200 rounded-sm p-2 shrink-0 font-sans" id="purchase-financial-summary">
        <div className="flex flex-col gap-1">
          <label className="text-[9px] uppercase tracking-wide text-slate-500 font-bold">Freight (₹)</label>
          <input
            type="number"
            value={freight}
            onChange={(e) => setFreight(e.target.value)}
            disabled={isLocked}
            className={`h-6 bg-white border border-slate-300 rounded-[1px] px-1.5 text-xs text-left font-mono font-bold hover:border-slate-400 focus:border-indigo-500 outline-none ${numericInputClass}`}
            placeholder="Freight amount"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[9px] uppercase tracking-wide text-slate-500 font-bold">Discount (₹)</label>
          <input
            type="number"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            disabled={isLocked}
            className={`h-6 bg-white border border-slate-300 rounded-[1px] px-1.5 text-xs text-left font-mono font-bold hover:border-slate-400 focus:border-indigo-500 outline-none ${numericInputClass}`}
            placeholder="Discount amount"
          />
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
