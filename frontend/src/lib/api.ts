export const API_URL = (
  import.meta.env["VITE_API_URL"] || "http://localhost:8080"
).replace(/\/$/, "");

const TOKEN_KEY = "bst-auth-token";

export function getToken() {
  return typeof window === "undefined"
    ? null
    : window.sessionStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) window.sessionStorage.setItem(TOKEN_KEY, token);
  else window.sessionStorage.removeItem(TOKEN_KEY);
}

export function apiAssetUrl(path: string | null | undefined) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }
  headers.set("Accept", "application/json");

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError(
      "No s’ha pogut connectar amb el servidor. Comprova la connexió i torna-ho a provar.",
      0,
    );
  }

  if (!response.ok) {
    let payload:
      | { message?: string; validationErrors?: Record<string, string> }
      | undefined;
    try {
      payload = await response.json();
    } catch {
      // The API may return an empty or non-JSON error response.
    }
    if (response.status === 401 && typeof window !== "undefined") {
      setToken(null);
      window.dispatchEvent(new Event("bst:unauthorized"));
    }
    const validationMessage = payload?.validationErrors
      ? Object.values(payload.validationErrors).join(" ")
      : "";
    throw new ApiError(
      payload?.message ||
        validationMessage ||
        `Error del servidor (${response.status}).`,
      response.status,
      payload,
    );
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export interface AuthUser {
  id: number;
  organizationId: number;
  email: string;
  displayName: string;
  role: "PARTNER_USER" | "BST_REVIEWER";
  organizationName: string;
}

export interface OrganizationDto {
  id: number;
  name: string;
  legalName: string | null;
  logoUrl: string | null;
}

export interface LandingDto {
  id: number;
  slug: string;
  title: string;
  body: string;
  coverUrl: string | null;
}

export interface CampaignDto {
  id: number;
  name: string;
  description: string;
  status: "PENDING" | "ACTIVE" | "DENIED";
  organizationId: number;
  organizationName: string;
  createdByUserId: number;
  reviewedByUserId: number | null;
  reviewComment: string | null;
  createdAt: string;
  updatedAt: string;
  campaignLanding: LandingDto;
  offer: {
    id: number;
    description: string;
    validFrom: string;
    validUntil: string;
    externalOfferUrl: string | null;
    available: boolean;
    rewardLanding: LandingDto;
  };
}

export interface CampaignRequest {
  name: string;
  description: string;
  campaignLanding: { slug?: string; title: string; body: string };
  offer: {
    description: string;
    validFrom: string;
    validUntil: string;
    externalOfferUrl: string | null;
  };
  rewardLanding: { slug?: string; title: string; body: string };
}

export interface PublicCampaignDto {
  slug: string;
  title: string;
  body: string;
  coverUrl: string | null;
  organization: OrganizationDto;
  campaign: CampaignDto;
}

export interface PublicRewardDto {
  slug: string;
  title: string;
  body: string;
  campaignName: string;
  organization: OrganizationDto;
  externalOfferUrl: string | null;
  validFrom: string;
  validUntil: string;
  available: boolean;
}

export interface StatisticsDto {
  campaignId: number;
  campaignLandingVisits: number;
  rewardLandingVisits: number;
  dailyVisits: {
    date: string;
    campaignLandingVisits: number;
    rewardLandingVisits: number;
  }[];
}

export const authApi = {
  login: (email: string, password: string) =>
    apiRequest<{ token: string; tokenType: string; user: AuthUser }>(
      "/api/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      },
    ),
  register: (input: {
    email: string;
    password: string;
    displayName: string;
    organizationType: string;
    organizationName: string;
    legalName: string;
  }) =>
    apiRequest<{ token: string; tokenType: string; user: AuthUser }>(
      "/api/auth/register",
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    ),
  me: () => apiRequest<AuthUser>("/api/auth/me"),
  logout: () => apiRequest<void>("/api/auth/logout", { method: "POST" }),
};

export const campaignApi = {
  list: () => apiRequest<CampaignDto[]>("/api/campaigns"),
  get: (id: string) =>
    apiRequest<CampaignDto>(`/api/campaigns/${encodeURIComponent(id)}`),
  create: (request: CampaignRequest, organizationId?: number) =>
    apiRequest<CampaignDto>(
      `/api/campaigns${organizationId ? `?organizationId=${organizationId}` : ""}`,
      {
        method: "POST",
        body: JSON.stringify(request),
      },
    ),
  update: (id: string, request: CampaignRequest) =>
    apiRequest<CampaignDto>(`/api/campaigns/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(request),
    }),
  remove: (id: string) =>
    apiRequest<void>(`/api/campaigns/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
  review: (id: string, status: "ACTIVE" | "DENIED", comment: string) =>
    apiRequest<CampaignDto>(`/api/campaigns/${encodeURIComponent(id)}/review`, {
      method: "PATCH",
      body: JSON.stringify({ status, comment }),
    }),
  statistics: (id: string) =>
    apiRequest<StatisticsDto>(
      `/api/campaigns/${encodeURIComponent(id)}/statistics`,
    ),
};

export const organizationApi = {
  list: () => apiRequest<OrganizationDto[]>("/api/organizations"),
};

export const landingApi = {
  campaign: (slug: string) =>
    apiRequest<PublicCampaignDto>(
      `/api/public/campaigns/${encodeURIComponent(slug)}`,
    ),
  reward: (slug: string) =>
    apiRequest<PublicRewardDto>(
      `/api/public/rewards/${encodeURIComponent(slug)}`,
    ),
};

export const fileApi = {
  uploadLogo: (organizationId: number, file: File) => {
    const body = new FormData();
    body.append("file", file);
    return apiRequest<{ key: string; url: string }>(
      `/api/files/organizations/${organizationId}/logo`,
      {
        method: "POST",
        body,
      },
    );
  },
  uploadCover: (campaignId: string, file: File) => {
    const body = new FormData();
    body.append("file", file);
    return apiRequest<{ key: string; url: string }>(
      `/api/files/campaigns/${campaignId}/cover`,
      {
        method: "POST",
        body,
      },
    );
  },
};
