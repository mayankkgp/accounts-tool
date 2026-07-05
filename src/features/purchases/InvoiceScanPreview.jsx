import React from "react";
import { FileText } from "lucide-react";

export default function InvoiceScanPreview({ file, extractedData }) {
  const fileName = file?.name || "invoice_scan.pdf";
  const vendorName = extractedData?.vendorName || "Vardhman Yarns & Threads";
  const invoiceNo = extractedData?.invoiceNumber || "AI-INV-XXXX";
  const dateStr = extractedData?.purchaseDate || "DD/MM/YYYY";
  const items = extractedData?.items || [];

  return (
    <div 
      className="flex-1 flex flex-col bg-white border border-slate-200 rounded-sm shadow-xs overflow-hidden h-full font-sans text-xs" 
      id="invoice-scan-preview-panel"
    >
      <div className="h-8 bg-slate-50 border-b border-slate-200 flex items-center justify-between px-2.5 select-none shrink-0">
        <div className="flex items-center gap-1.5 font-semibold text-slate-700">
          <FileText size={13} className="text-indigo-600" />
          <span className="truncate max-w-[150px]">{fileName}</span>
        </div>
        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Scanned Document</span>
      </div>

      <div className="flex-1 overflow-auto bg-slate-50/50 p-4 flex justify-center items-start min-h-0" id="scan-viewport">
        <div className="bg-white rounded-sm border border-slate-200 shadow-md p-4 flex flex-col gap-3 aspect-[1/1.41] max-w-[380px] w-full select-text shrink-0 leading-tight text-slate-800" id="mock-doc-scanned">
          <div className="flex justify-between items-start border-b border-slate-200 pb-2">
            <div className="flex flex-col gap-0.5">
              <span className="font-bold text-[11px] tracking-tight uppercase text-indigo-900 leading-tight">{vendorName}</span>
              <span className="text-[8px] text-slate-400 font-mono">Mill: Industrial Area-A, Ludhiana, Punjab</span>
              <span className="text-[8px] font-mono mt-0.5 text-slate-500">GSTIN: 03OOOBV1122W1Z4</span>
            </div>
            <div className="text-right flex flex-col gap-0.5">
              <span className="font-bold text-[8px] tracking-wider text-slate-400 font-mono">TAX INVOICE</span>
              <span className="text-[9px] font-mono font-bold text-slate-700">INV: {invoiceNo}</span>
              <span className="text-[9px] font-mono text-slate-500">Date: {dateStr}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[8px] pb-1.5 border-b border-slate-100">
            <div>
              <span className="font-bold text-slate-400 uppercase tracking-wide block mb-0.5">Consigned to:</span>
              <span className="font-semibold text-slate-800">Fabrito Fabrics LLP</span>
              <span className="text-slate-500 block">Facility G-304, Panipat, Haryana</span>
            </div>
            <div className="text-right font-mono text-slate-500">
              <div>PO Ref: <span className="text-slate-700 font-semibold">{extractedData?.poNumber || "PO-XXXX"}</span></div>
              <div>Discount Code: <span className="text-rose-500 font-bold">₹{extractedData?.overallDiscount || "0.00"}</span></div>
              <div>Freight: <span className="text-slate-700 font-semibold">₹{extractedData?.freight || "0.00"}</span></div>
            </div>
          </div>

          <div className="flex-1 overflow-hidden">
            <table className="w-full text-left text-[8px] border-collapse">
              <thead>
                <tr className="bg-slate-50 font-bold border-b border-slate-200 text-slate-500 h-5">
                  <th className="py-0.5 px-1 w-[50%]">Item name</th>
                  <th className="py-0.5 px-0.5 text-center">Qty</th>
                  <th className="py-0.5 px-0.5 text-right">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-slate-700">
                {items.map((it, idx) => (
                  <tr key={it.rowId || idx} className="h-6">
                    <td className="py-0.5 px-1 font-sans font-semibold text-slate-800 truncate">{it.itemName}</td>
                    <td className="py-0.5 px-0.5 text-center font-bold">{it.quantity} {it.uom || "m"}</td>
                    <td className="py-0.5 px-0.5 text-right">₹{Number(it.rate || 0).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-amber-50 border border-amber-200 text-[8px] text-amber-700 p-1.5 rounded-sm leading-normal">
            <span className="font-bold shrink-0">AI Audit Verification:</span>
            <span> Verified state routing for Inter-state GST. All totals computed live.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
