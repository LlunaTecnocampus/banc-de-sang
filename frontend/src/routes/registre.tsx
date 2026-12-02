import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ArrowLeft, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Brand, DemoButtons } from "@/components/bst/shared";
import { useCampaigns } from "@/components/bst/store";
import { pageHead } from "@/lib/campaigns";

export const Route = createFileRoute("/registre")({
  head: () => pageHead("Registra la teva empresa"),
  component: Register,
});

function Register() {
  const { register } = useCampaigns();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const form = new FormData(event.currentTarget);
    try {
      await register({
        email: String(form.get("email")),
        password: String(form.get("password")),
        displayName: String(form.get("displayName")),
        organizationType: String(form.get("organizationType")),
        organizationName: String(form.get("organizationName")),
        legalName: String(form.get("legalName") || ""),
      });
      toast.success("Compte creat correctament");
      void navigate({ to: "/campanyes" });
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "No s’ha pogut crear el compte.";
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="workspace register-layout">
      <Brand red />
      <Link to="/login" className="back-link mt-7 flex">
        <ArrowLeft size={17} />
        Inicia sessió
      </Link>
      <div className="page-heading">
        <h1>Registra la teva empresa</h1>
      </div>
      <p className="page-subtitle">
        Sumem esforços per promoure la donació de sang.
      </p>
      <form className="form-panel" onSubmit={(event) => void submit(event)}>
        <h2>
          <Building2 size={17} className="inline mr-2" />
          Informació de l’empresa
        </h2>
        <div className="form-panel-content">
          <div className="field">
            <label htmlFor="organizationName">Nom de l’empresa</label>
            <input
              id="organizationName"
              name="organizationName"
              type="text"
              required
              maxLength={200}
            />
          </div>
          <div className="field">
            <label htmlFor="legalName">Raó social (opcional)</label>
            <input
              id="legalName"
              name="legalName"
              type="text"
              maxLength={250}
            />
          </div>
          <div className="field">
            <label htmlFor="organizationType">Tipus d’organització</label>
            <select
              id="organizationType"
              name="organizationType"
              required
              defaultValue="COMPANY"
            >
              <option value="COMPANY">Empresa</option>
              <option value="NON_PROFIT">Entitat sense ànim de lucre</option>
              <option value="EDUCATIONAL">Institució educativa</option>
              <option value="PUBLIC">Organisme públic</option>
              <option value="OTHER">Altres</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="displayName">Persona de contacte</label>
            <input
              id="displayName"
              name="displayName"
              type="text"
              required
              maxLength={160}
              autoComplete="name"
            />
          </div>
          <div className="field">
            <label htmlFor="email">Correu electrònic</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              maxLength={320}
              autoComplete="email"
            />
          </div>
          <div className="field">
            <label htmlFor="password">Contrasenya</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={12}
              maxLength={128}
              autoComplete="new-password"
            />
            <p className="form-help">Com a mínim 12 caràcters.</p>
          </div>
          {error && (
            <p role="alert" className="form-errors">
              {error}
            </p>
          )}
          <Button variant="bst" type="submit" disabled={submitting}>
            {submitting ? "Creant el compte…" : "Registra la teva empresa"}
          </Button>
        </div>
      </form>
      <DemoButtons />
    </main>
  );
}
