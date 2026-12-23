import "server-only";

import { pool } from "./db";
import { voyage } from "./voyage";
import { chunkParagraphs } from "../chunking";
import { chunkEmbeddingInput, EMBEDDING_MODEL } from "../embedding";

export async function indexNote(filename: string, content: string): Promise<number> {
  const chunks = chunkParagraphs(content);

  const embeddings =
    chunks.length === 0
      ? []
      : (
          await voyage.embed({
            input: chunks.map((chunk) => chunkEmbeddingInput(filename, chunk)),
            model: EMBEDDING_MODEL,
          })
        ).data!.map((item) => item.embedding!);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("DELETE FROM chunks WHERE filename = $1", [filename]);
    for (let i = 0; i < chunks.length; i++) {
      await client.query(
        `INSERT INTO chunks (filename, chunk_idx, content, embedding)
         VALUES ($1, $2, $3, $4)`,
        [filename, i, chunks[i], JSON.stringify(embeddings[i])]
      );
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  return chunks.length;
}
