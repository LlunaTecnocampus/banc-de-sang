import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import {
  ApiError,
  authApi,
  campaignApi,
  fileApi,
  getToken,
  organizationApi,
  setToken,
  type AuthUser,
  type CampaignRequest,
  type OrganizationDto,
} from "@/lib/api";
import {
  rewardSlugFromCampaignName,
  toCampaign,
  type Campaign,
  type Role,
} from "@/lib/campaigns";

interface CampaignFiles {
  organizationId?: number;
  cover?: File | null;
  logo?: File | null;
}

interface CampaignContext {
  rows: Campaign[];
  organizations: OrganizationDto[];
  ready: boolean;
  user: AuthUser | null;
  role: Role;
  company: string;
  login: (email: string, password: string) => Promise<void>;
  register: (input: Parameters<typeof authApi.register>[0]) => Promise<void>;
  logout: () => Promise<void>;
  save: (campaign: Campaign, files?: CampaignFiles) => Promise<Campaign>;
  reviewCampaign: (
    id: string,
    status: "ACTIVE" | "DENIED",
    comment: string,
  ) => Promise<void>;
  deleteCampaign: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const Context = createContext<CampaignContext | null>(null);

export function CampaignProvider({ children }: { children: ReactNode }) {
  const [rows, setRows] = useState<Campaign[]>([]);
  const [organizations, setOrganizations] = useState<OrganizationDto[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setRows([]);
      setOrganizations([]);
      return;
    }
    const [campaignDtos, organizationDtos] = await Promise.all([
      campaignApi.list(),
      organizationApi.list(),
    ]);
    setOrganizations(organizationDtos);
    const organizationById = new Map(
      organizationDtos.map((org) => [org.id, org]),
    );
    setRows(
      campaignDtos.map((campaign) =>
        toCampaign(campaign, organizationById.get(campaign.organizationId)),
      ),
    );
  }, []);

  const acceptAuth = useCallback(
    async (auth: { token: string; user: AuthUser }) => {
      setToken(auth.token);
      setUser(auth.user);
      await refresh();
    },
    [refresh],
  );

  useEffect(() => {
    let active = true;
    const onUnauthorized = () => {
      setUser(null);
      setRows([]);
      setOrganizations([]);
      setReady(true);
    };
    window.addEventListener("bst:unauthorized", onUnauthorized);
    async function initialize() {
      try {
        if (getToken()) {
          const currentUser = await authApi.me();
          if (!active) return;
          setUser(currentUser);
          await refresh();
        }
      } catch (error) {
        setToken(null);
        if (error instanceof ApiError && error.status !== 401) {
          toast.error(error.message);
        }
      } finally {
        if (active) setReady(true);
      }
    }
    void initialize();
    return () => {
      active = false;
      window.removeEventListener("bst:unauthorized", onUnauthorized);
    };
  }, [refresh]);

  const login = useCallback(
    async (email: string, password: string) => {
      const auth = await authApi.login(email, password);
      await acceptAuth(auth);
    },
    [acceptAuth],
  );

  const register = useCallback(
    async (input: Parameters<typeof authApi.register>[0]) => {
      const auth = await authApi.register(input);
      await acceptAuth(auth);
    },
    [acceptAuth],
  );

  const logout = useCallback(async () => {
    try {
      if (getToken()) await authApi.logout();
    } catch {
      // Stateless tokens are invalidated by discarding them in the browser.
    } finally {
      setToken(null);
      setUser(null);
      setRows([]);
      setOrganizations([]);
    }
  }, []);

  const save = useCallback(
    async (campaign: Campaign, files: CampaignFiles = {}) => {
      const request: CampaignRequest = {
        name: campaign.name.trim(),
        description: campaign.description.trim(),
        campaignLanding: {
          ...(campaign.slug ? { slug: campaign.slug } : {}),
          title: campaign.title.trim() || campaign.name.trim(),
          body: campaign.text.trim() || campaign.description.trim(),
        },
        offer: {
          description:
            campaign.reward.trim() ||
            campaign.thanks.trim() ||
            "Gràcies per participar",
          validFrom: `${campaign.start}T00:00:00Z`,
          validUntil: `${campaign.end}T23:59:59.999Z`,
          externalOfferUrl: campaign.offer.trim() || null,
        },
        rewardLanding: {
          slug: rewardSlugFromCampaignName(campaign.name),
          title: campaign.thanks.trim() || "Moltes gràcies",
          body:
            campaign.reward.trim() ||
            campaign.thanks.trim() ||
            "Gràcies per participar",
        },
      };
      const saved = campaign.id
        ? await campaignApi.update(campaign.id, request)
        : await campaignApi.create(
            request,
            user?.role === "BST_REVIEWER" ? files.organizationId : undefined,
          );
      const organizationId = files.organizationId ?? saved.organizationId;
      try {
        if (files.cover)
          await fileApi.uploadCover(String(saved.id), files.cover);
        if (files.logo && organizationId)
          await fileApi.uploadLogo(organizationId, files.logo);
      } finally {
        await refresh();
      }
      const organization = organizations.find(
        (org) => org.id === organizationId,
      );
      return toCampaign(saved, organization);
    },
    [organizations, refresh, user],
  );

  const reviewCampaign = useCallback(
    async (id: string, status: "ACTIVE" | "DENIED", comment: string) => {
      await campaignApi.review(id, status, comment);
      await refresh();
    },
    [refresh],
  );

  const deleteCampaign = useCallback(
    async (id: string) => {
      await campaignApi.remove(id);
      await refresh();
    },
    [refresh],
  );

  const value = useMemo<CampaignContext>(
    () => ({
      rows,
      organizations,
      ready,
      user,
      role: user?.role === "BST_REVIEWER" ? "admin" : "empresa",
      company: user?.organizationName || "",
      login,
      register,
      logout,
      save,
      reviewCampaign,
      deleteCampaign,
      refresh,
    }),
    [
      rows,
      organizations,
      ready,
      user,
      login,
      register,
      logout,
      save,
      reviewCampaign,
      deleteCampaign,
      refresh,
    ],
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useCampaigns() {
  const value = useContext(Context);
  if (!value) throw new Error("CampaignProvider is required");
  return value;
}
