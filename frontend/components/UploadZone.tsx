"use client";
import { useRef, useState } from "react";
import { Upload, X, CheckCircle, Loader } from "lucide-react";
 
interface FileItem {
  file: File;
  status: "pending" | "uploading" | "done" | "error";
  progress: number;
}
 
interface Props {
  onFilesChange: (files: File[]) => void;
}
 
export default function UploadZone({ onFilesChange }: Props) {
  const [items, setItems] = useState<FileItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
 
  function addFiles(newFiles: FileList | null) {
    if (!newFiles) return;
    const added: FileItem[] = Array.from(newFiles).map((f) => ({
      file: f, status: "pending", progress: 0,
    }));
    const updated = [...items, ...added];
    setItems(updated);
    onFilesChange(updated.map((i) => i.file));
  }
 
  function removeFile(idx: number) {
    const updated = items.filter((_, i) => i !== idx);
    setItems(updated);
    onFilesChange(updated.map((i) => i.file));
  }
 
  function formatSize(bytes: number) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }
 
  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
          dragging ? "border-purple-400 bg-purple-50" : "border-gray-200 bg-gray-50 hover:border-purple-300"
        }`}
      >
        <Upload size={24} className="mx-auto mb-2 text-gray-400" />
        <p className="text-sm text-gray-600 font-medium">Drag & drop files here</p>
        <p className="text-xs text-gray-400 mt-1">PDF, DOCX, TXT, XLSX — up to 50MB each</p>
        <button type="button" className="mt-3 text-xs px-3 py-1.5 border border-gray-300 rounded-lg text-gray-600">
          Browse files
        </button>
        <input ref={inputRef} type="file" multiple accept=".pdf,.docx,.doc,.txt,.xlsx,.xls"
          className="hidden" onChange={(e) => addFiles(e.target.files)} />
      </div>
      {items.length > 0 && (
        <div className="mt-3 flex flex-col gap-2">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-3 bg-white border border-gray-200 rounded-lg px-3 py-2">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-800 truncate">{item.file.name}</p>
                <p className="text-xs text-gray-400">{formatSize(item.file.size)}</p>
              </div>
              {item.status === "done" && <CheckCircle size={14} className="text-green-500" />}
              {item.status === "uploading" && <Loader size={14} className="text-purple-500 animate-spin" />}
              {item.status === "pending" && (
                <button onClick={() => removeFile(idx)} className="text-gray-400 hover:text-red-500">
                  <X size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}