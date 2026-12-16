const API_BASE = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");

export async function streamAgent({ message, sandboxId, signal, onEvent }) {
  const headers = { "Content-Type": "application/json" };
  if (window.__accessToken) {
    headers.Authorization = `Bearer ${window.__accessToken}`;
  }

  const res = await fetch(`${API_BASE}/ai/invoke`, {
    method: "POST",
    headers,
    credentials: "include",
    body: JSON.stringify({ message, sandboxId }),
    signal,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const error = new Error(
      body?.error?.message ?? body?.message ?? `AI server error (${res.status})`
    );
    error.status = res.status;
    error.code =
      body?.error?.code ?? (res.status === 429 ? "rate_limited" : "internal");
    throw error;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const blocks = buffer.split("\n\n");
    buffer = blocks.pop() ?? "";

    for (const block of blocks) {
      const type = block.match(/^event:\s*(.+)$/m)?.[1]?.trim();
      const dataLine = block.match(/^data:\s*(.+)$/m)?.[1];
      if (type) {
        let parsed = {};
        if (dataLine) {
          try {
            parsed = JSON.parse(dataLine);
          } catch {
            parsed = { raw: dataLine };
          }
        }
        onEvent(type, parsed);
      }
    }
  }
}
