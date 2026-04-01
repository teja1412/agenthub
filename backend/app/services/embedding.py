from typing import List
from google import genai
from google.genai import types
from app.config import get_settings

settings = get_settings()

client = genai.Client(api_key=settings.gemini_api_key)


def embed_texts(texts: List[str]) -> List[List[float]]:
    """
    Embed a list of text chunks using gemini-embedding-001.
    output_dimensionality=768 keeps vectors compatible with our DB schema (vector(768)).
    """
    embeddings = []

    for text in texts:
        try:
            result = client.models.embed_content(
                model=settings.gemini_embedding_model,
                contents=text,
                config=types.EmbedContentConfig(
                    task_type="RETRIEVAL_DOCUMENT",
                    output_dimensionality=768,
                ),
            )
            emb = result.embeddings[0].values
            if not emb:
                raise ValueError("Empty embedding received")
            embeddings.append(list(emb))

        except Exception as e:
            print(f"❌ Embedding error: {e}")
            raise e

    return embeddings


def embed_query(query: str) -> List[float]:
    """Embed a single user query for similarity search."""
    try:
        result = client.models.embed_content(
            model=settings.gemini_embedding_model,
            contents=query,
            config=types.EmbedContentConfig(
                task_type="RETRIEVAL_QUERY",
                output_dimensionality=768,
            ),
        )
        emb = result.embeddings[0].values
        if not emb:
            raise ValueError("Empty query embedding")
        return list(emb)

    except Exception as e:
        print(f"❌ Query embedding error: {e}")
        raise e