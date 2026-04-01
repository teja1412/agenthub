from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import List
from uuid import UUID

from app.models.db import Embedding, Document
from app.services.embedding import embed_query
from app.config import get_settings

settings = get_settings()


def retrieve_chunks(question: str, agent_id: UUID, db: Session) -> List[dict]:
    """
    Embed the question, then find the top-k most similar chunks
    from the embeddings table — scoped strictly to this agent.
    """
    query_vector = embed_query(question)
    top_k = settings.top_k_results

    # pgvector cosine distance operator: <=>
    # Lower distance = more similar. We convert to similarity = 1 - distance.
    rows = db.execute(
        text("""
            SELECT
                e.chunk_text,
                d.filename,
                1 - (e.embedding <=> CAST(:query_vec AS vector)) AS similarity
            FROM embeddings e
            JOIN documents d ON d.id = e.document_id
            WHERE e.agent_id = :agent_id
            ORDER BY e.embedding <=> CAST(:query_vec AS vector)
            LIMIT :top_k
        """),
        {
            "query_vec": str(query_vector),
            "agent_id":  str(agent_id),
            "top_k":     top_k,
        }
    ).fetchall()

    return [
        {
            "chunk_text": row.chunk_text,
            "filename":   row.filename,
            "similarity": round(float(row.similarity), 4),
        }
        for row in rows
    ]