export const getFinancialYear = (d) => {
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

export const convertDateToDDMMYY = (dateStr) => {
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

export const fileCache = new Map();

export const getConsumedQty = (purchaseId, itemName) => {
  try {
    const sales = JSON.parse(localStorage.getItem("fabrito_sales_requests") || "[]");
    return sales.reduce((tot, s) => tot + (s.mappedSalesItems || []).reduce((acc, si) => 
      acc + (si.linkedCosts || []).reduce((sum, lc) => 
        sum + (lc.isPurchase && (lc.id?.includes(purchaseId) || lc.itemName === itemName) ? (Number(lc.consumed) || 0) : 0), 0), 0), 0);
  } catch {
    return 0;
  }
};
