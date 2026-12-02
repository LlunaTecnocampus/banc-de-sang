import { useState, type ChangeEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ImagePlus, Save } from "lucide-react";
import { toast } from "sonner";
import { AppHeader, BackLink } from "./shared";
import { useCampaigns } from "./store";
import { Button } from "@/components/ui/button";
import { emptyCampaign, type Campaign } from "@/lib/campaigns";

const acceptedTypes = ["image/jpeg", "image/png", "image/webp"];

export function CampaignForm({ existing }: { existing?: Campaign }) {
  const { ready, user, role, company, organizations, save } = useCampaigns();
  const navigate = useNavigate();
  const [form, setForm] = useState<
    Omit<Campaign, "id" | "slug" | "rewardSlug" | "organizationId">
  >(existing ? { ...existing } : { ...emptyCampaign, company });
  const [organizationId, setOrganizationId] = useState<number | undefined>(
    existing?.organizationId ?? user?.organizationId,
  );
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState(existing?.image || "");
  const [logoPreview, setLogoPreview] = useState(existing?.logo || "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  if (!ready) return <div className="loading-page">Carregant…</div>;
  if (!user)
    return (
      <>
        <AppHeader />
        <main className="workspace">
          <h1>Inicia sessió per continuar</h1>
          <Button variant="bst" asChild>
            <a href="/login">Inicia sessió</a>
          </Button>
        </main>
      </>
    );

  const update = (key: keyof typeof form, value: string) =>
    setForm((previous) => ({ ...previous, [key]: value }));
  function input(
    key: keyof typeof form,
    label: string,
    placeholder = "",
    type = "text",
    required = false,
  ) {
    return (
      <div className="field">
        <label>
          {label}
          <input
            type={type}
            value={form[key] as string}
            placeholder={placeholder}
            required={required}
            onChange={(e) => update(key, e.target.value)}
          />
        </label>
      </div>
    );
  }
  function area(
    key: "description" | "text" | "reward",
    label: string,
    placeholder = "",
    rows = 3,
  ) {
    return (
      <div className="field">
        <label>
          {label}
          <textarea
            rows={rows}
            value={form[key]}
            placeholder={placeholder}
            onChange={(e) => update(key, e.target.value)}
          />
        </label>
      </div>
    );
  }
  function pickFile(
    event: ChangeEvent<HTMLInputElement>,
    kind: "cover" | "logo",
  ) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    if (!acceptedTypes.includes(selected.type)) {
      toast.error("Selecciona una imatge JPEG, PNG o WebP.");
      event.target.value = "";
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      toast.error("La imatge ha de ser inferior a 5 MB.");
      event.target.value = "";
      return;
    }
    const preview = URL.createObjectURL(selected);
    if (kind === "cover") {
      setCoverFile(selected);
      setCoverPreview(preview);
    } else {
      setLogoFile(selected);
      setLogoPreview(preview);
    }
  }
  function fileField(kind: "cover" | "logo", label: string, preview: string) {
    return (
      <div className="field">
        <label>{label}</label>
        <div className="file-input">
          <ImagePlus size={20} className="text-primary" />
          {preview && <img src={preview} alt={label} />}
          <input
            aria-label={label}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => pickFile(e, kind)}
          />
        </div>
      </div>
    );
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!form.start || !form.end) {
      setError("Indica les dates d’inici i de finalització.");
      return;
    }
    if (!form.name.trim() || !form.description.trim()) {
      setError("Indica el nom i la descripció de la campanya.");
      return;
    }
    if (form.end < form.start) {
      setError(
        "La data de finalització ha de ser posterior a la data d’inici.",
      );
      return;
    }
    if (role === "admin" && !organizationId) {
      setError("Selecciona una organització per a la campanya.");
      return;
    }
    setSaving(true);
    try {
      const draft: Campaign = {
        ...form,
        id: existing?.id || "",
        slug: existing?.slug || "",
        rewardSlug: existing?.rewardSlug || "",
        organizationId:
          existing?.organizationId ||
          organizationId ||
          user?.organizationId ||
          0,
        company:
          role === "empresa"
            ? company
            : organizations.find((org) => org.id === organizationId)?.name ||
              form.company,
      };
      const saved = await save(draft, {
        organizationId: draft.organizationId,
        cover: coverFile,
        logo: logoFile,
      });
      toast.success(existing ? "Canvis desats" : "Campanya creada");
      void navigate({
        to: existing ? "/campanyes/$id" : "/campanyes",
        ...(existing ? { params: { id: saved.id } } : {}),
      });
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "No s’ha pogut desar la campanya.";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <AppHeader />
      <main className="workspace">
        <BackLink />
        <div className="page-heading">
          <h1>{existing ? "Editar campanya" : "Crear campanya"}</h1>
        </div>
        <p className="page-subtitle">
          Defineix la col·laboració amb l’empresa i prepara el contingut de la
          campanya.
        </p>
        <form onSubmit={(event) => void submit(event)}>
          <div className="form-layout">
            <section className="form-panel">
              <h2>Informació de la campanya</h2>
              <div className="form-panel-content">
                {input(
                  "name",
                  "Nom de la campanya *",
                  "Ex.: Batecs Solidaris",
                  "text",
                  true,
                )}
                {role === "admin" ? (
                  <div className="field">
                    <label>
                      Empresa col·laboradora *
                      <select
                        required
                        disabled={Boolean(existing)}
                        value={organizationId || ""}
                        onChange={(event) => {
                          const id = Number(event.target.value);
                          setOrganizationId(id || undefined);
                          const org = organizations.find(
                            (item) => item.id === id,
                          );
                          if (org)
                            setForm((previous) => ({
                              ...previous,
                              company: org.name,
                              logo: org.logoUrl || "",
                            }));
                        }}
                      >
                        <option value="">Selecciona una organització</option>
                        {organizations.map((org) => (
                          <option key={org.id} value={org.id}>
                            {org.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    {existing && (
                      <p className="form-help">
                        L’organització de la campanya no es pot canviar.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="field">
                    <label>
                      Empresa col·laboradora
                      <input value={company} disabled readOnly />
                    </label>
                  </div>
                )}
                <div className="form-grid">
                  {input("start", "Data d’inici *", "", "date", true)}
                  {input("end", "Data de finalització *", "", "date", true)}
                </div>
                {area(
                  "description",
                  "Descripció de la campanya *",
                  "Explica l’objectiu de la campanya i en què consisteix la col·laboració.",
                  6,
                )}
                <p className="form-help">
                  Les dates de campanya es desen com les dates de validesa de
                  l’oferta.
                </p>
              </div>
            </section>
            <div className="form-side">
              <section className="form-panel">
                <h2>Pàgina landing</h2>
                <div className="form-panel-content">
                  {input(
                    "title",
                    "Títol de la pàgina",
                    "Ex.: Junts, donem vida",
                  )}
                  {area(
                    "text",
                    "Text informatiu",
                    "Escriu el missatge que veuran les persones que obrin l’enllaç.",
                  )}
                  {fileField("cover", "Imatge de la campanya", coverPreview)}
                  {fileField("logo", "Logotip de l’empresa", logoPreview)}
                  <p className="form-help">
                    L’enllaç de reserva no està disponible al contracte actual
                    del servidor.
                  </p>
                </div>
              </section>
              <section className="form-panel">
                <h2>Recompensa</h2>
                <div className="form-panel-content">
                  {input("thanks", "Títol de la recompensa", "Moltes gràcies")}
                  {area(
                    "reward",
                    "Descripció de la recompensa",
                    "Explica la recompensa per la col·laboració.",
                  )}
                  {input(
                    "offer",
                    "Enllaç per reclamar l’oferta (opcional)",
                    "https://...",
                    "url",
                  )}
                  <p className="form-help">
                    Deixa’l buit si la recompensa es bescanvia presencialment.
                    En desar, el camp quedarà sense enllaç extern.
                  </p>
                </div>
              </section>
            </div>
          </div>
          {error && (
            <p role="alert" className="form-errors">
              {error}
            </p>
          )}
          <footer className="form-actions">
            <div>
              <p className="form-help">
                {existing
                  ? "Els canvis es desaran al servidor."
                  : "La campanya es crearà pendent de validació."}
              </p>
              <p className="form-help">Els camps amb * són obligatoris.</p>
            </div>
            <div>
              <Button
                type="button"
                variant="bstOutline"
                onClick={() => void navigate({ to: "/campanyes" })}
              >
                Cancel·lar
              </Button>
              <Button variant="bst" type="submit" disabled={saving}>
                {existing && <Save size={16} />}{" "}
                {saving
                  ? "Desant…"
                  : existing
                    ? "Desar canvis"
                    : "Crear campanya"}
              </Button>
            </div>
          </footer>
        </form>
      </main>
    </>
  );
}
