import React, { useState } from "react";
import { Copy, Download, Check } from "lucide-react";

/**
 * InventoryHistoryNode Component
 * Represents a single chronological log event node in the high-density Audit Trail.
 */
export default function InventoryHistoryNode({ event, uom = "m", isLast }) {
  const [copiedKey, setCopiedKey] = useState(null);

  const unit = event.uom || uom || "m";

  // Distinguish Purchase-only, Sales + Purchase, and CSV Import inward sources
  const isCsvImportInward =
    event.eventType === "Inward" && event.inwardSource === "CSV Import";
  const isSalesAndPurchaseInward =
    event.eventType === "Inward" &&
    !isCsvImportInward &&
    (event.inwardSource === "Sales & Purchase" ||
      (event.inwardSource !== "Purchase" &&
        (Boolean(event.salesInvoiceReference) || Number(event.consumedQuantity) > 0)));

  // Determine color scheme based on eventType
  let badgeClasses = "bg-slate-50 text-slate-600 border border-slate-200";
  let dotColor = "bg-slate-400";

  switch (event.eventType) {
    case "Inward":
      badgeClasses = "bg-slate-100 text-slate-700 border border-slate-200";
      dotColor = "bg-slate-500";
      break;
    case "Status Change":
      badgeClasses = "bg-amber-50 text-amber-700 border border-amber-250";
      dotColor = "bg-amber-500";
      break;
    case "Location Update":
      badgeClasses = "bg-emerald-50 text-emerald-700 border border-emerald-250";
      dotColor = "bg-emerald-500";
      break;
    case "Sales Consumption":
      badgeClasses = "bg-rose-50 text-rose-700 border border-rose-250";
      dotColor = "bg-rose-500";
      break;
    case "Bucket Distribution":
      badgeClasses = "bg-indigo-50 text-indigo-700 border border-indigo-250";
      dotColor = "bg-indigo-500";
      break;
    case "Remarks Update":
      badgeClasses = "bg-sky-50 text-sky-700 border border-sky-250";
      dotColor = "bg-sky-500";
      break;
    default:
      break;
  }

  // Determine badge text
  let badgeText = (event.eventType || "").toUpperCase();
  if (event.eventType === "Inward") {
    if (isCsvImportInward) {
      badgeText = "INWARD · CSV IMPORT";
    } else if (isSalesAndPurchaseInward) {
      badgeText = "INWARD · SALES + PURCHASE";
    } else {
      badgeText = "INWARD · PURCHASE";
    }
  } else if (event.eventType === "Status Change") {
    badgeText = `${event.previousStatus || "PENDING"} → ${event.newStatus || "REVIEWED"}`.toUpperCase();
  } else if (event.eventType === "Bucket Distribution") {
    badgeText = "QTY UPDATE";
  }

  // Number formatting utility matching the system standard
  const formatNumber = (num) => {
    if (num === undefined || num === null) return "0";
    return new Intl.NumberFormat("en-IN").format(num);
  };

  const handleCopy = (text, key) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    }
  };

  const handleDownload = (invoiceRef, details) => {
    const blob = new Blob([details], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${invoiceRef}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const renderInvoiceActions = (invoiceRef, copyKey, downloadLabel, downloadDetails) => {
    if (!invoiceRef) return null;
    return (
      <span className="inline-flex items-center gap-0.5 ml-1 select-none">
        <button
          type="button"
          onClick={() => handleCopy(invoiceRef, copyKey)}
          title={`Copy ${downloadLabel}`}
          className="h-3.5 w-3.5 p-0.25 rounded-sm hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors flex items-center justify-center cursor-pointer"
        >
          {copiedKey === copyKey ? (
            <Check size={8} className="text-emerald-500" />
          ) : (
            <Copy size={8} />
          )}
        </button>
        <button
          type="button"
          onClick={() => handleDownload(invoiceRef, downloadDetails)}
          title={`Download ${downloadLabel}`}
          className="h-3.5 w-3.5 p-0.25 rounded-sm hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors flex items-center justify-center cursor-pointer"
        >
          <Download size={8} />
        </button>
      </span>
    );
  };

  // Precompute inward quantities when eventType is Inward
  const purchaseQty = Number(event.totalPurchaseQuantity ?? event.inwardedQuantity ?? 0);
  const consumedQty = Number(event.consumedQuantity) || 0;
  const toDebitQty = Number(event.toDebitQuantity) || 0;
  const wasteageQty = Number(event.wasteageQuantity) || 0;
  const inwardedQty =
    event.inwardedQuantity !== undefined
      ? Number(event.inwardedQuantity)
      : Math.max(0, purchaseQty - consumedQty - toDebitQty - wasteageQty);

  return (
    <div className="flex gap-3 min-w-0" id={`history-node-${event.eventId}`}>
      {/* Timeline left side dot & connector line */}
      <div className="flex flex-col items-center shrink-0 relative w-3 select-none">
        {/* Dot */}
        <div className={`w-2 h-2 rounded-full ${dotColor} z-10 border border-white shadow-sm mt-1.5`} />
        {/* Vertical Connector Line */}
        {!isLast && (
          <div className="w-[1px] bg-slate-200 absolute top-3.5 bottom-0 left-1/2 -translate-x-1/2 z-0" />
        )}
      </div>

      {/* Timeline right side event data */}
      <div className="flex-1 pb-4 text-left min-w-0">
        {/* Metadata Row */}
        <div className="flex items-center gap-1.5 flex-wrap mb-1 text-[9px]">
          <span
            className={`px-1 py-0.25 rounded-sm uppercase tracking-wider font-bold font-sans ${badgeClasses}`}
            id={`node-badge-${event.eventId}`}
          >
            {badgeText}
          </span>
          <span className="text-slate-500 font-mono font-medium">{event.date}</span>
          {!isCsvImportInward && event.user && (
            <>
              <span className="text-slate-400 font-mono">•</span>
              <span
                className="font-semibold font-mono text-slate-600 truncate max-w-[120px]"
                title={event.user}
              >
                {event.user}
              </span>
            </>
          )}
        </div>

        {/* Event Details Content */}
        <div className="text-[10px] text-slate-700 font-sans mt-0.5 pl-0.5" id={`node-content-${event.eventId}`}>
          {event.eventType === "Inward" && isCsvImportInward && (
            <div className="font-mono text-[10px] text-slate-700 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="inline-flex items-center gap-1">
                Purchase Invoice:
                <strong className="text-slate-900 font-bold inline-flex items-center gap-1">
                  {event.purchaseInvoice || "—"}
                  {renderInvoiceActions(
                    event.purchaseInvoice,
                    "csvPurchase",
                    "Purchase Invoice",
                    `PURCHASE INVOICE DETAILS\n========================\nSource: CSV Import\nPurchase Invoice: ${event.purchaseInvoice}\nInwarded Qty: ${inwardedQty} ${unit}\nDate: ${event.date}`
                  )}
                </strong>
              </span>
              <span className="text-slate-300">|</span>
              <span>
                Inwarded:{" "}
                <strong className="text-slate-900 font-bold">
                  {formatNumber(inwardedQty)} {unit}
                </strong>
              </span>
            </div>
          )}

          {event.eventType === "Inward" && !isCsvImportInward && !isSalesAndPurchaseInward && (
            <div className="font-mono text-[10px] text-slate-700 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="inline-flex items-center gap-1">
                Purchase Invoice:
                <strong className="text-slate-900 font-bold inline-flex items-center gap-1">
                  {event.purchaseInvoice || "—"}
                  {renderInvoiceActions(
                    event.purchaseInvoice,
                    "purchase",
                    "Purchase Invoice",
                    `PURCHASE INVOICE DETAILS\n========================\nPurchase Invoice: ${event.purchaseInvoice}\nPurchase Qty: ${purchaseQty} ${unit}\nInwarded Qty: ${inwardedQty} ${unit}\nDate: ${event.date}`
                  )}
                </strong>
              </span>
              <span className="text-slate-300">|</span>
              <span>
                Purchase Qty:{" "}
                <strong className="text-slate-900 font-bold">
                  {formatNumber(purchaseQty)} {unit}
                </strong>
              </span>
              {toDebitQty > 0 && (
                <>
                  <span className="text-slate-300">|</span>
                  <span>
                    To Debit:{" "}
                    <strong className="text-slate-900 font-bold">
                      {formatNumber(toDebitQty)} {unit}
                    </strong>
                  </span>
                </>
              )}
              {wasteageQty > 0 && (
                <>
                  <span className="text-slate-300">|</span>
                  <span>
                    Wastage:{" "}
                    <strong className="text-slate-900 font-bold">
                      {formatNumber(wasteageQty)} {unit}
                    </strong>
                  </span>
                </>
              )}
              <span className="text-slate-300">|</span>
              <span>
                Inwarded:{" "}
                <strong className="text-slate-900 font-bold">
                  {formatNumber(inwardedQty)} {unit}
                </strong>
              </span>
            </div>
          )}

          {event.eventType === "Inward" && isSalesAndPurchaseInward && (
            <div className="font-mono text-[10px] text-slate-700 flex flex-col gap-0.5">
              {/* Line 1: Document & party references */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="inline-flex items-center gap-1">
                  Purchase Invoice:
                  <strong className="text-slate-900 font-bold inline-flex items-center gap-1">
                    {event.purchaseInvoice || "—"}
                    {renderInvoiceActions(
                      event.purchaseInvoice,
                      "purchase",
                      "Purchase Invoice",
                      `PURCHASE INVOICE DETAILS\n========================\nPurchase Invoice: ${event.purchaseInvoice}\nPurchase Qty: ${purchaseQty} ${unit}\nConsumed in Sales: ${consumedQty} ${unit}\nInwarded Qty: ${inwardedQty} ${unit}\nDate: ${event.date}`
                    )}
                  </strong>
                </span>
                <span className="text-slate-300">|</span>
                <span className="inline-flex items-center gap-1">
                  Sales Invoice:
                  <strong className="text-slate-900 font-bold inline-flex items-center gap-1">
                    {event.salesInvoiceReference || "—"}
                    {renderInvoiceActions(
                      event.salesInvoiceReference,
                      "sales",
                      "Sales Invoice",
                      `SALES INVOICE DETAILS\n=====================\nSales Invoice: ${event.salesInvoiceReference}${event.salesRequestId ? `\nRequest ID: ${event.salesRequestId}` : ""}\nCustomer: ${event.customerName || "—"}\nConsumed Qty: ${consumedQty} ${unit}\nDate: ${event.date}`
                    )}
                  </strong>
                </span>
                {event.salesRequestId && (
                  <>
                    <span className="text-slate-300">|</span>
                    <span>
                      Req:{" "}
                      <strong className="text-slate-900 font-bold">
                        {event.salesRequestId}
                      </strong>
                    </span>
                  </>
                )}
                {event.customerName && (
                  <>
                    <span className="text-slate-300">|</span>
                    <span>
                      Customer:{" "}
                      <strong className="text-slate-900 font-bold">
                        {event.customerName}
                      </strong>
                    </span>
                  </>
                )}
              </div>

              {/* Line 2: Quantity breakdown */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span>
                  Purchase Qty:{" "}
                  <strong className="text-slate-900 font-bold">
                    {formatNumber(purchaseQty)} {unit}
                  </strong>
                </span>
                <span className="text-slate-300">|</span>
                <span>
                  Consumed:{" "}
                  <strong className="text-slate-900 font-bold">
                    {formatNumber(consumedQty)} {unit}
                  </strong>
                </span>
                {toDebitQty > 0 && (
                  <>
                    <span className="text-slate-300">|</span>
                    <span>
                      To Debit:{" "}
                      <strong className="text-slate-900 font-bold">
                        {formatNumber(toDebitQty)} {unit}
                      </strong>
                    </span>
                  </>
                )}
                {wasteageQty > 0 && (
                  <>
                    <span className="text-slate-300">|</span>
                    <span>
                      Wastage:{" "}
                      <strong className="text-slate-900 font-bold">
                        {formatNumber(wasteageQty)} {unit}
                      </strong>
                    </span>
                  </>
                )}
                <span className="text-slate-300">|</span>
                <span>
                  Inwarded:{" "}
                  <strong className="text-slate-900 font-bold">
                    {formatNumber(inwardedQty)} {unit}
                  </strong>
                </span>
              </div>
            </div>
          )}

          {event.eventType === "Status Change" && (() => {
            const quality = event.fabricQuality || event.fabricName;
            if (!event.assignedLocation && !quality && !event.remarks) return null;
            return (
              <div className="font-mono text-[10px] text-slate-700 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                {event.assignedLocation && (
                  <span>
                    Location:{" "}
                    <strong className="text-slate-900 font-bold">
                      {event.assignedLocation}
                    </strong>
                  </span>
                )}
                {quality && (
                  <>
                    {event.assignedLocation && <span className="text-slate-300">|</span>}
                    <span>
                      Fabric Quality:{" "}
                      <strong className="text-slate-900 font-bold">
                        {quality}
                      </strong>
                    </span>
                  </>
                )}
                {event.remarks && (
                  <>
                    {(event.assignedLocation || quality) && <span className="text-slate-300">|</span>}
                    <span>
                      Remarks:{" "}
                      <strong className="text-slate-900 font-bold">
                        {event.remarks}
                      </strong>
                    </span>
                  </>
                )}
              </div>
            );
          })()}

          {event.eventType === "Remarks Update" && (
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-700 font-medium">
              <span className="text-slate-500">{event.previousRemarks || "None"}</span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="text-slate-800 font-bold">{event.newRemarks || "None"}</span>
            </div>
          )}

          {event.eventType === "Location Update" && (
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-700 font-medium">
              <span className="text-slate-500">{event.previousLocation || "None"}</span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="text-slate-800 font-bold">{event.newLocation}</span>
            </div>
          )}

          {event.eventType === "Sales Consumption" && (
            <div className="font-mono text-[10px] text-slate-700 flex flex-wrap items-center gap-x-2">
              <span>Consumed: <strong className="text-slate-900 font-bold">{formatNumber(event.consumedQuantity)} {unit}</strong></span>
              <span className="text-slate-300">|</span>
              <span>Customer: <strong className="text-slate-900 font-bold">{event.customerName || "—"}</strong></span>
              <span className="text-slate-300">|</span>
              <span className="inline-flex items-center gap-1">
                Invoice:
                <strong className="text-slate-900 font-bold inline-flex items-center gap-1">
                  {event.salesInvoiceReference || "—"}
                  {renderInvoiceActions(
                    event.salesInvoiceReference,
                    "salesConsumption",
                    "Invoice",
                    `INVOICE DETAILS\n===============\nInvoice Reference: ${event.salesInvoiceReference}\nCustomer Name: ${event.customerName}\nConsumed Quantity: ${event.consumedQuantity} ${unit}\nDate: ${event.date}`
                  )}
                </strong>
              </span>
              <span className="text-slate-300">|</span>
              <span>Available Qty: <strong className="text-slate-900 font-bold">{formatNumber(event.availableQty)} {unit}</strong></span>
            </div>
          )}

          {event.eventType === "Bucket Distribution" && (
            <div className="font-mono text-[10px] text-slate-700 flex flex-wrap items-center gap-x-2">
              <span>to debit: <strong className="text-slate-900 font-bold">{formatNumber(event.toDebitQuantity)} {unit}</strong></span>
              <span className="text-slate-300">|</span>
              <span>Wasteage: <strong className="text-slate-900 font-bold">{formatNumber(event.wasteageQuantity)} {unit}</strong></span>
              <span className="text-slate-300">|</span>
              <span>Revised Inv Qty: <strong className="text-slate-900 font-bold">{formatNumber(event.revisedQuantity || 0)} {unit}</strong></span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
