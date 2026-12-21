export async function recommendAddOns(cart, candidates) {
  if (cart.length === 0 || candidates.length === 0) return [];

  const { OLLAMA_BASE_URL, OLLAMA_MODEL } = process.env;
  const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      think: false,
      stream: false,
      messages: [
        {
          role: "system",
          content:
            "Recommend up to four complementary add-ons from the candidates. " +
            "Rank the best matches first. Use only candidate IDs. " +
            "Return an empty list if nothing fits.",
        },
        {
          role: "user",
          content: JSON.stringify({ cart, candidates }),
        },
      ],
      format: {
        type: "object",
        properties: {
          itemIds: {
            type: "array",
            maxItems: 4,
            items: { type: "integer" },
          },
        },
        required: ["itemIds"],
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Ollama returned HTTP ${response.status}`);
  }

  const data = await response.json();
  const { itemIds } = JSON.parse(data.message.content);
  const candidateIds = new Set(candidates.map((item) => item.id));

  return [...new Set(itemIds)].filter((id) => candidateIds.has(id));
}
