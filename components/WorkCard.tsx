import SitePreviewImage from "@/components/SitePreviewImage";
import type { PortfolioSite } from "@/lib/portfolio/types";
import { getSiteName } from "@/lib/portfolio/utils";

type Props = {
  site: PortfolioSite;
  categoryLabel: string;
  stacks: string[];
};

/** One delivered site: a rounded preview with its name and stack set beneath. */
export default function WorkCard({ site, categoryLabel, stacks }: Props) {
  return (
    <a href={`/go/${site.id}`} target="_blank" rel="noopener noreferrer" className="group block rounded-card">
      <SitePreviewImage url={site.url} imageUrl={site.image_url} categoryLabel={categoryLabel} />
      <p className="mt-3.5 truncate text-[0.9375rem] font-medium text-sumi">{getSiteName(site.url)}</p>
      <p className="mt-0.5 text-[0.8125rem] leading-relaxed text-muted">{stacks.join(" / ")}</p>
    </a>
  );
}
