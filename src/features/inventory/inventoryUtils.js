/**
 * Helper to parse inwardDate (format DD/MM/YYYY)
 */
export function parseDateDDMMYYYY(dateStr) {
  if (!dateStr) return null;
  const parts = dateStr.split(/[-/]/);
  if (parts.length === 3) {
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    let year = parseInt(parts[2], 10);
    if (!isNaN(year) && year < 100) {
      year = 2000 + year;
    }
    return new Date(year, month, day);
  }
  return new Date(dateStr);
}

/**
 * 3-Color Gradient Fabric Image Swatch (Indigo -> Hot Pink -> Amber Gold) with textile weave texture
 */
export const THREE_COLOR_GRADIENT_FABRIC_IMAGE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'><defs><linearGradient id='swatchGrad3' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%234f46e5'/><stop offset='50%' stop-color='%23ec4899'/><stop offset='100%' stop-color='%23f59e0b'/></linearGradient><pattern id='weave' width='10' height='10' patternUnits='userSpaceOnUse'><path d='M0 10 L10 0 M0 0 L10 10' fill='none' stroke='rgba(255,255,255,0.18)' stroke-width='1.2'/></pattern></defs><rect width='400' height='300' fill='url(%23swatchGrad3)'/><rect width='400' height='300' fill='url(%23weave)'/><rect width='398' height='298' x='1' y='1' fill='none' stroke='rgba(255,255,255,0.3)' stroke-width='2'/></svg>";

export const DEFAULT_FABRIC_QUALITY = "30s";

/**
 * Dynamic Age calculation (Current Date June 24, 2026 - Inward Date)
 */
export function calculateAge(inwardDateStr) {
  const inwardDate = parseDateDDMMYYYY(inwardDateStr);
  if (!onwardDateCheck(inwardDate)) return 0;

  let today = new Date();
  const anchorDate = new Date(2026, 5, 24); // June 24, 2026
  if (today < anchorDate) {
    today = anchorDate;
  }

  // Set times to midnight to avoid partial day calculations
  today.setHours(0, 0, 0, 0);
  inwardDate.setHours(0, 0, 0, 0);

  const diffTime = today.getTime() - inwardDate.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  return diffDays >= 0 ? diffDays : 0;
}

function onwardDateCheck(dateObj) {
  return dateObj instanceof Date && !isNaN(dateObj.getTime());
}
