import type {
  CampaignDto,
  OrganizationDto,
  PublicCampaignDto,
  PublicRewardDto,
} from "./api";
import { apiAssetUrl } from "./api";

export type Validation = "Pendent" | "Acceptada" | "Denegada";
export type Role = "admin" | "empresa";

export interface Campaign {
  id: string;
  slug: string;
  rewardSlug: string;
  organizationId: number;
  name: string;
  company: string;
  start: string;
  end: string;
  description: string;
  title: string;
  text: string;
  image: string;
  logo: string;
  booking: string;
  thanks: string;
  reward: string;
  offer: string;
  validation: Validation;
  reviewComment: string;
}

export const emptyCampaign: Omit<
  Campaign,
  "id" | "slug" | "rewardSlug" | "organizationId"
> = {
  name: "",
  company: "",
  start: "",
  end: "",
  description: "",
  title: "",
  text: "",
  image: "",
  logo: "",
  booking: "",
  thanks: "Moltes gràcies",
  reward: "",
  offer: "",
  validation: "Pendent",
  reviewComment: "",
};

export function toCampaign(
  dto: CampaignDto,
  organization?: OrganizationDto,
): Campaign {
  const validation: Validation =
    dto.status === "ACTIVE"
      ? "Acceptada"
      : dto.status === "DENIED"
        ? "Denegada"
        : "Pendent";
  return {
    id: String(dto.id),
    slug: dto.campaignLanding.slug,
    rewardSlug: dto.offer.rewardLanding.slug,
    organizationId: dto.organizationId,
    name: dto.name,
    company: dto.organizationName,
    start: dto.offer.validFrom.slice(0, 10),
    end: dto.offer.validUntil.slice(0, 10),
    description: dto.description,
    title: dto.campaignLanding.title,
    text: dto.campaignLanding.body,
    image: apiAssetUrl(dto.campaignLanding.coverUrl),
    logo: apiAssetUrl(organization?.logoUrl),
    booking: "",
    thanks: dto.offer.rewardLanding.title,
    reward: dto.offer.rewardLanding.body || dto.offer.description,
    offer: dto.offer.externalOfferUrl || "",
    validation,
    reviewComment: dto.reviewComment || "",
  };
}

export function toPublicCampaign(
  dto: PublicCampaignDto,
  organization?: OrganizationDto,
): Campaign {
  const campaign = toCampaign(dto.campaign, organization || dto.organization);
  return {
    ...campaign,
    title: dto.title,
    text: dto.body,
    image: apiAssetUrl(dto.coverUrl),
    logo: apiAssetUrl((organization || dto.organization).logoUrl),
  };
}

export function toPublicReward(dto: PublicRewardDto): Campaign {
  return {
    ...emptyCampaign,
    id: "",
    slug: "",
    rewardSlug: dto.slug,
    organizationId: 0,
    name: dto.campaignName,
    company: dto.organization.name,
    logo: apiAssetUrl(dto.organization.logoUrl),
    title: "",
    thanks: dto.title,
    reward: dto.body,
    offer: dto.externalOfferUrl || "",
    start: dto.validFrom.slice(0, 10),
    end: dto.validUntil.slice(0, 10),
    booking: "",
    validation: "Acceptada",
    reviewComment: "",
  };
}

export function rewardSlugFromCampaignName(name: string) {
  return name
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function visibleCampaigns(
  rows: Campaign[],
  _role: Role,
  _company: string,
  query = "",
) {
  const normalizedQuery = query.toLocaleLowerCase();
  return rows.filter((c) =>
    `${c.name} ${c.company}`.toLocaleLowerCase().includes(normalizedQuery),
  );
}

export function status(
  c: Campaign,
  today = new Date().toISOString().slice(0, 10),
) {
  if (c.validation === "Pendent") return "Pendent de validació";
  if (c.validation === "Denegada") return "Campanya cancel·lada";
  if (c.end && c.end < today) return "Finalitzada";
  if (c.start && c.start > today) return "Programada";
  return "Activa";
}

export function pageHead(
  title: string,
  description = "Plataforma de col·laboració amb empreses del Banc de Sang i Teixits de Catalunya.",
) {
  return {
    meta: [
      { title: `${title} · Banc de Sang i Teixits` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} · Banc de Sang i Teixits` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
