"use client";
import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Send, ChevronLeft, FileText } from "lucide-react";
import Topbar from "../../../components/Topbar";
import ReactMarkdown from "react-markdown";

import { Agent, SourceChunk, getAgent, getLiveAgents, sendChat } from "../../../lib/api";

interface Message {
  role: "user" | "agent";
  text: string;
  sources?: SourceChunk[];
}

export default function AgentChatPage() {
  const { agentId } = useParams<{ agentId: string }>();
  const router = useRouter();
  const [agent, setAgent] = useState<Agent | null>(null);
  const [allAgents, setAllAgents] = useState<Agent[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [expandedSource, setExpandedSource] = useState<number | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getAgent(agentId).then(setAgent);
    getLiveAgents().then(setAllAgents);
  }, [agentId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend() {
    const q = input.trim();
    if (!q || loading) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setLoading(true);
    try {
      const res = await sendChat(agentId, q);
      setMessages((prev) => [
        ...prev,
        { role: "agent", text: res.answer, sources: res.sources },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "agent", text: "Something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Topbar role="user" />

      <div className="flex flex-1 max-w-6xl mx-auto w-full px-4 py-4 gap-4">

        {/* Sidebar */}
        <div className="w-52 flex-shrink-0">
          <button
            onClick={() => router.push("/chat")}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 mb-4"
          >
            <ChevronLeft size={14} /> All agents
          </button>

          {agent && (
            <>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
                Active
              </p>

              <div className="bg-purple-50 border border-purple-200 rounded-xl p-3 mb-4">
                <p className="text-sm font-semibold text-purple-900">
                  {agent.name}
                </p>
                <p className="text-xs text-purple-600">{agent.domain}</p>
              </div>

              {allAgents.filter((a) => a.id !== agentId).length > 0 && (
                <>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
                    Switch
                  </p>

                  <div className="flex flex-col gap-1">
                    {allAgents
                      .filter((a) => a.id !== agentId)
                      .map((a) => (
                        <button
                          key={a.id}
                          onClick={() => router.push(`/chat/${a.id}`)}
                          className="text-left text-xs text-gray-600 px-3 py-2 rounded-lg hover:bg-gray-100 truncate"
                        >
                          {a.name}
                        </button>
                      ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-white rounded-2xl border border-gray-200 overflow-hidden">

          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-purple-500" />
              <span className="text-sm font-semibold text-gray-900">
                {agent?.name ?? "Loading..."}
              </span>
            </div>
            <span className="text-xs text-gray-400">
              Scoped to {agent?.domain} DB only
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
            {messages.length === 0 && (
              <div className="text-center py-16 text-gray-400">
                <p className="text-sm font-medium mb-1">
                  Ask {agent?.name} anything
                </p>
                <p className="text-xs">
                  Answers sourced strictly from uploaded documents
                </p>
              </div>
            )}

            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-purple-600 text-white rounded-br-sm"
                      : "bg-gray-100 text-gray-800 rounded-bl-sm"
                  }`}
                >
                  {msg.role === "user" ? (
                    msg.text
                  ) : (
                    <div className="prose prose-sm max-w-none prose-p:my-1 prose-headings:my-2 prose-ul:my-1">
                      <ReactMarkdown>{msg.text}</ReactMarkdown>
                    </div>
                  )}
                </div>

                {/* Sources */}
                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-1.5 flex flex-col gap-1 max-w-[75%]">
                    {msg.sources.slice(0, 3).map((src, sIdx) => (
                      <button
                        key={sIdx}
                        onClick={() =>
                          setExpandedSource(
                            expandedSource === idx * 100 + sIdx
                              ? null
                              : idx * 100 + sIdx
                          )
                        }
                        className="flex items-start gap-1.5 text-xs text-purple-600 hover:text-purple-800 text-left"
                      >
                        <FileText size={11} className="mt-0.5 flex-shrink-0" />
                        <span className="truncate">{src.filename}</span>
                        <span className="text-gray-400">
                          ({Math.round(src.similarity * 100)}%)
                        </span>
                      </button>
                    ))}

                    {expandedSource !== null &&
                      Math.floor(expandedSource / 100) === idx && (
                        <div className="mt-1 p-3 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-600">
                          {msg.sources[expandedSource % 100]?.chunk_text}
                        </div>
                      )}
                  </div>
                )}
              </div>
            ))}

            {/* Loading */}
            {loading && (
              <div className="flex items-start">
                <div className="bg-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="px-4 py-3 border-t border-gray-100 flex gap-2 items-center">
            <input
              className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
              placeholder={`Ask ${agent?.name ?? "the agent"} anything...`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" && !e.shiftKey && handleSend()
              }
            />

            <button
              onClick={handleSend}
              disabled={!input.trim() || loading}
              className="w-9 h-9 bg-purple-600 rounded-xl flex items-center justify-center hover:bg-purple-700 disabled:opacity-40"
            >
              <Send size={14} className="text-white" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}