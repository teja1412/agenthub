import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, BigInteger, Integer, DateTime, ForeignKey, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from pgvector.sqlalchemy import Vector
from app.db.session import Base


class Agent(Base):
    __tablename__ = "agents"

    id            = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name          = Column(String(255), nullable=False)
    domain        = Column(String(255), nullable=False)
    description   = Column(Text, nullable=True)
    system_prompt = Column(Text, nullable=True)
    status        = Column(String(20), nullable=False, default="draft")
    created_at    = Column(DateTime(timezone=True), default=datetime.utcnow)
    updated_at    = Column(DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow)

    documents  = relationship("Document", back_populates="agent", cascade="all, delete-orphan")
    embeddings = relationship("Embedding", back_populates="agent", cascade="all, delete-orphan")


class Document(Base):
    __tablename__ = "documents"

    id          = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    agent_id    = Column(UUID(as_uuid=True), ForeignKey("agents.id", ondelete="CASCADE"), nullable=False)
    filename    = Column(String(500), nullable=False)
    file_type   = Column(String(50), nullable=True)
    file_size   = Column(BigInteger, nullable=True)
    status      = Column(String(20), nullable=False, default="processing")
    uploaded_at = Column(DateTime(timezone=True), default=datetime.utcnow)

    agent      = relationship("Agent", back_populates="documents")
    embeddings = relationship("Embedding", back_populates="document", cascade="all, delete-orphan")


class Embedding(Base):
    __tablename__ = "embeddings"

    id          = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    agent_id    = Column(UUID(as_uuid=True), ForeignKey("agents.id", ondelete="CASCADE"), nullable=False)
    document_id = Column(UUID(as_uuid=True), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False)
    chunk_text  = Column(Text, nullable=False)
    embedding   = Column(Vector(768))          # Gemini text-embedding-004 = 768 dims
    chunk_index = Column(Integer, nullable=False, default=0)
    meta_data   = Column(JSON, default=dict)
    created_at  = Column(DateTime(timezone=True), default=datetime.utcnow)

    agent    = relationship("Agent", back_populates="embeddings")
    document = relationship("Document", back_populates="embeddings")