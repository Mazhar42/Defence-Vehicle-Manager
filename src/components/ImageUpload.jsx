import { useRef, useState } from "react";
import { UploadCloud, X, Image as ImageIcon } from "lucide-react";
import clsx from "clsx";

export default function ImageUpload({ value, onChange, existingUrl }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(existingUrl || null);
  const [dragging, setDragging] = useState(false);

  function handleFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    onChange(file);
    setPreview(URL.createObjectURL(file));
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  }

  function clear(e) {
    e.stopPropagation();
    onChange(null);
    setPreview(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={clsx(
        "relative flex flex-col items-center justify-center w-full h-36 rounded-xl border-2 border-dashed cursor-pointer transition-all",
        dragging
          ? "border-slate-400 bg-slate-100 dark:bg-slate-900/20"
          : "border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 bg-slate-50 dark:bg-slate-800/50",
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      {preview ? (
        <>
          <img
            src={preview}
            alt="Vehicle"
            className="w-full h-full object-cover rounded-xl"
          />
          <button
            type="button"
            onClick={clear}
            className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
          >
            <X size={12} />
          </button>
        </>
      ) : (
        <div className="text-center px-4">
          <UploadCloud
            size={28}
            className="mx-auto text-slate-300 dark:text-slate-600 mb-2"
          />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            <span className="text-slate-600 dark:text-slate-400 font-medium">
              Click to upload
            </span>{" "}
            or drag & drop
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
            PNG, JPG up to 10 MB
          </p>
        </div>
      )}
    </div>
  );
}
