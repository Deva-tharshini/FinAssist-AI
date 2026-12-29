
from backend.app.services.rag.embeddings import EmbeddingService
from backend.app.services.rag.vector_store import VectorStore

from backend.app.schemas.evidence import (
    EvidenceItem,
    EvidenceMetadata,
    EvidenceRetrievalResponse
)


_embedding_service = None
_vector_store = None

# Initial minimum relevance threshold
MIN_RELEVANCE_SCORE = 0.30


def retrieve_evidence(
    query: str,
    top_k: int = 5,
    filters: dict[str, str] | None = None
) -> EvidenceRetrievalResponse:
    """
    Retrieve relevant financial evidence from ChromaDB.

    Relevance score is a ranking heuristic, not a
    probability or proof of a claim.
    """

    global _embedding_service, _vector_store

    query = query.strip()

    if not query:
        raise ValueError("Query cannot be empty.")

    if not 1 <= top_k <= 20:
        raise ValueError("top_k must be between 1 and 20.")

    try:
        if _embedding_service is None:
            _embedding_service = EmbeddingService()

        if _vector_store is None:
            _vector_store = VectorStore()

        query_embedding = (
            _embedding_service.generate_query_embedding(query)
        )

        results = _vector_store.collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k,
            where=filters if filters else None
        )

        retrieved_evidence = []

        if not results["ids"] or not results["ids"][0]:
            return EvidenceRetrievalResponse(
                query=query,
                retrieval_status="no_results",
                evidence=[],
                message="No matching evidence found."
            )

        for evidence_id, text, metadata, distance in zip(
            results["ids"][0],
            results["documents"][0],
            results["metadatas"][0],
            results["distances"][0]
        ):
            relevance_score = max(
                0.0,
                min(1.0, 1.0 - float(distance))
            )

            # Skip evidence below the minimum threshold
            if relevance_score < MIN_RELEVANCE_SCORE:
                continue

            evidence = EvidenceItem(
                evidence_id=evidence_id,
                text=text,
                relevance_score=relevance_score,
                metadata=EvidenceMetadata(**metadata)
            )

            retrieved_evidence.append(evidence)

        # Handle cases where all retrieved evidence is filtered out
        if not retrieved_evidence:
            return EvidenceRetrievalResponse(
                query=query,
                retrieval_status="no_results",
                evidence=[],
                message="No sufficiently relevant evidence found."
            )

        return EvidenceRetrievalResponse(
            query=query,
            retrieval_status="success",
            evidence=retrieved_evidence
        )

    except Exception as exc:
        return EvidenceRetrievalResponse(
            query=query,
            retrieval_status="error",
            evidence=[],
            message=f"Evidence retrieval failed: {type(exc).__name__}"
        )
