import axios from "axios";
 
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
});
 
export interface Agent {
  id: string;
  name: string;
  domain: string;
  description: string | null;
  system_prompt: string | null;
  status: "live" | "draft";
  created_at: string;
  updated_at: string;
  document_count: number;
}
 
export interface AgentCreate {
  name: string;
  domain: string;
  description?: string;
  system_prompt?: string;
  status?: "live" | "draft";
}
 
export interface AgentUpdate {
  name?: string;
  domain?: string;
  description?: string;
  system_prompt?: string;
  status?: "live" | "draft";
}
 
export interface Document {
  id: string;
  agent_id: string;
  filename: string;
  file_type: string;
  file_size: number;
  status: "processing" | "ready" | "failed";
  uploaded_at: string;
}
 
export interface SourceChunk {
  filename: string;
  chunk_text: string;
  similarity: number;
}
 
export interface ChatResponse {
  answer: string;
  sources: SourceChunk[];
}
 
export const getAgents = () =>
  api.get<Agent[]>("/api/agents/").then((r) => r.data);
 
export const getLiveAgents = () =>
  api.get<Agent[]>("/api/agents/live").then((r) => r.data);
 
export const getAgent = (id: string) =>
  api.get<Agent>(`/api/agents/${id}`).then((r) => r.data);
 
export const createAgent = (payload: AgentCreate) =>
  api.post<Agent>("/api/agents/", payload).then((r) => r.data);
 
export const updateAgent = (id: string, payload: AgentUpdate) =>
  api.patch<Agent>(`/api/agents/${id}`, payload).then((r) => r.data);
 
export const deleteAgent = (id: string) =>
  api.delete(`/api/agents/${id}`);
 
export const uploadDocuments = (agentId: string, files: File[]) => {
  const form = new FormData();
  files.forEach((f) => form.append("files", f));
  return api
    .post<Document[]>(`/api/documents/upload/${agentId}`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((r) => r.data);
};
 
export const getDocuments = (agentId: string) =>
  api.get<Document[]>(`/api/documents/${agentId}`).then((r) => r.data);
 
export const deleteDocument = (docId: string) =>
  api.delete(`/api/documents/${docId}`);
 
export const generatePrompt = (name: string, description?: string) =>
  api
    .post<{ system_prompt: string }>("/api/prompt/generate", { name, description })
    .then((r) => r.data.system_prompt);
 
export const sendChat = (agentId: string, question: string) =>
  api
    .post<ChatResponse>("/api/chat/", { agent_id: agentId, question })
    .then((r) => r.data);