
from fastembed import TextEmbedding


MODEL_NAME = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"


class EmbeddingService:
    def __init__(self):
        self.model = TextEmbedding(
            model_name=MODEL_NAME
        )

    def generate_document_embeddings(
        self,
        texts: list[str]
    ) -> list[list[float]]:
        embeddings = self.model.embed(texts)

        return [
            embedding.tolist()
            for embedding in embeddings
        ]

    def generate_query_embedding(
        self,
        query: str
    ) -> list[float]:
        embeddings = self.model.query_embed(query)

        return next(embeddings).tolist()
