"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import Topbar from "../../components/Topbar";
import AgentCard from "../../components/AgentCard";
import UploadZone from "../../components/UploadZone";
import { Agent, getAgents, updateAgent, uploadDocuments } from "../../lib/api";
 
export default function AdminPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [editAgent, setEditAgent] = useState<Agent | null>(null);
  const [uploadAgent, setUploadAgent] = useState<Agent | null>(null);
  const [editName, setEditName] = useState("");
  const [editDomain, setEditDomain] = useState("");
  const [editStatus, setEditStatus] = useState<"live" | "draft">("draft");
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
 
  useEffect(() => {
    getAgents().then(setAgents).finally(() => setLoading(false));
  }, []);
 
  function openEdit(agent: Agent) {
    setEditAgent(agent);
    setEditName(agent.name);
    setEditDomain(agent.domain);
    setEditStatus(agent.status);
  }
 
  async function saveEdit() {
    if (!editAgent) return;
    const updated = await updateAgent(editAgent.id, { name: editName, domain: editDomain, status: editStatus });
    setAgents((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    setEditAgent(null);
  }
 
  async function handleUpload() {
    if (!uploadAgent || uploadFiles.length === 0) return;
    setUploading(true);
    try {
      await uploadDocuments(uploadAgent.id, uploadFiles);
      const updated = await getAgents();
      setAgents(updated);
      setUploadAgent(null);
      setUploadFiles([]);
    } finally {
      setUploading(false);
    }
  }
 
  return (
    <div className="min-h-screen bg-gray-50">
      <Topbar role="admin" />
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">All agents</h1>
            <p className="text-sm text-gray-500 mt-0.5">{agents.length} agent{agents.length !== 1 ? "s" : ""} configured</p>
          </div>
          <Link href="/admin/create" className="flex items-center gap-2 bg-purple-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-purple-700">
            <Plus size={16} /> Create new agent
          </Link>
        </div>
 
        {loading ? (
          <div className="text-center py-20 text-gray-400 text-sm">Loading agents...</div>
        ) : agents.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-sm mb-4">No agents yet.</p>
            <Link href="/admin/create" className="bg-purple-600 text-white text-sm px-4 py-2 rounded-lg">Create agent</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {agents.map((agent) => (
              <AgentCard key={agent.id} agent={agent}
                onDelete={(id) => setAgents((prev) => prev.filter((a) => a.id !== id))}
                onEdit={openEdit}
                onUpload={(a) => setUploadAgent(a)} />
            ))}
          </div>
        )}
      </div>
 
      {editAgent && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <h2 className="text-base font-semibold mb-4">Edit agent</h2>
            <div className="flex flex-col gap-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Agent name</label>
                <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" value={editName} onChange={(e) => setEditName(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Domain</label>
                <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" value={editDomain} onChange={(e) => setEditDomain(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Status</label>
                <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" value={editStatus} onChange={(e) => setEditStatus(e.target.value as "live" | "draft")}>
                  <option value="live">Live</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-5 justify-end">
              <button onClick={() => setEditAgent(null)} className="text-sm px-4 py-2 border border-gray-200 rounded-lg">Cancel</button>
              <button onClick={saveEdit} className="text-sm px-4 py-2 bg-purple-600 text-white rounded-lg">Save changes</button>
            </div>
          </div>
        </div>
      )}
 
      {uploadAgent && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <h2 className="text-base font-semibold mb-1">Upload documents</h2>
            <p className="text-xs text-gray-500 mb-4">Adding to: <strong>{uploadAgent.name}</strong></p>
            <UploadZone onFilesChange={setUploadFiles} />
            <div className="flex gap-2 mt-5 justify-end">
              <button onClick={() => { setUploadAgent(null); setUploadFiles([]); }} className="text-sm px-4 py-2 border border-gray-200 rounded-lg">Cancel</button>
              <button onClick={handleUpload} disabled={uploading || uploadFiles.length === 0}
                className="text-sm px-4 py-2 bg-purple-600 text-white rounded-lg disabled:opacity-40">
                {uploading ? "Uploading..." : "Upload"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}