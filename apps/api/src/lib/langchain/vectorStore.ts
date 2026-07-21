import { readCollection, writeCollection } from "../jsonStore.js";

interface VectorRecord {
  id: string;
  namespace: string;
  text: string;
  embedding: number[];
  metadata: Record<string, unknown>;
}

const COLLECTION = "vectorStore";

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] ** 2;
    normB += b[i] ** 2;
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Minimal JSON-backed vector store standing in for pgvector during local
 * development. Same shape (namespace + embedding + metadata + similarity
 * search) as a pgvector-backed retriever, so swapping the implementation
 * later doesn't change chain/service code.
 */
export const localVectorStore = {
  async upsert(record: VectorRecord): Promise<void> {
    const records = await readCollection<VectorRecord>(COLLECTION);
    const index = records.findIndex((r) => r.id === record.id);
    if (index === -1) records.push(record);
    else records[index] = record;
    await writeCollection(COLLECTION, records);
  },

  async similaritySearch(
    namespace: string,
    queryEmbedding: number[],
    topK = 5
  ): Promise<Array<VectorRecord & { score: number }>> {
    const records = await readCollection<VectorRecord>(COLLECTION);
    return records
      .filter((r) => r.namespace === namespace)
      .map((r) => ({ ...r, score: cosineSimilarity(r.embedding, queryEmbedding) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  },
};
