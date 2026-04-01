from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from uuid import UUID

from app.db.session import get_db
from app.models.db import Agent, Document
from app.models.schemas import AgentCreate, AgentUpdate, AgentResponse

router = APIRouter()


@router.get("/", response_model=List[AgentResponse])
def list_agents(db: Session = Depends(get_db)):
    agents = db.query(Agent).order_by(Agent.created_at.desc()).all()
    result = []
    for agent in agents:
        doc_count = db.query(func.count(Document.id)).filter(Document.agent_id == agent.id).scalar()
        resp = AgentResponse.model_validate(agent)
        resp.document_count = doc_count
        result.append(resp)
    return result


@router.get("/live", response_model=List[AgentResponse])
def list_live_agents(db: Session = Depends(get_db)):
    """User-facing endpoint — returns only live agents."""
    agents = db.query(Agent).filter(Agent.status == "live").order_by(Agent.name).all()
    result = []
    for agent in agents:
        doc_count = db.query(func.count(Document.id)).filter(Document.agent_id == agent.id).scalar()
        resp = AgentResponse.model_validate(agent)
        resp.document_count = doc_count
        result.append(resp)
    return result


@router.get("/{agent_id}", response_model=AgentResponse)
def get_agent(agent_id: UUID, db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    doc_count = db.query(func.count(Document.id)).filter(Document.agent_id == agent_id).scalar()
    resp = AgentResponse.model_validate(agent)
    resp.document_count = doc_count
    return resp


@router.post("/", response_model=AgentResponse, status_code=201)
def create_agent(payload: AgentCreate, db: Session = Depends(get_db)):
    agent = Agent(**payload.model_dump())
    db.add(agent)
    db.commit()
    db.refresh(agent)
    resp = AgentResponse.model_validate(agent)
    resp.document_count = 0
    return resp


@router.patch("/{agent_id}", response_model=AgentResponse)
def update_agent(agent_id: UUID, payload: AgentUpdate, db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(agent, field, value)
    db.commit()
    db.refresh(agent)
    doc_count = db.query(func.count(Document.id)).filter(Document.agent_id == agent_id).scalar()
    resp = AgentResponse.model_validate(agent)
    resp.document_count = doc_count
    return resp


@router.delete("/{agent_id}", status_code=204)
def delete_agent(agent_id: UUID, db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    db.delete(agent)
    db.commit()