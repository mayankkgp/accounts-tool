import React, { useState, useEffect, useRef } from "react";
import { Loader2, Edit, Check, X, Image as ImageIcon, Upload, ZoomIn } from "lucide-react";
import {
  updateReviewedItemBuckets,
  updateReviewedItemLocation,
  updateReviewedItemRemarks,
  updateReviewedItemFabricQuality,
  updateReviewedItemFabricImage
} from "../../services/inventoryService";
import LocationDropdown from "./LocationDropdown";
import {
  THREE_COLOR_GRADIENT_FABRIC_IMAGE,
  DEFAULT_FABRIC_QUALITY
} from "./inventoryUtils";

export default function InventoryReviewedAction({ item, onUpdateSuccess }) {
  const [location, setLocation] = useState(item.location || "");
  const [toDebit, setToDebit] = useState(item.buckets?.toDebit || 0);
  const [wasteage, setWasteage] = useState(item.buckets?.wasteage || 0);
  const [isEditingLocation, setIsEditingLocation] = useState(false);
  const [tempLocation, setTempLocation] = useState(item.location || "");

  const [remarks, setRemarks] = useState(item.remarks || "");
  const [isEditingRemarks, setIsEditingRemarks] = useState(false);
  const [tempRemarks, setTempRemarks] = useState(item.remarks || "");

  const [fabricQuality, setFabricQuality] = useState(
    item.fabricQuality || item.fabricName || DEFAULT_FABRIC_QUALITY
  );
  const [isEditingQuality, setIsEditingQuality] = useState(false);
  const [tempQuality, setTempQuality] = useState(
    item.fabricQuality || item.fabricName || DEFAULT_FABRIC_QUALITY
  );

  const [fabricImage, setFabricImage] = useState(
    item.fabricImage !== undefined ? item.fabricImage : THREE_COLOR_GRADIENT_FABRIC_IMAGE
  );
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isConfirmingDeleteInPopover, setIsConfirmingDeleteInPopover] = useState(false);
  const [isThumbnailHovered, setIsThumbnailHovered] = useState(false);
  const [showLargePopover, setShowLargePopover] = useState(false);
  const fileInputRef = useRef(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setLocation(item.location || "");
    setToDebit(item.buckets?.toDebit || 0);
    setWasteage(item.buckets?.wasteage || 0);
    setTempLocation(item.location || "");
    setIsEditingLocation(false);

    setRemarks(item.remarks || "");
    setTempRemarks(item.remarks || "");
    setIsEditingRemarks(false);

    const qualityVal = item.fabricQuality || item.fabricName || DEFAULT_FABRIC_QUALITY;
    setFabricQuality(qualityVal);
    setTempQuality(qualityVal);
    setIsEditingQuality(false);

    setFabricImage(
      item.fabricImage !== undefined ? item.fabricImage : THREE_COLOR_GRADIENT_FABRIC_IMAGE
    );
    setIsConfirmingDelete(false);
    setIsConfirmingDeleteInPopover(false);
    setIsThumbnailHovered(false);
    setShowLargePopover(false);
    setErrorMsg("");
  }, [item]);

  // Close large popover on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && showLargePopover) {
        setShowLargePopover(false);
        setIsConfirmingDeleteInPopover(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showLargePopover]);

  const saveDistribution = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    const td = Number(toDebit) || 0,
      w = Number(wasteage) || 0;
    if (td < 0 || w < 0) return setErrorMsg("Quantities cannot be negative");
    if (td + w > item.qty) {
      return setErrorMsg(
        `Sum (${td + w}${item.uom || "m"}) exceeds available stock (${item.qty}${item.uom || "m"})`
      );
    }
    setIsSubmitting(true);
    try {
      const u = await updateReviewedItemBuckets(item.id, {
        buckets: { debitIssued: 0, toDebit: td, wasteage: w }
      });
      if (onUpdateSuccess) onUpdateSuccess(u);
    } catch (err) {
      setErrorMsg(err.message || "Failed to update distribution");
    }
    setIsSubmitting(false);
  };

  const updateField = async (field, value, updateFn, setLocalVal, setEditState) => {
    setIsSubmitting(true);
    try {
      const valToSend = typeof value === "string" ? value.trim() : value;
      const u = await updateFn(item.id, {
        [field]: valToSend,
        user: "Inventory Staff"
      });
      if (setLocalVal) setLocalVal(u[field] !== undefined ? u[field] : valToSend);
      if (setEditState) setEditState(false);
      if (onUpdateSuccess) onUpdateSuccess(u);
    } catch (err) {
      setErrorMsg(err.message || `Failed to update ${field}`);
    }
    setIsSubmitting(false);
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("Please select a valid image file");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result;
      if (base64) {
        updateField(
          "fabricImage",
          base64,
          updateReviewedItemFabricImage,
          setFabricImage,
          null
        );
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleConfirmDeleteImage = async () => {
    setIsConfirmingDelete(false);
    setShowLargePopover(false);
    await updateField(
      "fabricImage",
      null,
      updateReviewedItemFabricImage,
      setFabricImage,
      null
    );
  };

  return (
    <div
      className="flex flex-col gap-2.5 bg-slate-50 border border-slate-200 p-2.5 rounded-sm text-left"
      id="reviewed-action-container"
    >
      {/* Location Section */}
      <div className="flex flex-col py-0.5">
        <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold font-sans">
          Location
        </span>
        <div className="flex items-center gap-2 mt-0.5 w-full">
          {isEditingLocation ? (
            <div className="flex items-center gap-1.5 w-full">
              <div className="flex-1 min-w-0">
                <LocationDropdown
                  value={tempLocation}
                  onChange={setTempLocation}
                  disabled={isSubmitting}
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  updateField(
                    "location",
                    tempLocation,
                    updateReviewedItemLocation,
                    setLocation,
                    setIsEditingLocation
                  )
                }
                disabled={isSubmitting}
                className="h-5 w-5 rounded-sm flex items-center justify-center bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200 cursor-pointer shrink-0"
                id="save-reviewed-location-btn"
                title="Save Location"
              >
                <Check size={11} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setTempLocation(location);
                  setIsEditingLocation(false);
                }}
                disabled={isSubmitting}
                className="h-5 w-5 rounded-sm flex items-center justify-center bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 cursor-pointer shrink-0"
                id="cancel-reviewed-location-btn"
                title="Cancel"
              >
                <X size={11} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-800 font-semibold font-mono">
                {location || "Not Assigned"}
              </span>
              <button
                type="button"
                onClick={() => {
                  setTempLocation(location);
                  setIsEditingLocation(true);
                }}
                disabled={isSubmitting}
                className="h-4 w-4 flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                id="edit-reviewed-location-btn"
                title="Edit Location"
              >
                <Edit size={10} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Remarks Section */}
      <div className="flex flex-col py-0.5 border-t border-slate-200/40 pt-1.5">
        <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold font-sans">
          Remarks
        </span>
        <div className="flex items-center gap-2 mt-0.5 w-full">
          {isEditingRemarks ? (
            <div className="flex items-center gap-1.5 w-full">
              <textarea
                value={tempRemarks}
                onChange={(e) => setTempRemarks(e.target.value)}
                onInput={(e) => {
                  e.target.style.height = "24px";
                  e.target.style.height = e.target.scrollHeight + "px";
                }}
                disabled={isSubmitting}
                className="min-h-[24px] h-6 w-full flex-1 border border-slate-300 rounded-sm px-2 py-1 text-xs focus:outline-none focus:border-indigo-500 font-medium font-mono disabled:opacity-60 resize-none overflow-hidden leading-tight bg-white"
                id="edit-reviewed-remarks-input"
              />
              <button
                type="button"
                onClick={() =>
                  updateField(
                    "remarks",
                    tempRemarks,
                    updateReviewedItemRemarks,
                    setRemarks,
                    setIsEditingRemarks
                  )
                }
                disabled={isSubmitting}
                className="h-5 w-5 rounded-sm flex items-center justify-center bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200 cursor-pointer shrink-0"
                id="save-reviewed-remarks-btn"
                title="Save Remarks"
              >
                <Check size={11} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setTempRemarks(remarks);
                  setIsEditingRemarks(false);
                }}
                disabled={isSubmitting}
                className="h-5 w-5 rounded-sm flex items-center justify-center bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 cursor-pointer shrink-0"
                id="cancel-reviewed-remarks-btn"
                title="Cancel"
              >
                <X size={11} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-800 font-semibold font-mono">
                {remarks || "No remarks provided"}
              </span>
              <button
                type="button"
                onClick={() => {
                  setTempRemarks(remarks);
                  setIsEditingRemarks(true);
                }}
                disabled={isSubmitting}
                className="h-4 w-4 flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                id="edit-reviewed-remarks-btn"
                title="Edit Remarks"
              >
                <Edit size={10} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Fabric Quality & Fabric Image Section */}
      <div
        className="flex flex-row items-center gap-3 border-t border-slate-200/40 pt-1.5 w-full"
        id="reviewed-fabric-section"
      >
        {/* Fabric Quality Field */}
        <div className="flex flex-col justify-center py-0.5 flex-1 min-w-0" id="reviewed-fabric-quality-container">
          <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold font-sans">
            Fabric Quality
          </span>
          <div className="flex items-center gap-2 mt-0.5 h-6 w-full">
            {isEditingQuality ? (
              <div className="flex items-center gap-1.5 w-full">
                <input
                  type="text"
                  value={tempQuality}
                  onChange={(e) => setTempQuality(e.target.value)}
                  disabled={isSubmitting}
                  className="h-6 w-full flex-1 border border-slate-300 rounded-sm px-2 text-xs focus:outline-none focus:border-indigo-500 font-medium font-mono bg-white"
                  placeholder="e.g., 30s"
                  id="edit-reviewed-fabric-quality-input"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateField(
                      "fabricQuality",
                      tempQuality,
                      updateReviewedItemFabricQuality,
                      setFabricQuality,
                      setIsEditingQuality
                    )
                  }
                  disabled={isSubmitting}
                  className="h-5 w-5 rounded-sm flex items-center justify-center bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200 cursor-pointer shrink-0"
                  id="save-reviewed-fabric-quality-btn"
                  title="Save Quality"
                >
                  <Check size={11} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTempQuality(fabricQuality);
                    setIsEditingQuality(false);
                  }}
                  disabled={isSubmitting}
                  className="h-5 w-5 rounded-sm flex items-center justify-center bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 cursor-pointer shrink-0"
                  id="cancel-reviewed-fabric-quality-btn"
                  title="Cancel"
                >
                  <X size={11} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 h-6">
                <span className="text-xs text-slate-800 font-semibold font-mono">
                  {fabricQuality || DEFAULT_FABRIC_QUALITY}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setTempQuality(fabricQuality || DEFAULT_FABRIC_QUALITY);
                    setIsEditingQuality(true);
                  }}
                  disabled={isSubmitting}
                  className="h-4 w-4 flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                  id="edit-reviewed-fabric-quality-btn"
                  title="Edit Fabric Quality"
                >
                  <Edit size={10} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Fabric Image Field - Enlarged Image next to Label & Action Buttons with Hover Magnification & Click Popover */}
        <div className="flex items-center gap-2.5 flex-1 min-w-0 py-0.5 relative" id="reviewed-fabric-image-container">
          {/* Fabric Image Swatch Preview with Hover & Click Triggers */}
          {fabricImage ? (
            <div className="relative group">
              <button
                type="button"
                onClick={() => setShowLargePopover(true)}
                onMouseEnter={() => setIsThumbnailHovered(true)}
                onMouseLeave={() => setIsThumbnailHovered(false)}
                onFocus={() => setIsThumbnailHovered(true)}
                onBlur={() => setIsThumbnailHovered(false)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setShowLargePopover(true);
                  }
                }}
                className="w-12 h-12 rounded-sm overflow-hidden border border-slate-300 group-hover:border-indigo-500 bg-slate-100 shrink-0 shadow-xs flex items-center justify-center cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/40 relative block p-0"
                id="reviewed-fabric-image-preview"
                title="Click to expand full image, hover to enlarge"
                aria-label="View fabric image in large popover"
              >
                <img
                  src={fabricImage}
                  alt="Fabric Swatch"
                  className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <ZoomIn size={14} className="text-white drop-shadow-sm" />
                </div>
              </button>

              {/* Hover Enlarged Fabric Image Card */}
              {isThumbnailHovered && fabricImage && !showLargePopover && (
                <div
                  className="absolute bottom-full mb-2 left-0 z-40 w-44 bg-white rounded-md border border-slate-200 shadow-xl p-1.5 pointer-events-none animate-in fade-in zoom-in-95 duration-150"
                  id="reviewed-fabric-image-hover-card"
                >
                  <div className="w-full h-40 rounded-sm overflow-hidden bg-slate-100 border border-slate-150 flex items-center justify-center">
                    <img
                      src={fabricImage}
                      alt="Fabric Enlarged Preview"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="text-[9px] font-sans text-slate-700 font-semibold mt-1 px-0.5 truncate text-left" id="reviewed-fabric-hover-title">
                    {item.item || item.description || item.name || "Fabric Swatch"}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div
              className="w-12 h-12 rounded-sm border border-dashed border-slate-300 bg-slate-100/70 shrink-0 flex flex-col items-center justify-center text-slate-400"
              id="reviewed-fabric-no-image-placeholder"
            >
              <ImageIcon size={14} className="text-slate-400" />
              <span className="text-[7px] font-sans font-medium text-slate-400 mt-0.5">None</span>
            </div>
          )}

          {/* Label and Actions */}
          <div className="flex flex-col justify-center min-w-0 flex-1">
            <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold font-sans truncate">
              Fabric Image
            </span>

            {fabricImage ? (
              isConfirmingDelete ? (
                <div
                  className="flex items-center gap-1.5 h-6 animate-in fade-in duration-100"
                  id="delete-fabric-image-confirmation-inline"
                >
                  <span className="text-[10px] font-sans font-medium text-rose-600">
                    Delete?
                  </span>
                  <button
                    type="button"
                    onClick={handleConfirmDeleteImage}
                    disabled={isSubmitting}
                    className="text-[10px] font-sans font-bold text-rose-600 hover:text-rose-800 cursor-pointer p-0 border-none bg-transparent hover:underline"
                    id="confirm-delete-fabric-image-btn"
                  >
                    Yes
                  </button>
                  <span className="text-[9px] text-slate-300">•</span>
                  <button
                    type="button"
                    onClick={() => setIsConfirmingDelete(false)}
                    disabled={isSubmitting}
                    className="text-[10px] font-sans font-medium text-slate-500 hover:text-slate-700 cursor-pointer p-0 border-none bg-transparent hover:underline"
                    id="cancel-delete-fabric-image-btn"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 h-6">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isSubmitting}
                    className="text-[10px] font-sans font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer p-0 border-none bg-transparent hover:underline"
                    id="change-reviewed-fabric-image-btn"
                  >
                    Change
                  </button>
                  <span className="text-[9px] text-slate-300">•</span>
                  <button
                    type="button"
                    onClick={() => setIsConfirmingDelete(true)}
                    disabled={isSubmitting}
                    className="text-[10px] font-sans font-semibold text-rose-600 hover:text-rose-800 cursor-pointer p-0 border-none bg-transparent hover:underline"
                    id="delete-reviewed-fabric-image-btn"
                  >
                    Delete
                  </button>
                </div>
              )
            ) : (
              <div className="flex items-center h-6">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isSubmitting}
                  className="text-[10px] font-sans font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer p-0 border-none bg-transparent flex items-center gap-1 hover:underline"
                  id="upload-reviewed-fabric-image-btn"
                >
                  <Upload size={10} />
                  <span>Upload</span>
                </button>
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageFileChange}
            disabled={isSubmitting}
            id="reviewed-fabric-image-file-input"
          />
        </div>
      </div>

      {/* Large Fabric Image Popover Modal */}
      {showLargePopover && fabricImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => {
            setShowLargePopover(false);
            setIsConfirmingDeleteInPopover(false);
          }}
          id="fabric-image-large-popover-backdrop"
        >
          <div
            className="bg-white rounded-md shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-150 flex flex-col"
            onClick={(e) => e.stopPropagation()}
            id="fabric-image-large-popover-modal"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-slate-200 bg-slate-50/75" id="fabric-image-popover-header">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-5 h-5 rounded-xs bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shrink-0">
                  <ImageIcon size={12} />
                </div>
                <div className="flex flex-col min-w-0">
                  <h3 className="text-xs font-bold text-slate-900 truncate font-sans">
                    {item.item || item.description || item.name || "Fabric Swatch Preview"}
                  </h3>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {item.sku ? `SKU: ${item.sku}` : "Fabric Image Preview"}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowLargePopover(false);
                  setIsConfirmingDeleteInPopover(false);
                }}
                className="h-6 w-6 rounded-sm flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
                id="close-fabric-image-popover-btn"
                title="Close (Esc)"
              >
                <X size={14} />
              </button>
            </div>

            {/* Modal Body - Large Image Display */}
            <div className="p-3 bg-slate-100 flex items-center justify-center min-h-[260px] max-h-[460px] overflow-hidden" id="fabric-image-popover-image-viewport">
              <img
                src={fabricImage}
                alt="Fabric Swatch High Resolution"
                className="max-h-[420px] w-auto max-w-full object-contain rounded-sm shadow-sm border border-slate-200 bg-white"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between px-3.5 py-2 border-t border-slate-200 bg-white min-h-[42px]" id="fabric-image-popover-footer">
              {isConfirmingDeleteInPopover ? (
                <div className="flex items-center justify-between w-full animate-in fade-in duration-100" id="popover-delete-confirmation">
                  <span className="text-[11px] font-sans font-medium text-rose-600">
                    Delete this fabric image?
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        setIsConfirmingDeleteInPopover(false);
                        setShowLargePopover(false);
                        await updateField(
                          "fabricImage",
                          null,
                          "Fabric image deleted successfully"
                        );
                      }}
                      disabled={isSubmitting}
                      className="px-2.5 py-1 text-[11px] font-sans font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xs transition-colors cursor-pointer"
                      id="popover-confirm-delete-btn"
                    >
                      {isSubmitting ? <Loader2 size={12} className="animate-spin" /> : "Yes, Delete"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsConfirmingDeleteInPopover(false)}
                      disabled={isSubmitting}
                      className="px-2 py-1 text-[11px] font-sans font-medium text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xs transition-colors cursor-pointer"
                      id="popover-cancel-delete-btn"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2" id="popover-actions-container">
                  <button
                    type="button"
                    onClick={() => {
                      fileInputRef.current?.click();
                    }}
                    className="px-2 py-1 text-[11px] font-sans font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    id="popover-change-fabric-image-btn"
                  >
                    <Upload size={12} />
                    <span>Change Image</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsConfirmingDeleteInPopover(true)}
                    className="px-2 py-1 text-[11px] font-sans font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xs transition-colors cursor-pointer"
                    id="popover-delete-fabric-image-btn"
                  >
                    Delete Image
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Distribution Form */}
      <form
        onSubmit={saveDistribution}
        className="flex flex-col gap-2 pt-2 border-t border-slate-200/60"
      >
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex flex-col items-start gap-0.5 min-w-[40px]">
            <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold font-sans">
              INVENTORY
            </span>
            <div className="h-6 flex items-center">
              <span className="text-xs text-slate-800 font-bold font-mono">
                {item.qty} {item.uom || "m"}
              </span>
            </div>
          </div>
          {[
            {
              label: "to debit",
              val: toDebit,
              setVal: setToDebit,
              id: "to-debit-bucket-input"
            },
            {
              label: "Wasteage",
              val: wasteage,
              setVal: setWasteage,
              id: "wasteage-bucket-input"
            }
          ].map((f) => (
            <div key={f.label} className="flex flex-col items-start gap-0.5">
              <label className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold font-sans">
                {f.label}
              </label>
              <input
                type="number"
                step="any"
                value={f.val}
                onChange={(e) => f.setVal(e.target.value)}
                disabled={isSubmitting}
                className="h-6 w-16 border border-slate-300 rounded-sm px-1 text-xs focus:outline-none focus:border-indigo-500 font-medium font-mono bg-white"
                id={f.id}
              />
            </div>
          ))}
          <div className="flex flex-col items-start gap-0.5">
            <span className="text-[9px] text-transparent select-none font-sans">
              Action
            </span>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-6 w-16 bg-slate-900 hover:bg-slate-800 text-white rounded-sm text-[10px] uppercase font-bold tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1"
              id="save-distribution-btn"
            >
              {isSubmitting && <Loader2 size={11} className="animate-spin" />}
              <span>SAVE</span>
            </button>
          </div>
        </div>
        {errorMsg && (
          <p className="text-[10px] text-rose-500 font-mono font-semibold">
            {errorMsg}
          </p>
        )}
      </form>
    </div>
  );
}
