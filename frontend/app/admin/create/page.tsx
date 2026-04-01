"use client";
import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Topbar from "../../../components/Topbar";
import UploadZone from "../../../components/UploadZone";
import PromptEditor from "../../../components/PromptEditor";
import { createAgent, generatePrompt, uploadDocuments } from "../../../lib/api";

export default function CreateAgentPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [promptLoading, setPromptLoading] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const triggerGenerate = useCallback(async (n: string, desc: string) => {
    if (!n.trim()) return;
    setPromptLoading(true);
    try {
      const prompt = await generatePrompt(n, "", desc);
      setSystemPrompt(prompt);
    } catch {
      setError("Failed to generate prompt. Check your API key.");
    } finally {
      setPromptLoading(false);
    }
  }, []);

  function handleFieldChange(newName = name, newDesc = description) {
    if (!newName.trim()) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => triggerGenerate(newName, newDesc), 800);
  }

  async function handleCreate(status: "live" | "draft") {
    if (!name.trim()) {
      setError("Agent name is required.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const agent = await createAgent({
        name,
        domain: name, // use name as domain since we removed the domain field
        description,
        system_prompt: systemPrompt,
        status,
      });
      if (files.length > 0) await uploadDocuments(agent.id, files);
      router.push("/admin");
    } catch {
      setError("Failed to create agent. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Topbar role="admin" />
      <div className="max-w-5xl mx-auto px-6 py-8">
        <h1 className="text-xl font-semibold text-gray-900 mb-6">Create new agent</h1>

        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Col 1 — Details */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Agent details</p>

            <div>
              <label className="text-xs text-gray-500 mb-1 block">Agent name *</label>
              <input
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                placeholder="e.g. Finance agent"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  handleFieldChange(e.target.value, description);
                }}
              />
            </div>

            <div>
              <label className="text-xs text-gray-500 mb-1 block">Description</label>
              <textarea
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 resize-none"
                placeholder="What should this agent answer questions about?"
                rows={5}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  handleFieldChange(name, e.target.value);
                }}
              />
            </div>

            <button
              type="button"
              disabled={!name}
              onClick={() => triggerGenerate(name, description)}
              className="text-sm px-3 py-2 border border-gray-200 rounded-lg text-purple-600 hover:bg-purple-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Generate system prompt
            </button>
          </div>

          {/* Col 2 — Upload */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">Documents</p>
            <UploadZone onFilesChange={setFiles} />
          </div>

          {/* Col 3 — Prompt */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">System prompt</p>
            <PromptEditor
              value={systemPrompt}
              onChange={setSystemPrompt}
              onRegenerate={() => triggerGenerate(name, description)}
              loading={promptLoading}
              empty={!systemPrompt && !promptLoading}
            />
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex justify-end gap-3 mt-6 pt-5 border-t border-gray-200">
          <button
            onClick={() => handleCreate("draft")}
            disabled={saving}
            className="text-sm px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-40"
          >
            Save as draft
          </button>
          <button
            onClick={() => handleCreate("live")}
            disabled={saving || !name}
            className="text-sm px-5 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {saving ? "Creating..." : "Create agent"}
          </button>
        </div>
      </div>
    </div>
  );
}
