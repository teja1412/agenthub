from fastapi import APIRouter
from app.models.schemas import PromptGenerateRequest, PromptGenerateResponse
from app.services.llm import generate_system_prompt

router = APIRouter()


@router.post("/generate", response_model=PromptGenerateResponse)
def generate_prompt(payload: PromptGenerateRequest):
    """
    Auto-generate a system prompt for an agent based on
    name, domain, and description. Called from the Create Agent UI.
    """
    prompt = generate_system_prompt(
        name=payload.name,
        description=payload.description,
    )
    return PromptGenerateResponse(system_prompt=prompt)