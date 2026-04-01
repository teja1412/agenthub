"use client";
import { RefreshCw, Sparkles } from "lucide-react";
 
interface Props {
  value: string;
  onChange: (val: string) => void;
  onRegenerate: () => void;
  loading: boolean;
  empty: boolean;
}
 
export default function PromptEditor({ value, onChange, onRegenerate, loading, empty }: Props) {
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white flex flex-col">
      <div className="flex items-center justify-between px-3 py-2 bg-gray-50 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full">
            AI generated
          </span>
          <span className="text-xs font-medium text-gray-700">
            {loading ? "Generating..." : empty ? "Fill details to generate" : "Ready — edit if needed"}
          </span>
        </div>
        {!empty && !loading && (
          <button type="button" onClick={onRegenerate}
            className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg border border-gray-200 text-purple-600 hover:bg-purple-50">
            <RefreshCw size={11} /> Regenerate
          </button>
        )}
      </div>
 
      {empty && !loading && (
        <div className="flex flex-col items-center justify-center py-10 text-center px-4">
          <Sparkles size={24} className="text-gray-300 mb-2" />
          <p className="text-xs text-gray-400">Enter agent name, domain and description to auto-generate</p>
        </div>
      )}
 
      {loading && (
        <div className="flex items-center gap-3 px-4 py-8">
          <div className="w-4 h-4 border-2 border-gray-200 border-t-purple-600 rounded-full animate-spin" />
          <span className="text-sm text-gray-500">Generating system prompt...</span>
        </div>
      )}
 
      {!empty && !loading && (
        <>
          <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={10}
            className="w-full p-3 text-xs text-gray-800 bg-white resize-none outline-none font-mono leading-relaxed"
            placeholder="System prompt will appear here..." />
          <div className="px-3 py-2 border-t border-gray-100 flex justify-between items-center">
            <span className="text-xs text-gray-400">You can edit this prompt directly</span>
            <span className="text-xs text-gray-400">{value.length} chars</span>
          </div>
        </>
      )}
    </div>
  );
}