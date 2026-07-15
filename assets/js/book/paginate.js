// Pure pagination for Vvell book-mode. No DOM, no globals — height
// measurement and block-splitting are injected, so this is unit-testable in
// plain Node while the browser supplies real layout measurement.

// Group ordered `blocks` into leaves. A block that fits joins the current
// leaf (starting a new one first if it would overflow). A block taller than a
// whole leaf is handed to `split` and its parts are packed like normal blocks.
export function paginate(blocks, opts) {
  const { measure, limit, split } = opts;
  const fits = (items) => measure(items) <= limit;
  const leaves = [];
  let current = [];

  const flush = () => { if (current.length) { leaves.push(current); current = []; } };
  const place = (item) => {
    if (current.length && !fits(current.concat([item]))) flush();
    current.push(item);
  };

  for (const block of blocks) {
    if (fits([block])) {
      place(block);
    } else {
      const parts = split(block, fits);
      // Each part is assumed to already fit `limit` on its own — the caller
      // guarantees this (a single text token can't exceed leaf height), so an
      // unsplittable over-limit part is unreachable for prose.
      for (const part of parts) place(part);
    }
  }
  flush();
  return leaves;
}

// Greedily group tokens into chunks, each the largest leading run for which
// `fits(chunk)` holds. Guarantees forward progress: a lone token that never
// fits still gets its own chunk.
export function packWords(tokens, fits) {
  const chunks = [];
  let chunk = [];
  for (const tok of tokens) {
    const next = chunk.concat([tok]);
    if (chunk.length && !fits(next)) {
      chunks.push(chunk);
      chunk = [tok];
    } else {
      chunk = next;
    }
  }
  if (chunk.length) chunks.push(chunk);
  return chunks;
}
