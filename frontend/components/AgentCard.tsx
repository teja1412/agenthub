"use client";
import { Agent, deleteAgent } from "../lib/api";
import { Trash2, Pencil, Upload } from "lucide-react";
 
interface Props {
  agent: Agent;
  onDelete: (id: string) => void;
  onEdit: (agent: Agent) => void;
  onUpload: (agent: Agent) => void;
}
 
const domainColors: Record<string, { bg: string; text: string; dot: string }> = {
  Finance:           { bg: "bg-purple-50",  text: "text-purple-800", dot: "bg-purple-400" },
  Legal:             { bg: "bg-teal-50",    text: "text-teal-800",   dot: "bg-teal-400"   },
  "Human Resources": { bg: "bg-amber-50",   text: "text-amber-800",  dot: "bg-amber-400"  },
  Operations:        { bg: "bg-blue-50",    text: "text-blue-800",   dot: "bg-blue-400"   },
};
 
function getColor(domain: string) {
  return domainColors[domain] ?? { bg: "bg-gray-100", text: "text-gray-700", dot: "bg-gray-400" };
}
 
export default function AgentCard({ agent, onDelete, onEdit, onUpload }: Props) {
  const color = getColor(agent.domain);
 
  async function handleDelete() {
    if (!confirm(`Delete "${agent.name}"? This will remove all documents and embeddings.`)) return;
    await deleteAgent(agent.id);
    onDelete(agent.id);
  }
 
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-lg ${color.bg} flex items-center justify-center`}>
            <span className={`text-sm font-semibold ${color.text}`}>
              {agent.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{agent.name}</p>
            <p className="text-xs text-gray-500">{agent.domain}</p>
          </div>
        </div>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
          agent.status === "live" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"
        }`}>
          {agent.status}
        </span>
      </div>
      <div className="flex gap-4 text-xs text-gray-500">
        <span><strong className="text-gray-800">{agent.document_count}</strong> docs</span>
        <span>Updated <strong className="text-gray-800">{new Date(agent.updated_at).toLocaleDateString()}</strong></span>
      </div>
      <div className="flex gap-2 pt-1 border-t border-gray-100">
        <button onClick={() => onEdit(agent)} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50">
          <Pencil size={12} /> Edit
        </button>
        <button onClick={() => onUpload(agent)} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50">
          <Upload size={12} /> Upload docs
        </button>
        <button onClick={handleDelete} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-red-100 text-red-600 hover:bg-red-50 ml-auto">
          <Trash2 size={12} /> Delete
        </button>
      </div>
    </div>
  );
}