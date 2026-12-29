
from fastapi import APIRouter

from backend.app.schemas.evidence import (
    EvidenceRetrievalRequest,
    EvidenceRetrievalResponse
)
from backend.app.services.rag.retriever import (
    retrieve_evidence as retrieve_evidence_service
)

router = APIRouter(
    prefix="/api/evidence",
    tags=["Evidence"]
)


@router.post(
    "/retrieve",
    response_model=EvidenceRetrievalResponse
)
def retrieve_evidence_endpoint(
    request: EvidenceRetrievalRequest
):
    return retrieve_evidence_service(
        query=request.query,
        top_k=request.top_k,
        filters=request.filters
    )
