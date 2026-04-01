from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.db import Agent
from app.models.schemas import ChatRequest, ChatResponse, SourceChunk
from app.services.retrieval import retrieve_chunks
from app.services.llm import generate_answer

router = APIRouter()

def format_answer(text: str) -> str:
    """
    Clean and improve LLM response formatting.
    """

    if not text:
        return text

    # Remove excessive whitespace
    text = text.strip()

    # Fix too long paragraphs (basic split)
    paragraphs = text.split("\n")
    cleaned = []

    for p in paragraphs:
        p = p.strip()
        if len(p) > 500:  # long paragraph → split
            parts = p.split(". ")
            chunk = ""
            for sentence in parts:
                if len(chunk) + len(sentence) < 300:
                    chunk += sentence + ". "
                else:
                    cleaned.append(chunk.strip())
                    chunk = sentence + ". "
            if chunk:
                cleaned.append(chunk.strip())
        else:
            cleaned.append(p)

    return "\n\n".join(cleaned)

@router.post("/", response_model=ChatResponse)
def chat(payload: ChatRequest, db: Session = Depends(get_db)):
    # 1. Validate agent exists and is live
    agent = db.query(Agent).filter(Agent.id == payload.agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    if agent.status != "live":
        raise HTTPException(status_code=400, detail="Agent is not live yet")
    if not agent.system_prompt:
        raise HTTPException(status_code=400, detail="Agent has no system prompt configured")

    # 2. Retrieve top-k relevant chunks from this agent's DB scope
    chunks = retrieve_chunks(payload.question, payload.agent_id, db)

    if not chunks:
        return ChatResponse(
            answer="I could not find relevant information in the documents for your question.",
            sources=[],
        )

    # 3. Generate answer using Gemini
    raw_answer = generate_answer(payload.question, chunks, agent.system_prompt)
    print("______________________________")
    print(raw_answer)
    print("______________________________")
    answer = format_answer(raw_answer)
    # 4. Return answer + source citations
    sources = [
        SourceChunk(
            filename=c["filename"],
            chunk_text=c["chunk_text"],
            similarity=c["similarity"],
        )
        for c in chunks
    ]

    return ChatResponse(answer=answer, sources=sources)