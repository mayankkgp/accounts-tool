import { useEffect } from "react";
import { entities, addresses, connections } from "../data/seedData";
import purchases from "../data/purchases.json";
import salesRequests from "../data/sales_requests.json";
import inventory from "../data/inventory.json";
import mockInventory from "../data/mockInventory.json";

/**
 * Initializes localStorage with seed B2B data if not already initialized.
 * Uses strict namespacing to prevent state collision.
 */
export function useInitializeData() {
  useEffect(() => {
    const checkKey = "fabrito_entities";
    if (!localStorage.getItem(checkKey)) {
      console.log("Seeding local storage with initial Fabrito dataset...");
      localStorage.setItem("fabrito_entities", JSON.stringify(entities));
      localStorage.setItem("fabrito_addresses", JSON.stringify(addresses));
      localStorage.setItem("fabrito_connections", JSON.stringify(connections));
    } else {
      try {
        const stored = localStorage.getItem("fabrito_entities");
        if (stored) {
          const parsed = JSON.parse(stored);
          const seenIds = new Set();
          let hasDuplicates = false;
          const sanitized = parsed.map((ent, index) => {
            if (!ent.id || seenIds.has(ent.id)) {
              hasDuplicates = true;
              const newId = `ENT-${1000 + index + 1}`;
              seenIds.add(newId);
              return { ...ent, id: newId };
            }
            seenIds.add(ent.id);
            return ent;
          });
          if (hasDuplicates) {
            localStorage.setItem("fabrito_entities", JSON.stringify(sanitized));
          }
        }
      } catch (e) {
        console.error("Error sanitizing entities:", e);
      }
    }

    const purchaseKey = "fabrito_purchases";
    if (!localStorage.getItem(purchaseKey)) {
      console.log("Seeding local storage with initial Fabrito purchases...");
      localStorage.setItem("fabrito_purchases", JSON.stringify(purchases));
    } else {
      try {
        const stored = localStorage.getItem(purchaseKey);
        if (stored) {
          const parsed = JSON.parse(stored);
          const labels = ["Finished", "Greige", "RFD", "Jobwork", "Yarn"];
          let updated = false;
          const sanitized = parsed.map((item, index) => {
            if (!item.label) {
              updated = true;
              return { ...item, label: labels[index % labels.length] };
            }
            return item;
          });
          if (updated) {
            localStorage.setItem(purchaseKey, JSON.stringify(sanitized));
          }
        }
      } catch (e) {
        console.error("Error sanitizing purchases:", e);
      }
    }

    const salesKey = "fabrito_sales_requests";
    if (!localStorage.getItem(salesKey)) {
      console.log("Seeding local storage with initial Fabrito sales requests...");
      localStorage.setItem("fabrito_sales_requests", JSON.stringify(salesRequests));
    } else {
      try {
        const stored = localStorage.getItem(salesKey);
        if (stored) {
          const parsed = JSON.parse(stored);
          const seenIds = new Set();
          let hasDuplicates = false;
          const sanitized = parsed.map((req, index) => {
            if (!req.id || seenIds.has(req.id)) {
              hasDuplicates = true;
              const numericIds = Array.from(seenIds).map(id => {
                const match = id.match(/\d+/);
                return match ? parseInt(match[0], 10) : 1000;
              });
              const maxId = numericIds.length > 0 ? Math.max(...numericIds) : 1000;
              const newId = `REQ-${maxId + 1}`;
              seenIds.add(newId);
              return { ...req, id: newId };
            }
            seenIds.add(req.id);
            return req;
          });
          if (hasDuplicates) {
            localStorage.setItem(salesKey, JSON.stringify(sanitized));
          }
        }
      } catch (e) {
        console.error("Error sanitizing sales requests:", e);
      }
    }

    const inventoryKey = "fabrito_inventory";
    const existingInventory = localStorage.getItem(inventoryKey);
    let shouldSeed = !existingInventory;
    if (existingInventory) {
      try {
        const parsed = JSON.parse(existingInventory);
        const isOldArray = Array.isArray(parsed);
        const isEmptyNewSchema = parsed && !isOldArray && (!parsed.pendingInventory || !parsed.reviewedInventory || (parsed.pendingInventory.length === 0 && parsed.reviewedInventory.length === 0));
        
        let needsRevisedQtyUpdate = false;
        let needsInwardInvoiceUpdate = false;
        let needsUomUpdate = false;
        if (parsed && parsed.reviewedInventory) {
          const invR001 = parsed.reviewedInventory.find(item => item.id === "INV-R-001");
          if (invR001 && invR001.history) {
            const bucketDistEvent = invR001.history.find(evt => evt.eventType === "Bucket Distribution");
            if (bucketDistEvent && bucketDistEvent.revisedQuantity === undefined) {
              needsRevisedQtyUpdate = true;
            }
            const inwardEvent = invR001.history.find(evt => evt.eventType === "Inward");
            if (inwardEvent && inwardEvent.purchaseInvoice === undefined) {
              needsInwardInvoiceUpdate = true;
            }
          }
        }
        if (parsed && parsed.pendingInventory) {
          const invP001 = parsed.pendingInventory.find(item => item.id === "INV-P-001");
          if (invP001 && !invP001.uom) {
            needsUomUpdate = true;
          }
        }
        
        if (isOldArray || isEmptyNewSchema || needsRevisedQtyUpdate || needsInwardInvoiceUpdate || needsUomUpdate) {
          shouldSeed = true;
        }
      } catch (e) {
        shouldSeed = true;
      }
    }
    if (shouldSeed) {
      console.log("Seeding/Migrating local storage with initial Phase 2 Fabrito inventory...");
      localStorage.setItem("fabrito_inventory", JSON.stringify(mockInventory));
    }
  }, []);
}
