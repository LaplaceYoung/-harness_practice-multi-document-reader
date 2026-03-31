export type SearchableDocument = {
  id: string;
  title: string;
  text: string;
};

export type SearchHit = {
  docId: string;
  start: number;
  end: number;
  match: string;
  snippet: string;
};

export type SearchDocResult = {
  docId: string;
  title: string;
  hitCount: number;
  score: number;
  hits: SearchHit[];
};

type IndexedDocument = SearchableDocument & {
  order: number;
  normalizedText: string;
};

export type SearchIndex = {
  documents: IndexedDocument[];
};

type QueryMode = {
  phrase: string | null;
  terms: string[];
};

export function buildIndex(documents: SearchableDocument[]): SearchIndex {
  return {
    documents: documents.map((doc, order) => ({
      ...doc,
      order,
      normalizedText: doc.text.toLocaleLowerCase(),
    })),
  };
}

function parseQuery(query: string): QueryMode {
  const trimmed = query.trim();
  if (!trimmed) {
    return { phrase: null, terms: [] };
  }

  const quoted = trimmed.match(/^"([\s\S]+)"$/);
  if (quoted && quoted[1].trim()) {
    return {
      phrase: quoted[1].toLocaleLowerCase(),
      terms: [],
    };
  }

  const terms = trimmed
    .toLocaleLowerCase()
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  return {
    phrase: null,
    terms,
  };
}

function collectMatches(haystack: string, needle: string): Array<{ start: number; end: number }> {
  if (!needle) {
    return [];
  }

  const matches: Array<{ start: number; end: number }> = [];
  let position = 0;

  while (position < haystack.length) {
    const start = haystack.indexOf(needle, position);
    if (start === -1) {
      break;
    }

    const end = start + needle.length;
    matches.push({ start, end });
    position = end;
  }

  return matches;
}

function buildSnippet(text: string, start: number, end: number, contextWindow: number): string {
  const from = Math.max(0, start - contextWindow);
  const to = Math.min(text.length, end + contextWindow);

  const prefix = from > 0 ? "…" : "";
  const suffix = to < text.length ? "…" : "";

  return `${prefix}${text.slice(from, to)}${suffix}`;
}

function searchDocument(doc: IndexedDocument, query: QueryMode, contextWindow: number): SearchDocResult | null {
  const ranges: Array<{ start: number; end: number }> = [];

  if (query.phrase) {
    ranges.push(...collectMatches(doc.normalizedText, query.phrase));
  } else {
    for (const term of query.terms) {
      ranges.push(...collectMatches(doc.normalizedText, term));
    }
  }

  if (!ranges.length) {
    return null;
  }

  ranges.sort((a, b) => a.start - b.start || a.end - b.end);

  const deduped: Array<{ start: number; end: number }> = [];
  for (const range of ranges) {
    const previous = deduped[deduped.length - 1];
    if (previous && previous.start === range.start && previous.end === range.end) {
      continue;
    }

    deduped.push(range);
  }

  const hits: SearchHit[] = deduped.map((range) => ({
    docId: doc.id,
    start: range.start,
    end: range.end,
    match: doc.text.slice(range.start, range.end),
    snippet: buildSnippet(doc.text, range.start, range.end, contextWindow),
  }));

  return {
    docId: doc.id,
    title: doc.title,
    hitCount: hits.length,
    score: hits.length,
    hits,
  };
}

function sortResults(results: Array<SearchDocResult & { order: number }>): SearchDocResult[] {
  return results
    .sort((a, b) => {
      if (b.hitCount !== a.hitCount) {
        return b.hitCount - a.hitCount;
      }

      return b.order - a.order;
    })
    .map((item) => {
      const { order, ...result } = item;
      void order;
      return result;
    });
}

export function searchAll(index: SearchIndex, query: string, contextWindow = 40): SearchDocResult[] {
  const parsed = parseQuery(query);
  if (!parsed.phrase && !parsed.terms.length) {
    return [];
  }

  const found: Array<SearchDocResult & { order: number }> = [];

  for (const doc of index.documents) {
    const result = searchDocument(doc, parsed, contextWindow);
    if (!result) {
      continue;
    }

    found.push({ ...result, order: doc.order });
  }

  return sortResults(found);
}

export function searchInDoc(index: SearchIndex, docId: string, query: string, contextWindow = 40): SearchDocResult | null {
  const parsed = parseQuery(query);
  if (!parsed.phrase && !parsed.terms.length) {
    return null;
  }

  const doc = index.documents.find((item) => item.id === docId);
  if (!doc) {
    return null;
  }

  return searchDocument(doc, parsed, contextWindow);
}

export function nextHit(result: SearchDocResult, currentIndex: number): SearchHit | null {
  if (!result.hits.length) {
    return null;
  }

  const nextIndex = (currentIndex + 1 + result.hits.length) % result.hits.length;
  return result.hits[nextIndex];
}

export function prevHit(result: SearchDocResult, currentIndex: number): SearchHit | null {
  if (!result.hits.length) {
    return null;
  }

  const prevIndex = (currentIndex - 1 + result.hits.length) % result.hits.length;
  return result.hits[prevIndex];
}
