"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Topbar from "../../components/Topbar";
import { Agent, getLiveAgents } from "../../lib/api";
 
const domainColors: Record<string, { icon: string; border: string }> = {
  Finance:           { icon: "bg-purple-100 text-purple-700", border: "hover:border-purple-400" },
  Legal:             { icon: "bg-teal-100 text-teal-700",     border: "hover:border-teal-400"   },
  "Human Resources": { icon: "bg-amber-100 text-amber-700",   border: "hover:border-amber-400"  },
  Operations:        { icon: "bg-blue-100 text-blue-700",     border: "hover:border-blue-400"   },
};
 
function getColor(domain: string) {
  return domainColors[domain] ?? { icon: "bg-gray-100 text-gray-600", border: "hover:border-gray-400" };
}
 
export default function ChatPage() {
  const router = useRouter();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
 
  useEffect(() => {
    getLiveAgents().then(setAgents).finally(() => setLoading(false));
  }, []);
 
  return (
    <div className="min-h-screen bg-gray-50">
      <Topbar role="user" />
      <div className="max-w-4xl mx-auto px-6 py-10">
        <h1 className="text-xl font-semibold text-gray-900 mb-1">Choose an agent</h1>
        <p className="text-sm text-gray-500 mb-8">Select the domain you want to ask questions about</p>
        {loading ? (
          <div className="text-center py-20 text-gray-400 text-sm">Loading agents...</div>
        ) : agents.length === 0 ? (
          <div className="text-center py-20 text-gray-400 text-sm">No agents available yet.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {agents.map((agent) => {
              const color = getColor(agent.domain);
              return (
                <button key={agent.id} onClick={() => router.push(`/chat/${agent.id}`)}
                  className={`text-left bg-white rounded-xl border border-gray-200 ${color.border} p-5 flex flex-col gap-3 transition-all hover:shadow-sm`}>
                  <div className={`w-10 h-10 rounded-lg ${color.icon} flex items-center justify-center text-sm font-bold`}>
                    {agent.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{agent.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed line-clamp-2">
                      {agent.description || `Ask questions about ${agent.domain}`}
                    </p>
                  </div>
                  <p className="text-xs text-gray-400">{agent.document_count} document{agent.document_count !== 1 ? "s" : ""}</p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}