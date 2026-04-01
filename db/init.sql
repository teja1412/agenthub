-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────
-- Table: agents
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS agents (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name          VARCHAR(255) NOT NULL,
    domain        VARCHAR(255) NOT NULL,
    description   TEXT,
    system_prompt TEXT,
    status        VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('live', 'draft')),
    created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- Table: documents
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS documents (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id      UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
    filename      VARCHAR(500) NOT NULL,
    file_type     VARCHAR(50),
    file_size     BIGINT,
    status        VARCHAR(20) NOT NULL DEFAULT 'processing' CHECK (status IN ('processing', 'ready', 'failed')),
    uploaded_at   TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- Table: embeddings
-- 1536 dims  → text-embedding-004 (Gemini)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS embeddings (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id      UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
    document_id   UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    chunk_text    TEXT NOT NULL,
    embedding     vector(768),
    chunk_index   INTEGER NOT NULL DEFAULT 0,
    meta_data      JSONB DEFAULT '{}'::jsonb,
    created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- Indexes
-- ─────────────────────────────────────────

-- Fast agent lookup on embeddings (always filtered by agent_id first)
CREATE INDEX IF NOT EXISTS idx_embeddings_agent_id
    ON embeddings(agent_id);

-- pgvector IVFFlat index for fast similarity search
-- lists = sqrt(expected row count). Start with 100 for POC.
CREATE INDEX IF NOT EXISTS idx_embeddings_vector
    ON embeddings USING ivfflat (embedding vector_cosine_ops)
    WITH (lists = 100);

-- Document lookup by agent
CREATE INDEX IF NOT EXISTS idx_documents_agent_id
    ON documents(agent_id);

-- ─────────────────────────────────────────
-- Auto-update updated_at on agents
-- ─────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_agents_updated_at
    BEFORE UPDATE ON agents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();