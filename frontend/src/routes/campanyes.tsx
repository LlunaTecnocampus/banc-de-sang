import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Search, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { AppHeader } from "@/components/bst/shared";
import { useCampaigns } from "@/components/bst/store";
import { Button } from "@/components/ui/button";
import {
  pageHead,
  visibleCampaigns,
  status,
  type Validation,
} from "@/lib/campaigns";

export const Route = createFileRoute("/campanyes")({
  head: () => pageHead("Campanyes"),
  component: CampaignList,
});

const date = (value: string) =>
  value ? value.split("-").reverse().join("/") : "—";

function CampaignList() {
  const { rows, ready, user, role, company, reviewCampaign } = useCampaigns();
  const [query, setQuery] = useState("");
  const visible = visibleCampaigns(rows, role, company, query);

  if (!ready) return <div className="loading-page">Carregant campanyes…</div>;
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

  async function review(id: string, validation: Validation) {
    const status = validation === "Acceptada" ? "ACTIVE" : "DENIED";
    const answer = window.prompt(
      validation === "Acceptada"
        ? "Comentari de validació (opcional)"
        : "Motiu del rebuig (opcional)",
    );
    if (answer === null) return;
    const comment = answer;
    try {
      await reviewCampaign(id, status, comment);
      toast.success(
        validation === "Acceptada" ? "Campanya aprovada" : "Campanya rebutjada",
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No s’ha pogut revisar la campanya.",
      );
    }
  }

  return (
    <>
      <AppHeader />
      <main className="workspace">
        <div className="eyebrow">
          {role === "admin" ? "Banc de Sang i Teixits" : company}
        </div>
        <div className="page-heading">
          <div>
            <h1>Campanyes</h1>
            <p className="page-subtitle">
              {role === "admin"
                ? "Col·laboracions que sumen. Gestos que donen vida."
                : "Les teves campanyes de col·laboració amb el Banc de Sang i Teixits."}
            </p>
          </div>
        </div>
        <div className="list-toolbar">
          <div className="searchbox">
            <input
              aria-label="Cerca campanyes"
              placeholder="Cerca una campanya..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <span>
              <Search size={22} />
            </span>
          </div>
          <Button variant="bst" size="bst" asChild>
            <Link to="/campanyes/nova">
              <Plus size={21} />
              Nova campanya
            </Link>
          </Button>
        </div>
        <div className="table-wrap">
          <table className="campaign-table">
            <thead>
              <tr>
                <th>Nom de la campanya</th>
                {role === "admin" && <th>Empresa col·laboradora</th>}
                <th>Dates</th>
                <th>Estat</th>
                {role === "admin" && <th>Validació</th>}
              </tr>
            </thead>
            <tbody>
              {visible.map((c) => (
                <tr key={c.id}>
                  <td>
                    <Link
                      className="campaign-name"
                      to="/campanyes/$id"
                      params={{ id: c.id }}
                    >
                      {c.name}
                      <ArrowUpRight />
                    </Link>
                  </td>
                  {role === "admin" && (
                    <td className="company-cell">{c.company}</td>
                  )}
                  <td className="whitespace-nowrap">
                    {date(c.start)} – {date(c.end)}
                  </td>
                  <td className="whitespace-nowrap">
                    <span
                      className={`status-dot ${status(c) === "Activa" ? "active" : ""}`}
                    />
                    {status(c)}
                  </td>
                  {role === "admin" && (
                    <td>
                      {c.validation === "Pendent" ? (
                        <select
                          className="validation pendent"
                          aria-label={`Validació de ${c.name}`}
                          value="Pendent"
                          onChange={(e) =>
                            void review(c.id, e.target.value as Validation)
                          }
                        >
                          <option value="Pendent">Pendent</option>
                          <option value="Acceptada">Acceptada</option>
                          <option value="Denegada">Denegada</option>
                        </select>
                      ) : (
                        <span
                          className={`validation ${c.validation.toLowerCase()}`}
                        >
                          {c.validation}
                        </span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {!visible.length && (
            <div className="empty-state">
              {rows.length
                ? "No s’ha trobat cap campanya."
                : "Encara no hi ha campanyes."}
            </div>
          )}
        </div>
        <div className="table-footer">
          <span>
            {visible.length} {visible.length === 1 ? "campanya" : "campanyes"}
          </span>
          <span>Plataforma de col·laboració · BST</span>
        </div>
      </main>
    </>
  );
}
