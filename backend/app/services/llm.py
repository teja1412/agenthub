from typing import List
from google import genai
from app.config import get_settings

settings = get_settings()

# Gemini client
client = genai.Client(api_key=settings.gemini_api_key)


def generate_answer(question: str, chunks: List[dict], system_prompt: str) -> str:
    """
    Build a RAG prompt from retrieved chunks and generate an answer via Gemini.
    """

    # Better context formatting (clean + readable)
    context = "\n\n".join(
        f"[Document: {c.get('filename', 'unknown')}]\n{c.get('chunk_text', '')}"
        for c in chunks
    )

    # Improved RAG prompt
    rag_prompt = f"""
{system_prompt}

You are a professional analyst.

Instructions for answering:
- Write in a smooth, natural, human-like tone
- Start with a short introduction (2–3 sentences only)

- Organize the answer into 2–3 clear sections (NOT more)
- Each section must have a short ALL CAPS heading
- Each section should contain concise paragraphs (3–5 lines max)

- Use bullet points only when listing key items (max 3–4 total points)

- Avoid very long responses
- Avoid repetition
- Focus only on the most important insights

- Keep spacing between sections for readability
- Do NOT return a single paragraph

- When relevant, mention the source naturally (e.g., "as stated in the annual report")

Strict rules:
- Answer ONLY using the provided context
- If the answer is not found, say:
"I could not find relevant information in the documents."
---

Context:
{context}

---

Question:
{question}

---

Answer:
"""

    try:
        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=rag_prompt,
        )
        return response.text

    except Exception as e:
        print(f"❌ Gemini error (generate_answer): {e}")
        return "Error generating answer. Please try again."


def generate_system_prompt(name: str, domain: str = None, description: str = None) -> str:
    """
    Auto-generate a system prompt for a new agent using Gemini.
    Domain is optional — prompt is driven by name and description.
    """

    meta_prompt = f"""
You are an expert AI prompt engineer. Generate a clear, professional system prompt
for an AI assistant agent with the following details:

Agent name: {name}
{f"Domain: {domain}" if domain else ""}
Description: {description or "No additional description provided."}

The system prompt should:
1. Define the agent's role clearly based on its name and description
2. Instruct it to answer ONLY from retrieved documents
3. Tell it to naturally reference source documents when relevant
4. Include appropriate tone and behaviour guidelines
5. Tell it to say "I could not find relevant information" if the answer is not in the documents
6. Responses must be detailed, well-structured, and written in smooth paragraphs instead of bullet points

Return ONLY the system prompt text, nothing else.
"""

    try:
        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=meta_prompt,
        )
        return (response.text or "").strip()

    except Exception as e:
        print(f"❌ Gemini error (generate_system_prompt): {e}")
        return (
            "You are a helpful assistant that answers only from provided documents. "
            "Respond in a detailed, well-structured paragraph format."
        )