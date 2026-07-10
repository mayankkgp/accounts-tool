import React from "react";
import ToDebitPendingAction from "./ToDebitPendingAction";

/**
 * ToDebitActionModule Component (Orchestrator)
 * Renders the correct action module.
 */
export default function ToDebitActionModule({ item, onUpdateSuccess }) {
  return (
    <ToDebitPendingAction
      item={item}
      onUpdateSuccess={onUpdateSuccess}
    />
  );
}
