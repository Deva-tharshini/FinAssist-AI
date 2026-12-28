
import chromadb


class VectorStore:
    def __init__(
        self,
        persist_directory: str = "chroma_db",
        collection_name: str = "finassist_evidence_cosine"
    ):
        self.client = chromadb.PersistentClient(
            path=persist_directory
        )

        self.collection = self.client.get_or_create_collection(
            name=collection_name,
            metadata={
                "description": "FinAssist AI financial evidence"
            },
            configuration={
                "hnsw": {
                    "space": "cosine"
                }
            }
        )

    def add_chunks(
        self,
        chunks: list[dict],
        embeddings: list[list[float]],
        document_metadata: dict
    ):
        if len(chunks) != len(embeddings):
            raise ValueError(
                "Number of chunks and embeddings must match."
            )

        if not chunks:
            return

        document_id = document_metadata["document_id"]

        ids = []
        documents = []
        metadatas = []

        for chunk, embedding in zip(chunks, embeddings):
            chunk_id = (
                f"{document_id}_"
                f"{chunk['page_number']}_"
                f"{chunk['chunk_index']}"
            )

            metadata = {
                key: value
                for key, value in document_metadata.items()
                if value is not None
            }

            metadata.update({
                "page_number": chunk["page_number"],
                "chunk_index": chunk["chunk_index"]
            })

            ids.append(chunk_id)
            documents.append(chunk["text"])
            metadatas.append(metadata)

        self.collection.upsert(
            ids=ids,
            documents=documents,
            embeddings=embeddings,
            metadatas=metadatas
        )

    def search(
        self,
        query_embedding: list[float],
        top_k: int = 5
    ) -> dict:
        if top_k < 1 or top_k > 20:
            raise ValueError("top_k must be between 1 and 20.")

        return self.collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k
        )

    def get_collection_count(self) -> int:
        return self.collection.count()
