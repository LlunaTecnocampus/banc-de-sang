import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Mail, LockKeyhole, Eye, EyeOff, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Brand, DemoButtons } from "@/components/bst/shared";
import { useCampaigns } from "@/components/bst/store";
import { pageHead } from "@/lib/campaigns";

export const Route = createFileRoute("/login")({
  head: () => pageHead("Inicia sessió"),
  component: Login,
});

function Login() {
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login } = useCampaigns();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      toast.success("Sessió iniciada");
      void navigate({ to: "/campanyes" });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No s’ha pogut iniciar la sessió.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login">
      <section className="login-story">
        <Brand />
        <h1>
          Plataforma de
          <br /> col·laboració
          <br /> amb empreses
        </h1>
        <p>
          Crea i gestiona campanyes de col·laboració amb empreses per promoure
          <br className="hidden md:block" /> la donació de sang.
        </p>
        <div className="login-rings" aria-hidden="true" />
      </section>
      <section className="login-panel">
        <div className="login-form">
          <h2>Inicia sessió</h2>
          <p className="login-intro">
            Accedeix a la plataforma del
            <br /> Banc de Sang i Teixits.
          </p>
          <form onSubmit={(event) => void submit(event)}>
            <div className="field">
              <label htmlFor="email">Correu electrònic</label>
              <div className="input-icon">
                <Mail />
                <input
                  id="email"
                  type="email"
                  placeholder="nom@empresa.cat"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="password">Contrasenya</label>
              <div className="input-icon password">
                <LockKeyhole />
                <input
                  id="password"
                  type={show ? "text" : "password"}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="bstIcon"
                  className="eye"
                  title={show ? "Amagar contrasenya" : "Mostrar contrasenya"}
                  aria-label={
                    show ? "Amagar contrasenya" : "Mostrar contrasenya"
                  }
                  onClick={() => setShow(!show)}
                >
                  {show ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </div>
            <Button
              type="submit"
              variant="bst"
              size="bst"
              className="login-submit"
              disabled={submitting}
            >
              {submitting ? "Connectant…" : "Entrar"}
            </Button>
          </form>
          <div className="login-forgot">
            <Button
              variant="bstQuiet"
              onClick={() =>
                toast.info("El restabliment de contrasenya no està disponible.")
              }
            >
              Has oblidat la contrasenya?
            </Button>
          </div>
          <DemoButtons />
          <p className="register-link">
            Encara no hi col·labores?{" "}
            <Link to="/registre">
              Registra la teva empresa{" "}
              <ArrowRight size={11} className="inline" />
            </Link>
          </p>
        </div>
      </section>
      <div className="login-wave" aria-hidden="true" />
    </main>
  );
}
