from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import agents, documents, chat, prompt
from app.db.session import engine, Base

# Create all tables on startup (for dev; use Alembic in prod)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AgentHub API",
    description="Multi-agent RAG platform powered by Gemini + pgvector",
    version="1.0.0",
)

# ── CORS ──────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────
app.include_router(agents.router,    prefix="/api/agents",    tags=["Agents"])
app.include_router(documents.router, prefix="/api/documents", tags=["Documents"])
app.include_router(chat.router,      prefix="/api/chat",      tags=["Chat"])
app.include_router(prompt.router,    prefix="/api/prompt",    tags=["Prompt"])


@app.get("/health")
def health():
    return {"status": "ok"}