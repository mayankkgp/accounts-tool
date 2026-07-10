import React from "react";
import ToDebitProfileHeader from "./ToDebitProfileHeader";
import ToDebitActionModule from "./ToDebitActionModule";

/**
 * ToDebitOverviewTab Component
 * Coordinates Tab A structure (Profile Info display + Action mapping).
 */
export default function ToDebitOverviewTab({ item, onUpdateSuccess }) {
  return (
    <div className="flex flex-col gap-3 h-full overflow-visible" id="toDebit-overview-tab-container">
      {/* Read-Only Profile Header */}
      <ToDebitProfileHeader item={item} />

      {/* Action Module */}
      <ToDebitActionModule item={item} onUpdateSuccess={onUpdateSuccess} />
    </div>
  );
}
