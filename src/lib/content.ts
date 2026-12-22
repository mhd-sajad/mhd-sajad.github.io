import { type CollectionEntry, type CollectionKey, getCollection } from 'astro:content';

/** Reads a collection that holds exactly one file, and fails the build if it is missing. */
export async function getOnly<C extends CollectionKey>(collection: C): Promise<CollectionEntry<C>> {
  const [entry, ...rest] = await getCollection(collection);
  if (!entry || rest.length > 0) {
    throw new Error(`Expected exactly one file for "${collection}" in src/content.`);
  }
  return entry;
}
