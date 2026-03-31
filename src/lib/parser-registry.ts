import type { FileKind, StructuredTextFormat } from "./utils";

export type ParserContext = {
  file: File;
  kind: FileKind;
  structuredFormat: StructuredTextFormat | null;
};

export type ParserHandler<T> = (context: ParserContext) => Promise<T>;

export type ParserRouteMatch = {
  kinds?: FileKind[];
  extensions?: string[];
  mimePrefixes?: string[];
  mimeIncludes?: string[];
};

export type ParserRoute<T> = {
  id: string;
  parser: T;
  priority?: number;
  match?: ParserRouteMatch;
};

export type ParserResolveQuery = {
  fileName: string;
  mimeType: string;
  kind: FileKind;
};

function getFileExtension(fileName: string): string {
  const normalized = fileName.trim().toLowerCase();
  const index = normalized.lastIndexOf(".");
  return index >= 0 ? normalized.slice(index + 1) : "";
}

function hasAnyMatchConstraint(match: ParserRouteMatch): boolean {
  return Boolean(
    (match.kinds && match.kinds.length) ||
      (match.extensions && match.extensions.length) ||
      (match.mimePrefixes && match.mimePrefixes.length) ||
      (match.mimeIncludes && match.mimeIncludes.length),
  );
}

function routeMatches(route: ParserRoute<unknown>, query: ParserResolveQuery): boolean {
  const match = route.match;
  if (!match) {
    return true;
  }

  // Explicit empty constraint object is considered invalid and should not match.
  if (!hasAnyMatchConstraint(match)) {
    return false;
  }

  const extension = getFileExtension(query.fileName);
  const mime = query.mimeType.toLowerCase();

  if (match.kinds && match.kinds.length > 0 && !match.kinds.includes(query.kind)) {
    return false;
  }

  if (match.extensions && match.extensions.length > 0) {
    const normalizedExtensions = match.extensions.map((item) => item.toLowerCase());
    if (!normalizedExtensions.includes(extension)) {
      return false;
    }
  }

  if (match.mimePrefixes && match.mimePrefixes.length > 0) {
    const normalizedPrefixes = match.mimePrefixes.map((item) => item.toLowerCase());
    if (!normalizedPrefixes.some((prefix) => mime.startsWith(prefix))) {
      return false;
    }
  }

  if (match.mimeIncludes && match.mimeIncludes.length > 0) {
    const normalizedIncludes = match.mimeIncludes.map((item) => item.toLowerCase());
    if (!normalizedIncludes.some((fragment) => mime.includes(fragment))) {
      return false;
    }
  }

  return true;
}

export class ParserRegistry<T> {
  private readonly handlers = new Map<FileKind, ParserHandler<T>>();
  private readonly routes = new Map<string, ParserRoute<T>>();

  register(kind: FileKind, handler: ParserHandler<T>): this;
  register(route: ParserRoute<T>): this;
  register(kindOrRoute: FileKind | ParserRoute<T>, handler?: ParserHandler<T>): this {
    if (typeof kindOrRoute === "string") {
      if (!handler) {
        throw new Error("register(kind, handler) requires a handler");
      }
      this.handlers.set(kindOrRoute, handler);
      return this;
    }

    this.routes.set(kindOrRoute.id, { ...kindOrRoute });
    return this;
  }

  resolve(kind: FileKind): ParserHandler<T> | undefined;
  resolve(query: ParserResolveQuery): ParserRoute<T> | null;
  resolve(kindOrQuery: FileKind | ParserResolveQuery): ParserHandler<T> | ParserRoute<T> | null | undefined {
    if (typeof kindOrQuery === "string") {
      return this.handlers.get(kindOrQuery);
    }

    const query = kindOrQuery;
    let bestRoute: ParserRoute<T> | null = null;

    for (const route of this.routes.values()) {
      if (!routeMatches(route, query)) {
        continue;
      }

      if (!bestRoute || (route.priority ?? 0) > (bestRoute.priority ?? 0)) {
        bestRoute = route;
      }
    }

    return bestRoute;
  }

  list(): ParserRoute<T>[] {
    return [...this.routes.values()].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
  }

  unregister(id: string): this {
    this.routes.delete(id);
    return this;
  }

  async dispatch(context: ParserContext, fallback: ParserHandler<T>): Promise<T> {
    const handler = this.resolve(context.kind) ?? fallback;
    return handler(context);
  }
}
