import React from "react";
import InventoryProfileHeader from "./InventoryProfileHeader";
import InventoryActionModule from "./InventoryActionModule";
import InventoryBlockedSection from "./InventoryBlockedSection";

/**
 * InventoryOverviewTab Component
 * Coordinates Tab A structure (Profile Info display + Action mapping + Blocked Inventory).
 */
export default function InventoryOverviewTab({ item, onUpdateSuccess }) {
  return (
    <div className="flex flex-col gap-3 h-full overflow-visible" id="inventory-overview-tab-container">
      {/* Read-Only Profile Header */}
      <InventoryProfileHeader item={item} />

      {/* Action Module */}
      <InventoryActionModule item={item} onUpdateSuccess={onUpdateSuccess} />

      {/* Blocked Inventory Section */}
      <InventoryBlockedSection item={item} />
    </div>
  );
}
