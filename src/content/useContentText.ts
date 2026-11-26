import { useMessages } from "next-intl";
import { useMemo } from "react";

/**
 * Project copy (headers, captions, text blocks) lives in English in projects.ts; each locale's
 * messages/<locale>.json has a `content` list of [english, translation] pairs (a list, because next-intl
 * forbids "." in object keys and the captions contain full stops). Missing → English.
 */
export function useContentText() {
  const messages = useMessages() as { content?: [string, string][] };
  const dict = useMemo(() => new Map(messages.content ?? []), [messages.content]);
  return (english: string) => dict.get(english) ?? english;
}
