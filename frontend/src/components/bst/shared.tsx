import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Building2, Heart, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCampaigns } from "./store";
import pcLogo from "@/assets/pc-logo.png.asset.json";
export function Brand({
  red = false,
  compact = false,
}: {
  red?: boolean;
  compact?: boolean;
}) {
  return (
    <img
      className={`brand-logo ${compact ? "compact" : ""}`}
      src={red ? "/bst-logo-red.svg" : "/bst-logo.svg"}
      alt="Banc de Sang i Teixits"
    />
  );
}
export function CompanyLogo({
  company,
  logo,
}: {
  company: string;
  logo?: string;
}) {
  return logo ? (
    <img className="pc-logo" src={logo} alt={company} />
  ) : company === "PCComponentes" ? (
    <img className="pc-logo" src={pcLogo.url} alt="PCComponentes" />
  ) : (
    <span className="public-company">{company}</span>
  );
}
export function AppHeader() {
  const { role, company, user, logout } = useCampaigns();
  const navigate = useNavigate();
  const name = user?.displayName || company;
  return (
    <header className="app-header">
      <div className="header-left">
        <Link to="/campanyes" aria-label="Campanyes">
          <Brand red compact />
        </Link>
        <span className="header-divider" />
        <span className="header-title">Plataforma de col·laboració</span>
      </div>
      <div className="header-controls">
        <span className="text-sm">
          {role === "admin" ? "Banc de Sang i Teixits" : company}
        </span>
        <span className="avatar" title={name}>
          {role === "admin" ? "BST" : company.slice(0, 2).toUpperCase()}
        </span>
        <Button
          variant="bstQuiet"
          size="bstIcon"
          title="Tanca la sessió"
          aria-label="Tanca la sessió"
          onClick={async () => {
            await logout();
            void navigate({ to: "/login" });
          }}
        >
          <LogOut size={17} />
        </Button>
      </div>
    </header>
  );
}
export function DemoButtons() {
  const { login } = useCampaigns();
  const navigate = useNavigate();
  const [pending, setPending] = useState<"reviewer" | "partner" | null>(null);
  const reviewerEmail = import.meta.env["VITE_DEMO_REVIEWER_EMAIL"] || "";
  const reviewerPassword = import.meta.env["VITE_DEMO_REVIEWER_PASSWORD"] || "";
  const partnerEmail = import.meta.env["VITE_DEMO_PARTNER_EMAIL"] || "";
  const partnerPassword = import.meta.env["VITE_DEMO_PARTNER_PASSWORD"] || "";

  async function enterDemo(role: "reviewer" | "partner") {
    const email = role === "reviewer" ? reviewerEmail : partnerEmail;
    const password = role === "reviewer" ? reviewerPassword : partnerPassword;
    if (!email || !password) {
      toast.info(
        "Configura els accessos de demostració al fitxer .env per activar-los.",
      );
      return;
    }
    setPending(role);
    try {
      await login(email, password);
      toast.success("Sessió de demostració iniciada");
      void navigate({ to: "/campanyes" });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No s’ha pogut iniciar la sessió de demostració.",
      );
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="demo-access">
      <span className="demo-label">Accessos de demostració</span>
      <Button
        variant="bstOutline"
        disabled={pending !== null}
        onClick={() => void enterDemo("reviewer")}
      >
        <Heart size={16} />
        {pending === "reviewer"
          ? "Connectant…"
          : "Entrar com a administrador BST"}
      </Button>
      <Button
        variant="bstOutline"
        disabled={pending !== null}
        onClick={() => void enterDemo("partner")}
      >
        <Building2 size={16} />
        {pending === "partner" ? "Connectant…" : "Entrar com a empresa"}
      </Button>
    </div>
  );
}
export function BackLink() {
  return (
    <Link to="/campanyes" className="back-link">
      <ArrowLeft size={18} />
      Campanyes
    </Link>
  );
}
export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="field">
      <label>
        {label}
        {children}
      </label>
    </div>
  );
}
