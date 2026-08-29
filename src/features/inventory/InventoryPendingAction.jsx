import React, { useState, useEffect, useRef } from "react";
import { Loader2, Upload, ClipboardPaste, X, Image as ImageIcon } from "lucide-react";
import { transitionItemToReviewed } from "../../services/inventoryService";
import LocationDropdown from "./LocationDropdown";

/**
 * InventoryPendingAction Component
 * Handles mapping physical location, optional fabric name & image, and approving the item.
 */
export default function InventoryPendingAction({ item, onUpdateSuccess }) {
  const [location, setLocation] = useState(item.location || "");
  const [remarks, setRemarks] = useState("");
  const [fabricName, setFabricName] = useState(item.fabricName || "");
  const [fabricImage, setFabricImage] = useState(item.fabricImage || null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [pasteMessage, setPasteMessage] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  const remarksRef = useRef(null);
  const fileInputRef = useRef(null);

  // Sync with item prop changes
  useEffect(() => {
    setLocation(item.location || "");
    setRemarks("");
    setFabricName(item.fabricName || "");
    setFabricImage(item.fabricImage || null);
    setErrorMsg("");
    setPasteMessage("");
    setIsDragging(false);
    if (remarksRef.current) {
      remarksRef.current.style.height = "24px";
    }
  }, [item]);

  // Handle image file selection
  const processImageFile = (file) => {
    if (!file || !file.type.startsWith("image/")) {
      setErrorMsg("Please select a valid image file");
      return;
    }
    setErrorMsg("");
    const reader = new FileReader();
    reader.onload = (e) => {
      setFabricImage(e.target.result);
      setPasteMessage("Image attached");
      setTimeout(() => setPasteMessage(""), 2000);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
    // Reset file input value so same file can be re-selected if removed
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Handle clipboard paste via CTA button
  const handleClipboardPaste = async () => {
    setErrorMsg("");
    try {
      if (navigator.clipboard && navigator.clipboard.read) {
        const clipboardItems = await navigator.clipboard.read();
        for (const clipItem of clipboardItems) {
          const imageType = clipItem.types.find(type => type.startsWith("image/"));
          if (imageType) {
            const blob = await clipItem.getType(imageType);
            processImageFile(blob);
            return;
          }
        }
      }
      // Fallback: check clipboard text for image data url or image link
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text && (text.startsWith("data:image/") || text.startsWith("http://") || text.startsWith("https://"))) {
          setFabricImage(text.trim());
          setPasteMessage("Image attached from URL");
          setTimeout(() => setPasteMessage(""), 2000);
          return;
        }
      }
    } catch (err) {
      console.warn("Clipboard access restriction:", err);
    }
    setPasteMessage("Press Ctrl+V to paste image directly");
    setTimeout(() => setPasteMessage(""), 3000);
  };

  // Handle direct paste event anywhere in form
  const handlePasteEvent = (e) => {
    const items = e.clipboardData?.items;
    if (items) {
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            processImageFile(file);
            e.preventDefault();
            return;
          }
        }
      }
    }
    const text = e.clipboardData?.getData("text");
    if (text && (text.startsWith("data:image/") || (text.startsWith("http") && /\.(jpeg|jpg|png|webp|gif)/i.test(text)))) {
      setFabricImage(text.trim());
      setPasteMessage("Image attached");
      setTimeout(() => setPasteMessage(""), 2000);
      e.preventDefault();
    }
  };

  // Drag and drop handlers
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith("image/")) {
      processImageFile(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handlePendingSave = async (e) => {
    e.preventDefault();
    if (!location.trim()) {
      setErrorMsg("Physical location is required");
      return;
    }
    if (!remarks.trim()) {
      setErrorMsg("Remarks are required");
      return;
    }
    setErrorMsg("");
    setIsSubmitting(true);
    try {
      const updated = await transitionItemToReviewed(item.id, {
        location: location.trim(),
        remarks: remarks.trim(),
        hsnCode: item.hsnCode,
        buckets: { toDebit: 0, wasteage: 0 },
        user: "Finance Manager",
        fabricName: fabricName.trim(),
        fabricImage: fabricImage || null
      });
      if (onUpdateSuccess) onUpdateSuccess(updated);
    } catch (err) {
      setErrorMsg(err.message || "Failed to approve item");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handlePendingSave}
      onPaste={handlePasteEvent}
      className="flex flex-col gap-2 bg-slate-50 border border-slate-200 p-2.5 rounded-sm"
      id="pending-action-form"
    >
      {/* Row 1: Location and Remarks */}
      <div className="flex flex-row items-start gap-2 w-full">
        <div className="flex flex-col gap-1 text-left flex-1 min-w-0">
          <label className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold font-sans">
            ASSIGN PHYSICAL LOCATION <span className="text-rose-500 font-bold">*</span>
          </label>
          <LocationDropdown
            value={location}
            onChange={setLocation}
            disabled={isSubmitting}
          />
        </div>

        <div className="flex flex-col gap-1 text-left flex-1 min-w-0">
          <label className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold font-sans">
            REMARKS <span className="text-rose-500 font-bold">*</span>
          </label>
          <textarea
            ref={remarksRef}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            onInput={(e) => {
              e.target.style.height = "24px";
              e.target.style.height = e.target.scrollHeight + "px";
            }}
            disabled={isSubmitting}
            placeholder="e.g., Quality approved, no visual defects"
            className="min-h-[24px] h-6 w-full border border-slate-300 rounded-sm px-2 py-1 text-xs focus:outline-none focus:border-indigo-500 font-medium font-mono disabled:opacity-60 resize-none overflow-hidden leading-tight bg-white"
            id="remarks-input"
          />
        </div>
      </div>

      {/* Row 2: Fabric Quality and Fabric Image */}
      <div className="flex flex-row items-start gap-2 w-full">
        {/* Fabric Quality Field */}
        <div className="flex flex-col gap-1 text-left flex-1 min-w-0">
          <label className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold font-sans truncate">
            FABRIC QUALITY
          </label>
          <input
            type="text"
            value={fabricName}
            onChange={(e) => setFabricName(e.target.value)}
            disabled={isSubmitting}
            placeholder="e.g., Lycra Stretch Greige"
            className="h-6 w-full border border-slate-300 rounded-sm px-2 text-xs focus:outline-none focus:border-indigo-500 font-medium font-mono text-slate-800 bg-white placeholder:text-slate-400 placeholder:font-sans leading-tight disabled:opacity-60"
            id="fabric-quality-input"
          />
        </div>

        {/* Fabric Image Field */}
        <div className="flex flex-col gap-1 text-left flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <label className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold font-sans truncate">
              FABRIC IMAGE
            </label>
            {pasteMessage && (
              <span className="text-[8px] font-mono text-indigo-600 truncate leading-none">
                {pasteMessage}
              </span>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
            disabled={isSubmitting}
            id="fabric-image-file-input"
          />

          {fabricImage ? (
            <div
              className="flex items-center gap-1.5 h-6 bg-white border border-slate-300 rounded-sm px-1.5 min-w-0"
              id="fabric-image-preview-container"
            >
              <button
                type="button"
                onClick={() => setShowPreviewModal(true)}
                className="relative w-4 h-4 shrink-0 rounded-[1px] overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center cursor-pointer p-0"
                title="View full image"
                id="view-fabric-image-thumbnail-btn"
              >
                <img
                  src={fabricImage}
                  alt="Fabric"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </button>
              <span
                onClick={() => setShowPreviewModal(true)}
                className="text-[10px] font-mono text-slate-700 truncate flex-1 cursor-pointer hover:text-indigo-600"
                title="Click to view image"
              >
                Image attached
              </span>
              <button
                type="button"
                onClick={() => setFabricImage(null)}
                disabled={isSubmitting}
                className="h-4 w-4 rounded-xs flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0 border-none bg-transparent p-0"
                title="Remove image"
                id="remove-fabric-image-btn"
              >
                <X size={10} className="stroke-[2.5]" />
              </button>
            </div>
          ) : (
            <div
              onPaste={handlePasteEvent}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={`flex items-center gap-1 min-w-0 h-6 ${
                isDragging ? "ring-2 ring-indigo-500 bg-indigo-50/50 rounded-sm" : ""
              }`}
              id="fabric-image-upload-zone"
            >
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isSubmitting}
                className="h-6 flex-1 px-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 rounded-sm text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors shrink-0 disabled:opacity-60"
                id="upload-fabric-image-cta"
              >
                <Upload size={10} className="text-slate-500 stroke-[2.2]" />
                <span className="truncate">Upload</span>
              </button>

              <button
                type="button"
                onClick={handleClipboardPaste}
                disabled={isSubmitting}
                className="h-6 flex-1 px-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 rounded-sm text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors shrink-0 disabled:opacity-60"
                id="paste-fabric-image-cta"
              >
                <ClipboardPaste size={10} className="text-slate-500 stroke-[2.2]" />
                <span className="truncate">Paste</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {errorMsg && <p className="text-[10px] text-rose-500 font-mono text-left font-semibold">{errorMsg}</p>}

      <button
        type="submit"
        disabled={isSubmitting || !remarks.trim()}
        className="h-6 w-full bg-slate-900 hover:bg-slate-800 text-white border border-slate-700/30 rounded-sm text-[10px] uppercase font-bold tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1 disabled:opacity-60"
        id="approve-save-btn"
      >
        {isSubmitting ? <Loader2 size={11} className="animate-spin" /> : null}
        <span>APPROVE</span>
      </button>

      {/* Image Zoom Modal */}
      {showPreviewModal && fabricImage && (
        <div
          onClick={() => setShowPreviewModal(false)}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150"
          id="fabric-image-modal-backdrop"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-sm border border-slate-200 shadow-2xl p-3 max-w-sm w-full flex flex-col gap-2 select-none"
            id="fabric-image-modal-card"
          >
            <div className="flex items-center justify-between border-b border-slate-150 pb-1.5">
              <div className="flex items-center gap-1.5">
                <ImageIcon size={13} className="text-indigo-600" />
                <span className="text-xs font-bold text-slate-800 font-sans">
                  {fabricName || item.item || "Fabric Image Preview"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="p-1 rounded-sm text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer border-none bg-transparent"
                id="close-fabric-image-modal-btn"
              >
                <X size={13} />
              </button>
            </div>
            <div className="w-full max-h-72 overflow-hidden rounded-xs border border-slate-200 bg-slate-100 flex items-center justify-center">
              <img
                src={fabricImage}
                alt="Fabric Preview"
                className="w-full h-auto max-h-72 object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-0.5">
              <span>SKU: {item.sku || "—"}</span>
              <button
                type="button"
                onClick={() => {
                  setFabricImage(null);
                  setShowPreviewModal(false);
                }}
                className="text-rose-600 hover:text-rose-700 font-semibold cursor-pointer border-none bg-transparent"
                id="modal-remove-fabric-image-btn"
              >
                Remove Image
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
