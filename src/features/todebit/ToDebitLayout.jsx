import React, { useState, useEffect } from "react";
import ToDebitListToolbar from "./ToDebitListToolbar";
import ToDebitDataGrid, { calculateAge } from "./ToDebitDataGrid";
import ToDebitDetailPane from "./ToDebitDetailPane";
import { fetchInventory } from "../../services/inventoryService";

/**
 * ToDebitLayout Component
 * Primary master workspace of the ToDebit module.
 * Manages states for tab selections, queries, filtering, and detail panes.
 * Clones the split-pane transition and structural hierarchy of PurchasesLayout.
 */
export default function ToDebitLayout() {
  const [activeToDebitId, setActiveToDebitId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [allToDebit, setAllToDebit] = useState({ pendingInventory: [], reviewedInventory: [] });
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [filters, setFilters] = useState({
    type: [],
    supplier: [],
    location: [],
    age: { min: "", max: "" }
  });

  // Sort Config state tracking
  const [sortConfig, setSortConfig] = useState({
    column: "age", // Default sort
    direction: "desc", // Newest first
  });

  // Pessimistic list loading cycle
  useEffect(() => {
    let isCurrentFetch = true;

    async function loadToDebit() {
      setIsLoading(true);
      try {
        const results = await fetchInventory();
        if (isCurrentFetch) {
          setAllToDebit(results);
        }
      } catch (err) {
        console.error("Critical: Failed to query commercial toDebit list", err);
      } finally {
        if (isCurrentFetch) {
          setIsLoading(false);
        }
      }
    }

    loadToDebit();

    return () => {
      isCurrentFetch = false;
    };
  }, [refreshTrigger]);

  // Client-side filtration matching the search queries
  // Always use pending inventory data to populate To Debit
  const activeItems = allToDebit.pendingInventory || [];

  const filteredToDebit = activeItems.filter((item) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase().trim();
      const matchSku = (item.sku || "").toLowerCase().includes(q);
      const matchItem = (item.item || "").toLowerCase().includes(q);
      const matchSupplier = (item.supplier || "").toLowerCase().includes(q);
      const matchInvoice = (item.invoice || "").toLowerCase().includes(q);
      if (!(matchSku || matchItem || matchSupplier || matchInvoice)) {
        return false;
      }
    }

    if (filters.type && filters.type.length > 0) {
      if (!filters.type.includes(item.type)) return false;
    }

    if (filters.supplier && filters.supplier.length > 0) {
      if (!filters.supplier.includes(item.supplier)) return false;
    }

    if (filters.location && filters.location.length > 0) {
      if (!filters.location.includes(item.location)) return false;
    }

    if (filters.age) {
      const ageVal = calculateAge(item.inwardDate);
      if (filters.age.min !== "" && filters.age.min !== undefined && filters.age.min !== null) {
        if (ageVal < Number(filters.age.min)) return false;
      }
      if (filters.age.max !== "" && filters.age.max !== undefined && filters.age.max !== null) {
        if (ageVal > Number(filters.age.max)) return false;
      }
    }

    return true;
  });

  // Multi-Column Sort Logic
  const sortedToDebit = [...filteredToDebit].sort((a, b) => {
    if (sortConfig.column === "default" || !sortConfig.column) {
      return 0; // Natural unsorted fallback
    }

    let valA, valB;

    if (sortConfig.column === "age") {
      valA = calculateAge(a.inwardDate);
      valB = calculateAge(b.inwardDate);
    } else if (sortConfig.column === "qty") {
      valA = Number(a.qty) || 0;
      valB = Number(b.qty) || 0;
    } else if (sortConfig.column === "rate") {
      valA = Number(a.rate) || 0;
      valB = Number(b.rate) || 0;
    } else if (sortConfig.column === "value") {
      valA = (Number(a.qty) || 0) * (Number(a.rate) || 0);
      valB = (Number(b.qty) || 0) * (Number(b.rate) || 0);
    } else {
      valA = a[sortConfig.column] || "";
      valB = b[sortConfig.column] || "";
    }

    if (typeof valA === "string" && typeof valB === "string") {
      return sortConfig.direction === "asc"
        ? valA.localeCompare(valB)
        : valB.localeCompare(valA);
    } else {
      return sortConfig.direction === "asc"
        ? (valA > valB ? 1 : -1)
        : (valA < valB ? 1 : -1);
    }
  });

  const isPaneSelected = !!activeToDebitId;

  const handleUpdateSuccess = (updatedItem) => {
    setRefreshTrigger((prev) => prev + 1);
    if (updatedItem && updatedItem.id) {
      setActiveToDebitId(updatedItem.id);
    } else {
      setActiveToDebitId(null);
    }
  };

  return (
    <div
      className={`flex-1 h-full grid ${
        isPaneSelected ? "grid-cols-[380px_1fr] gap-0" : "grid-cols-[1fr_0px]"
      } transition-all duration-300 ease-in-out overflow-hidden`}
      id="toDebit-layout-grid"
    >
      {/* Left List Pane */}
      <div
        className="bg-slate-50 border-r border-slate-200 flex flex-col p-2 justify-between animate-none z-10 min-h-0"
        id="toDebit-sidebar-pane"
      >
        <div className="flex-1 flex flex-col min-h-0 h-full" id="toDebit-list-container">
          <ToDebitListToolbar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            isCompressed={isPaneSelected}
            filters={filters}
            setFilters={setFilters}
            toDebit={activeItems}
          />

          <ToDebitDataGrid
            toDebit={sortedToDebit}
            isLoading={isLoading}
            activeToDebitId={activeToDebitId}
            setActiveToDebitId={setActiveToDebitId}
            activeTab="Pending"
            sortConfig={sortConfig}
            setSortConfig={setSortConfig}
          />
        </div>
      </div>

      {/* Right Detail Pane Wrapper (Phase 3 Prep) */}
      <div
        className={`bg-white overflow-hidden min-h-0 h-full relative transition-all duration-300 ease-in-out ${
          isPaneSelected ? "opacity-100 border-l border-slate-200" : "opacity-0 pointer-events-none"
        }`}
        id="toDebit-details-pane"
      >
        {isPaneSelected && (
          <ToDebitDetailPane
            activeToDebitId={activeToDebitId}
            toDebit={activeItems}
            onClose={() => setActiveToDebitId(null)}
            onUpdateSuccess={handleUpdateSuccess}
          />
        )}
      </div>
    </div>
  );
}
