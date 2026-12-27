import { COMPANY } from "@/lib/company";

/**
 * The three members shown on /about. Wording (role, duties) lives in the dictionaries under `team.members`.
 *
 * Portraits live in public/team/ as square cards that already include the name overlay.
 * The group photo is 16:9. While a path is null the card shows the member's initial instead,
 * and the group photo is not shown at all.
 */
export const TEAM_MEMBERS = [
  { id: "ceo", label: "CEO", name: COMPANY.representative, photo: "/team/ceo.png" as string | null },
  { id: "cto", label: "CTO", name: "水藤 飛来", photo: "/team/cto.png" as string | null },
  { id: "designer", label: "Designer", name: "村上 晴香", photo: "/team/designer.png" as string | null },
] as const;

export const TEAM_GROUP_PHOTO: string | null = null;
