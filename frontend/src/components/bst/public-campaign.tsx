import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  landingApi,
  type PublicCampaignDto,
  type PublicRewardDto,
} from "@/lib/api";
import {
  toPublicCampaign,
  toPublicReward,
  type Campaign,
} from "@/lib/campaigns";
import { Brand, CompanyLogo } from "./shared";

const donationBookingUrl = import.meta.env["VITE_DONATION_BOOKING_URL"] || "";

export function PublicCampaign({
  id,
  reward = false,
}: {
  id: string;
  reward?: boolean;
}) {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [info, setInfo] = useState(false);
  const [offerAvailable, setOfferAvailable] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const request = reward ? landingApi.reward(id) : landingApi.campaign(id);
    request
      .then((dto: PublicCampaignDto | PublicRewardDto) => {
        if (!active) return;
        if (reward) {
          const rewardDto = dto as PublicRewardDto;
          setCampaign(toPublicReward(rewardDto));
          setOfferAvailable(rewardDto.available);
        } else {
          setCampaign(toPublicCampaign(dto as PublicCampaignDto));
          setOfferAvailable(true);
        }
      })
      .catch((cause) => {
        if (active)
          setError(
            cause instanceof Error
              ? cause.message
              : "No s’ha pogut carregar la pàgina.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, reward]);

  if (loading) return <div className="loading-page">Carregant campanya…</div>;
  if (error || !campaign)
    return (
      <main className="workspace">
        <h1>Campanya no disponible</h1>
        <p>{error || "No s’ha trobat la pàgina."}</p>
        <Button variant="bstQuiet" asChild>
          <Link to="/">Torna a l’inici</Link>
        </Button>
      </main>
    );

  function open(url: string, kind: string) {
    if (!url) {
      toast.info(`No hi ha cap enllaç ${kind} configurat.`);
      return;
    }
    try {
      const parsed = new URL(url);
      if (!["https:", "http:"].includes(parsed.protocol)) throw new Error();
      window.open(parsed.href, "_blank", "noopener,noreferrer");
    } catch {
      toast.error("L’enllaç configurat no és vàlid.");
    }
  }
  const book = () => open(donationBookingUrl, "de reserva");
  const claimReward = () => {
    if (!offerAvailable) {
      toast.info("Aquesta oferta no està vigent.");
      return;
    }
    open(campaign.offer, "per reclamar l’oferta");
  };

  return (
    <main className="public-page">
      <div className="public-curves" aria-hidden="true" />
      <div className="public-curves bottom" aria-hidden="true" />
      <header className="public-header">
        <div className="public-brands">
          <CompanyLogo company={campaign.company} logo={campaign.logo} />
          <span className="header-divider" />
          <Brand />
        </div>
        <div className="public-header-right">
          <span>Una campanya compartida</span>
          <Button variant="bst" onClick={book}>
            Toca demanar cita
          </Button>
        </div>
      </header>
      <div className={`public-content ${reward ? "reward-content" : ""}`}>
        {!reward && (
          <>
            <nav className="public-tabs" aria-label="Informació de la campanya">
              <Link className="active" to="/landing/$id" params={{ id }}>
                La campanya
              </Link>
              <button type="button" onClick={book}>
                On puc donar
              </button>
              <button type="button" onClick={() => setInfo(true)}>
                Abans de donar
              </button>
            </nav>
            <section className="public-hero">
              <div className="eyebrow">
                {campaign.company} · Comunitat · Donació de sang
              </div>
              <h1>
                {campaign.title ||
                  `La comunitat de ${campaign.company} dona sang.`}
              </h1>
              <p>{campaign.text || campaign.description}</p>
              <div className="hero-buttons">
                <Button variant="bst" onClick={book}>
                  Vull donar sang
                </Button>
                <Button variant="bstOutline" onClick={() => setInfo(true)}>
                  Abans de donar <Plus size={14} />
                </Button>
              </div>
              {campaign.image && (
                <img
                  className="public-cover"
                  src={campaign.image}
                  alt={`Campanya ${campaign.name}`}
                />
              )}
            </section>
            <p className="hero-footnote">
              Una iniciativa per sumar la comunitat a la donació.
            </p>
          </>
        )}
        <section className="promotion">
          <h2>
            {reward
              ? campaign.thanks || "Moltes gràcies"
              : campaign.reward || "Dona sang. Comparteix vida."}
          </h2>
          {reward && (
            <p className="reward-description">
              {campaign.reward ||
                "Gràcies per formar part d’aquesta comunitat solidària."}
            </p>
          )}
          {reward ? (
            campaign.offer && offerAvailable ? (
              <Button variant="bstYellow" onClick={claimReward}>
                Obtenir recompensa <ArrowRight size={18} />
              </Button>
            ) : !offerAvailable ? (
              <p className="form-help">Aquesta oferta no està vigent.</p>
            ) : (
              <p className="form-help">
                Segueix les instruccions de la descripció per bescanviar la
                recompensa.
              </p>
            )
          ) : (
            <Button variant="bstYellow" onClick={book}>
              Consulta les sessions i reserva hora <ArrowRight size={18} />
            </Button>
          )}
        </section>
        {!reward && (
          <section className="community">
            <h2>Una comunitat. Moltes maneres de sumar.</h2>
            <div className="community-grid">
              {[
                {
                  tag: "VULL PARTICIPAR",
                  title: "Dona sang",
                  text: "Tria una sessió i un horari que et vagin bé.",
                  action: "Reserva hora",
                  run: book,
                },
                {
                  tag: "ÉS LA PRIMERA VEGADA?",
                  title: "Abans de donar",
                  text: "Consulta com preparar-te i els requisits per donar.",
                  action: "Informa’t",
                  run: () => setInfo(true),
                },
                {
                  tag: "A PROP TEU",
                  title: "Troba un punt",
                  text: "Descobreix on pots donar i les pròximes sessions.",
                  action: "On puc donar?",
                  run: book,
                },
              ].map((item, index) => (
                <article className="community-card" key={item.title}>
                  <div className="eyebrow">{item.tag}</div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <Button
                    variant={index === 1 ? "bstYellow" : "bst"}
                    onClick={item.run}
                  >
                    {item.action}
                  </Button>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
      <footer className="public-footer">
        <span>{campaign.company} × Banc de Sang i Teixits</span>
        {reward && campaign.slug && (
          <Link to="/landing/$id" params={{ id: campaign.slug }}>
            Torna a la campanya
          </Link>
        )}
      </footer>
      {info && (
        <div className="dialog-overlay" onClick={() => setInfo(false)}>
          <section
            className="info-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="info-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="info-title">Abans de donar sang</h2>
            <p>
              Consulta els requisits i la informació actualitzada del Banc de
              Sang i Teixits abans de la teva donació.
            </p>
            <p className="mt-3">
              El personal sanitari determinarà si pots donar sang.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="bst"
                onClick={() =>
                  open("https://donarsang.gencat.cat/ca/", "d’informació")
                }
              >
                Consulta la informació
                <ArrowRight size={15} />
              </Button>
              <Button variant="bstOutline" onClick={() => setInfo(false)}>
                Tancar
              </Button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
