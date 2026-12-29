/** Icon CDN helpers shared by the service cards, tech stack and architecture diagram. */

// Pinned: "latest" renames files from time to time, which left the AWS icon broken.
export function devicon(path: string) {
  return `https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${path}`;
}

export function simpleIcon(slug: string, hex?: string) {
  return `https://cdn.simpleicons.org/${slug}${hex ? `/${hex}` : ""}`;
}

/**
 * Japanese motifs from ICOOON MONO (https://icooon-mono.com/license/): free for commercial use
 * without credit, but not to be redistributed as icons or hotlinked, so they are served from here.
 */
export function japanIcon(name: string) {
  return `/icons/japan/${name}.svg`;
}

export type TechItem = {
  name: string;
  src?: string;
  /** OpenAI's mark ships colorless from third-party CDNs, so it is drawn inline instead. */
  isOpenAI?: boolean;
  /** Wordmark logos that need a wider box. */
  wide?: boolean;
};
