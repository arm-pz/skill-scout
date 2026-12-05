from __future__ import annotations

from langchain_aws import BedrockEmbeddings
from langchain_chroma import Chroma

from .config import settings


def get_embeddings() -> BedrockEmbeddings:
    return BedrockEmbeddings(
        model_id=settings.embed_model_id,
        region_name=settings.aws_region,
        credentials_profile_name=settings.aws_profile,
    )


def get_store() -> Chroma:
    return Chroma(
        collection_name=settings.collection,
        embedding_function=get_embeddings(),
        persist_directory=str(settings.chroma_dir),
        collection_metadata={"hnsw:space": "cosine"},
    )
