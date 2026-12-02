import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  Copy,
  ExternalLink,
  Pencil,
  Download,
  ScanLine,
  Eye,
  Gift,
  Save,
  Image as ImageIcon,
  Trash2,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AppHeader, BackLink, CompanyLogo } from "@/components/bst/shared";
import { useCampaigns } from "@/components/bst/store";
import { campaignApi } from "@/lib/api";
import { pageHead, status } from "@/lib/campaigns";

export const Route = createFileRoute("/campanyes_/$id")({
  head: () => pageHead("Detall de campanya"),
  component: Detail,
});

function Detail() {
  const { id } = Route.useParams();
  const { rows, ready, user, role, save, reviewCampaign, deleteCampaign } =
    useCampaigns();
  const campaign = rows.find((row) => row.id === id);
  const [qr, setQr] = useState("");
  const [origin, setOrigin] = useState("");
  const [thanks, setThanks] = useState("");
  const [stats, setStats] = useState<Awaited<
    ReturnType<typeof campaignApi.statistics>
  > | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reviewSaving, setReviewSaving] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);
  useEffect(() => {
    if (!campaign?.rewardSlug) return;
    QRCode.toDataURL(
      `${window.location.origin}/reward/${encodeURIComponent(campaign.rewardSlug)}`,
      {
        width: 600,
        margin: 2,
        errorCorrectionLevel: "M",
      },
    )
      .then(setQr)
      .catch(() => toast.error("No s’ha pogut generar el QR."));
  }, [campaign?.rewardSlug]);
  useEffect(() => {
    setThanks(campaign?.thanks || "Moltes gràcies");
  }, [campaign?.thanks]);
  useEffect(() => {
    let active = true;
    setStats(null);
    setStatsLoading(true);
    campaignApi
      .statistics(id)
      .then((value) => {
        if (active) setStats(value);
      })
      .catch((error) => {
        if (active)
          toast.error(
            error instanceof Error
              ? error.message
              : "No s’han pogut carregar les estadístiques.",
          );
      })
      .finally(() => {
        if (active) setStatsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (!ready) return <div className="loading-page">Carregant campanya…</div>;
  if (!user)
    return (
      <>
        <AppHeader />
        <main className="workspace">
          <h1>Inicia sessió per continuar</h1>
          <Button variant="bst" asChild>
            <Link to="/login">Inicia sessió</Link>
          </Button>
        </main>
      </>
    );
  if (!campaign)
    return (
      <>
        <AppHeader />
        <main className="workspace">
          <BackLink />
          <h1>Campanya no trobada</h1>
        </main>
      </>
    );

  const landing = `${origin}/landing/${encodeURIComponent(campaign.slug)}`;
  const rewardLanding = `${origin}/reward/${encodeURIComponent(campaign.rewardSlug)}`;
  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Enllaç copiat");
    } catch {
      toast.error("No s’ha pogut copiar. Selecciona i copia l’enllaç.");
    }
  }
  async function saveThanks() {
    setSaving(true);
    try {
      await save({ ...campaign!, thanks });
      toast.success("Text de la recompensa desat");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No s’han pogut desar els canvis.",
      );
    } finally {
      setSaving(false);
    }
  }
  async function updateStatus(validation: string) {
    if (role !== "admin" || campaign.validation !== "Pendent") return;
    const answer = window.prompt(
      validation === "Acceptada"
        ? "Comentari de validació (opcional)"
        : "Motiu del rebuig (opcional)",
    );
    if (answer === null) return;
    setReviewSaving(true);
    try {
      await reviewCampaign(
        campaign.id,
        validation === "Acceptada" ? "ACTIVE" : "DENIED",
        answer,
      );
      toast.success(
        validation === "Acceptada" ? "Campanya aprovada" : "Campanya rebutjada",
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No s’ha pogut actualitzar l’estat.",
      );
    } finally {
      setReviewSaving(false);
    }
  }
  async function remove() {
    if (
      !window.confirm(
        "Vols eliminar aquesta campanya? Aquesta acció no es pot desfer.",
      )
    )
      return;
    try {
      await deleteCampaign(campaign!.id);
      toast.success("Campanya eliminada");
      window.location.assign("/campanyes");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No s’ha pogut eliminar la campanya.",
      );
    }
  }

  return (
    <>
      <AppHeader />
      <main className="workspace">
        <BackLink />
        <div className="detail-layout">
          <section className="detail-left">
            <div className="detail-name">
              <h1>{campaign.name}</h1>
              <Button
                variant="bstQuiet"
                size="bstIcon"
                title="Editar campanya"
                aria-label="Editar campanya"
                asChild
              >
                <Link to="/campanyes/$id/editar" params={{ id: campaign.id }}>
                  <Pencil size={18} />
                </Link>
              </Button>
            </div>
            <p className="detail-description">{campaign.description}</p>
            <div className="detail-status">
              Estat:{" "}
              <span
                className={`status-pill ${campaign.validation === "Pendent" ? "pending" : campaign.validation === "Denegada" ? "cancelled" : ""}`}
              >
                {status(campaign)}
              </span>
              {role === "admin" && campaign.validation === "Pendent" && (
                <label className="detail-validation">
                  <span>Validació</span>
                  <select
                    className="validation pendent"
                    aria-label={`Validació de ${campaign.name}`}
                    value="Pendent"
                    disabled={reviewSaving}
                    onChange={(event) => void updateStatus(event.target.value)}
                  >
                    <option value="Pendent">Pendent</option>
                    <option value="Acceptada">Acceptada</option>
                    <option value="Denegada">Denegada</option>
                  </select>
                </label>
              )}
              <span className="text-muted-foreground text-xs">
                {campaign.company}
              </span>
            </div>
            {campaign.reviewComment && (
              <aside className="review-comment">
                <strong>Comentari de revisió</strong>
                <p>{campaign.reviewComment}</p>
              </aside>
            )}
            <section className="detail-section">
              <h2>Pàgina landing</h2>
              <p className="detail-label">Enllaç de la campanya</p>
              <div className="link-control">
                <input
                  aria-label="Enllaç de la campanya"
                  value={landing}
                  readOnly
                />
                <Button
                  variant="bst"
                  size="bstIcon"
                  aria-label="Copiar enllaç"
                  title="Copiar enllaç"
                  onClick={() => void copy(landing)}
                >
                  <Copy size={16} />
                </Button>
                <Button
                  variant="bstQuiet"
                  size="bstIcon"
                  aria-label="Obrir landing"
                  title="Obrir landing"
                  asChild
                >
                  <Link to="/landing/$id" params={{ id: campaign.slug }}>
                    <ExternalLink size={18} />
                  </Link>
                </Button>
              </div>
              <div className="media-grid">
                <div>
                  <p className="detail-label">Imatge de la campanya</p>
                  <div className="media-preview">
                    {campaign.image ? (
                      <img src={campaign.image} alt="Imatge de la campanya" />
                    ) : (
                      <ImageIcon className="text-muted-foreground" size={32} />
                    )}
                  </div>
                </div>
                <div>
                  <p className="detail-label">Logotip</p>
                  <div className="media-preview logo-preview">
                    <CompanyLogo
                      company={campaign.company}
                      logo={campaign.logo}
                    />
                  </div>
                </div>
              </div>
            </section>
            <section className="detail-section">
              <h2>Codi QR i recompensa</h2>
              <p className="detail-label">Descripció de la recompensa</p>
              <p className="detail-description reward-description-preview">
                {campaign.reward || "Encara no s’ha afegit cap descripció."}
              </p>
              <div className="qr-row">
                <div>
                  {qr ? (
                    <img
                      className="qr-image"
                      src={qr}
                      alt={`QR de recompensa de ${campaign.name}`}
                    />
                  ) : (
                    <div className="qr-image" />
                  )}
                  <Button
                    variant="bstQuiet"
                    className="qr-download"
                    asChild
                    disabled={!qr}
                  >
                    <a href={qr} download={`qr-${campaign.slug}.png`}>
                      <Download size={14} />
                      Descarrega PNG
                    </a>
                  </Button>
                </div>
                <div>
                  <div className="field">
                    <label htmlFor="thanks">Títol de la recompensa</label>
                    <textarea
                      id="thanks"
                      value={thanks}
                      onChange={(event) => setThanks(event.target.value)}
                      rows={3}
                    />
                  </div>
                  <div className="qr-actions">
                    <Button
                      variant="bst"
                      onClick={() => void saveThanks()}
                      disabled={saving}
                    >
                      <Save size={14} />
                      {saving ? "Desant…" : "Guardar"}
                    </Button>
                    <Button variant="bstOutline" asChild>
                      <Link
                        to="/reward/$id"
                        params={{ id: campaign.rewardSlug }}
                      >
                        <ScanLine size={14} />
                        Obrir recompensa
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
              <p className="detail-label mt-5">Enllaç de la recompensa</p>
              <div className="link-control">
                <input
                  aria-label="Enllaç de la recompensa"
                  readOnly
                  value={rewardLanding}
                />
                <Button
                  variant="bstQuiet"
                  size="bstIcon"
                  title="Copiar enllaç de recompensa"
                  aria-label="Copiar enllaç de recompensa"
                  onClick={() => void copy(rewardLanding)}
                >
                  <Copy size={15} />
                </Button>
              </div>
              <p className="detail-label">
                Enllaç extern per reclamar l’oferta (opcional)
              </p>
              <div className="link-control">
                <input
                  aria-label="Enllaç per reclamar l’oferta"
                  value={campaign.offer || "Sense enllaç extern"}
                  readOnly
                />
              </div>
            </section>
            <div className="detail-bottom">
              <Button variant="bstOutline" asChild>
                <Link to="/campanyes/$id/editar" params={{ id: campaign.id }}>
                  <Pencil size={15} />
                  Editar campanya
                </Link>
              </Button>
              <Button variant="bst" asChild>
                <Link to="/landing/$id" params={{ id: campaign.slug }}>
                  Obrir landing
                  <ExternalLink size={15} />
                </Link>
              </Button>
              <Button variant="bstOutline" onClick={() => void remove()}>
                <Trash2 size={15} />
                Eliminar
              </Button>
            </div>
          </section>
          <section>
            <div className="stats-heading">
              <h2>Estadístiques</h2>
            </div>
            {statsLoading ? (
              <div className="chart-box flex items-center justify-center">
                Carregant estadístiques…
              </div>
            ) : stats ? (
              <>
                <div className="chart-box">
                  <div className="chart-legend">
                    <span />
                    Visites a les pàgines · últims 28 dies
                  </div>
                  <ResponsiveContainer width="100%" height="85%">
                    <LineChart
                      data={stats.dailyVisits}
                      margin={{ top: 10, right: 12, left: -15, bottom: 5 }}
                    >
                      <CartesianGrid vertical={false} className="chart-grid" />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 9 }}
                        tickLine={false}
                        axisLine={false}
                        interval={4}
                        tickFormatter={(value) => String(value).slice(5)}
                      />
                      <YAxis
                        tick={{ fontSize: 9 }}
                        tickLine={false}
                        axisLine={false}
                        allowDecimals={false}
                      />
                      <Tooltip />
                      <Legend />
                      <Line
                        name="Landing de campanya"
                        type="linear"
                        dataKey="campaignLandingVisits"
                        className="chart-line"
                        stroke="var(--primary)"
                        strokeWidth={2}
                        dot={false}
                      />
                      <Line
                        name="Landing de recompensa"
                        type="linear"
                        dataKey="rewardLandingVisits"
                        stroke="#d8a21b"
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="stats-grid">
                  {[
                    [Eye, "Visites a la campanya", stats.campaignLandingVisits],
                    [
                      Gift,
                      "Visites a la recompensa",
                      stats.rewardLandingVisits,
                    ],
                  ].map(([Icon, label, value]) => {
                    const Symbol = Icon as typeof Eye;
                    return (
                      <div className="stat-card" key={String(label)}>
                        <Symbol />
                        <div>
                          <p className="stat-label">{String(label)}</p>
                          <p className="stat-number">
                            {Number(value).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <p className="stats-note">
                Les estadístiques no estan disponibles en aquest moment.
              </p>
            )}
            <p className="stats-note">
              Només es registren visites a les pàgines de campanya i recompensa.
            </p>
          </section>
        </div>
      </main>
    </>
  );
}
