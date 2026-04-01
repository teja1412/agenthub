import os
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID

from app.db.session import get_db
from app.models.db import Agent, Document, Embedding
from app.models.schemas import DocumentResponse
from app.services.ingestor import parse_file, chunk_text
from app.services.embedding import embed_texts
from app.config import get_settings

settings = get_settings()
router = APIRouter()


def _ingest_document(doc_id: UUID, agent_id: UUID, file_bytes: bytes, filename: str):
    """Background task: parse → chunk → embed → store."""
    from app.db.session import SessionLocal
    db = SessionLocal()
    try:
        text = parse_file(file_bytes, filename)
        chunks = chunk_text(text)

        if not chunks:
            db.query(Document).filter(Document.id == doc_id).update({"status": "failed"})
            db.commit()
            return

        vectors = embed_texts(chunks)

        embedding_rows = [
            Embedding(
                agent_id=agent_id,
                document_id=doc_id,
                chunk_text=chunk,
                embedding=vector,
                chunk_index=i,
                meta_data={"filename": filename},
            )
            for i, (chunk, vector) in enumerate(zip(chunks, vectors))
        ]
        db.bulk_save_objects(embedding_rows)
        db.query(Document).filter(Document.id == doc_id).update({"status": "ready"})
        db.commit()

    except Exception as e:
        db.query(Document).filter(Document.id == doc_id).update({"status": "failed"})
        db.commit()
        raise e
    finally:
        db.close()


@router.post("/upload/{agent_id}", response_model=List[DocumentResponse], status_code=202)
async def upload_documents(
    agent_id: UUID,
    background_tasks: BackgroundTasks,
    files: List[UploadFile] = File(...),
    db: Session = Depends(get_db),
):
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    max_bytes = settings.max_upload_size_mb * 1024 * 1024
    created_docs = []

    for file in files:
        file_bytes = await file.read()

        if len(file_bytes) > max_bytes:
            raise HTTPException(status_code=413, detail=f"{file.filename} exceeds {settings.max_upload_size_mb}MB limit")

        ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
        doc = Document(
            agent_id=agent_id,
            filename=file.filename,
            file_type=ext,
            file_size=len(file_bytes),
            status="processing",
        )
        db.add(doc)
        db.commit()
        db.refresh(doc)
        created_docs.append(doc)

        background_tasks.add_task(_ingest_document, doc.id, agent_id, file_bytes, file.filename)

    return [DocumentResponse.model_validate(d) for d in created_docs]


@router.get("/{agent_id}", response_model=List[DocumentResponse])
def list_documents(agent_id: UUID, db: Session = Depends(get_db)):
    docs = db.query(Document).filter(Document.agent_id == agent_id).order_by(Document.uploaded_at.desc()).all()
    return [DocumentResponse.model_validate(d) for d in docs]


@router.delete("/{document_id}", status_code=204)
def delete_document(document_id: UUID, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    db.delete(doc)
    db.commit()