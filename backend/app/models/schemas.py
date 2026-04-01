from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID


# ─── Agent Schemas ───────────────────────────────────

class AgentCreate(BaseModel):
    name: str
    domain: str
    description: Optional[str] = None
    system_prompt: Optional[str] = None
    status: str = "draft"


class AgentUpdate(BaseModel):
    name: Optional[str] = None
    domain: Optional[str] = None
    description: Optional[str] = None
    system_prompt: Optional[str] = None
    status: Optional[str] = None


class AgentResponse(BaseModel):
    id: UUID
    name: str
    domain: str
    description: Optional[str]
    system_prompt: Optional[str]
    status: str
    created_at: datetime
    updated_at: datetime
    document_count: Optional[int] = 0

    class Config:
        from_attributes = True


# ─── Document Schemas ─────────────────────────────────

class DocumentResponse(BaseModel):
    id: UUID
    agent_id: UUID
    filename: str
    file_type: Optional[str]
    file_size: Optional[int]
    status: str
    uploaded_at: datetime

    class Config:
        from_attributes = True


# ─── Prompt Generation Schemas ────────────────────────

class PromptGenerateRequest(BaseModel):
    name: str
    description: Optional[str] = None


class PromptGenerateResponse(BaseModel):
    system_prompt: str


# ─── Chat Schemas ─────────────────────────────────────

class ChatRequest(BaseModel):
    question: str
    agent_id: UUID


class SourceChunk(BaseModel):
    filename: str
    chunk_text: str
    similarity: float


class ChatResponse(BaseModel):
    answer: str
    sources: List[SourceChunk]