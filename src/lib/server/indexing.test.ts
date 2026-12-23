// @vitest-environment node
import { indexNote } from "./indexing";

const { embedMock, clientQueryMock, releaseMock, connectMock } = vi.hoisted(() => {
  const clientQueryMock = vi.fn();
  const releaseMock = vi.fn();
  return {
    embedMock: vi.fn(),
    clientQueryMock,
    releaseMock,
    connectMock: vi.fn(async () => ({ query: clientQueryMock, release: releaseMock })),
  };
});

vi.mock("voyageai", () => ({
  VoyageAIClient: class {
    embed = embedMock;
  },
}));

vi.mock("./db", () => ({ pool: { connect: connectMock } }));

const filename = "web-search-tools.md";
const firstParagraph = "Anthropic offers a server-side web search tool for Claude.";
const secondParagraph = "The basic version does not need a code execution container.";
const content = `# Web search\n\n${firstParagraph}\n\n${secondParagraph}`;

function embeddingsFor({ input }: { input: string[] }) {
  return { data: input.map((_, i) => ({ embedding: [i, i] })) };
}

function executedStatements() {
  return clientQueryMock.mock.calls.map(([sql]) => (sql as string).trim().split(/\s+/)[0]);
}

describe("indexNote", () => {
  beforeEach(() => {
    embedMock.mockImplementation(embeddingsFor);
    clientQueryMock.mockResolvedValue({ rows: [] });
  });

  it("embeds the note's chunks with their source prefix", async () => {
    await indexNote(filename, content);

    expect(embedMock).toHaveBeenCalledWith(
      expect.objectContaining({
        input: [
          `Source: ${filename}\n\n${firstParagraph}`,
          `Source: ${filename}\n\n${secondParagraph}`,
        ],
      })
    );
  });

  it("replaces the note's chunks in one transaction and returns how many were stored", async () => {
    const count = await indexNote(filename, content);

    expect(count).toBe(2);
    expect(executedStatements()).toEqual(["BEGIN", "DELETE", "INSERT", "INSERT", "COMMIT"]);
    expect(clientQueryMock.mock.calls[1][1]).toEqual([filename]);
    expect(clientQueryMock.mock.calls[2][1]).toEqual([filename, 0, firstParagraph, "[0,0]"]);
    expect(clientQueryMock.mock.calls[3][1]).toEqual([filename, 1, secondParagraph, "[1,1]"]);
    expect(releaseMock).toHaveBeenCalledOnce();
  });

  it("does not touch the database when embedding fails", async () => {
    embedMock.mockRejectedValueOnce(new Error("Too many requests"));

    await expect(indexNote(filename, content)).rejects.toThrow("Too many requests");

    expect(connectMock).not.toHaveBeenCalled();
  });

  it("rolls back and releases the connection when writing fails", async () => {
    clientQueryMock.mockImplementation(async (sql: string) => {
      if (sql.trim().startsWith("INSERT")) throw new Error("Database unavailable");
      return { rows: [] };
    });

    await expect(indexNote(filename, content)).rejects.toThrow("Database unavailable");

    expect(executedStatements()).toContain("ROLLBACK");
    expect(executedStatements()).not.toContain("COMMIT");
    expect(releaseMock).toHaveBeenCalledOnce();
  });

  it("removes the note's old chunks without calling the embedding API when nothing is left to index", async () => {
    const count = await indexNote(filename, "# Too short");

    expect(count).toBe(0);
    expect(embedMock).not.toHaveBeenCalled();
    expect(executedStatements()).toEqual(["BEGIN", "DELETE", "COMMIT"]);
  });
});
