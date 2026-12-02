import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowRight, Award, BarChart3, Building2, Droplets, HeartHandshake, Megaphone, QrCode, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Brand } from '@/components/bst/shared';
import { pageHead } from '@/lib/campaigns';
import mercadonaLogo from '@/assets/mercadona-logo.png.asset.json';
import pccomponentesLogo from '@/assets/pccomponentes-logo.png.asset.json';
import tecnocampusLogo from '@/assets/tecnocampus-logo.png.asset.json';

const partnerLogos = [
  { src: mercadonaLogo.url, alt: 'Mercadona' },
  { src: pccomponentesLogo.url, alt: 'PCComponentes' },
  { src: tecnocampusLogo.url, alt: 'TecnoCampus' },
];

export const Route = createFileRoute('/')({
  head: () => pageHead(
    'La teva empresa pot donar vida',
    'Crea campanyes de col·laboració amb el Banc de Sang i Teixits, mobilitza la teva comunitat i mesura l’impacte de cada donació. Registra la teva empresa i comença a donar vida.'
  ),
  component: Landing,
});

const steps = [
  { icon: Building2, title: 'Registra la teva empresa', text: 'Crea el compte de la teva empresa en pocs minuts i accedeix al panell de campanyes de la plataforma.' },
  { icon: Megaphone, title: 'Crea la teva campanya', text: 'Defineix les dates, el missatge, les imatges i una recompensa per als donants. L’equip del Banc de Sang i Teixits la revisa i la valida.' },
  { icon: QrCode, title: 'Comparteix-la i mesura l’impacte', text: 'Difon la campanya amb un enllaç i un codi QR descarregable, i segueix l’evolució de les donacions amb estadístiques clares.' },
];

const benefits = [
  { icon: HeartHandshake, title: 'Impacte social real', text: 'Cada donació de sang pot salvar fins a tres vides. La teva empresa ho fa possible.' },
  { icon: Users, title: 'Equip i comunitat compromesos', text: 'Mobilitza treballadors, clients i seguidors al voltant d’una causa que tothom entén i comparteix.' },
  { icon: Award, title: 'Marca amb valors', text: 'Associa la teva marca a la donació de sang amb campanyes personalitzades amb el teu logotip i el teu missatge.' },
  { icon: BarChart3, title: 'Resultats mesurables', text: 'Obtén dades d’impacte de cada campanya, ideals per a la memòria de sostenibilitat i RSC de la teva empresa.' },
];

function Landing() {
  return (
    <main className="landing">
      <nav className="landing-nav">
        <Link to="/" aria-label="Inici"><Brand red compact /></Link>
        <div className="landing-nav-links">
          <a href="#com-funciona">Com funciona</a>
          <a href="#avantatges">Avantatges</a>
          <a href="#empreses">Empreses</a>
        </div>
        <div className="landing-nav-actions">
          <Button variant="bstQuiet" asChild><Link to="/login">Inicia sessió</Link></Button>
          <Button variant="bst" asChild><Link to="/registre">Registra la teva empresa</Link></Button>
        </div>
      </nav>

      <section className="landing-hero">
        <div className="landing-hero-inner">
          <p className="eyebrow">Banc de Sang i Teixits · Plataforma d’empreses</p>
          <h1>La teva empresa<br /> pot <em>donar vida</em></h1>
          <p>Crea campanyes de col·laboració amb el Banc de Sang i Teixits, mobilitza la teva comunitat per donar sang i mesura l’impacte de cada donació. Tot, des d’una sola plataforma.</p>
          <div className="landing-hero-cta">
            <Button variant="bst" size="bst" asChild><Link to="/registre">Comença a col·laborar <ArrowRight size={16} /></Link></Button>
            <Button variant="bstOutline" size="bst" asChild><Link to="/login">Ja tinc compte</Link></Button>
          </div>
          <div className="landing-stats">
            <div className="landing-stat"><strong>3 vides</strong><span>pot salvar cada donació de sang</span></div>
            <div className="landing-stat"><strong>+1.000</strong><span>donants necessaris cada dia a Catalunya</span></div>
            <div className="landing-stat"><strong>10 min</strong><span>per crear i enviar la teva primera campanya</span></div>
          </div>
        </div>
        <div className="landing-hero-art" aria-hidden="true">
          <div className="landing-rings2" />
          <div className="landing-drop"><Droplets /></div>
        </div>
      </section>

      <section className="landing-section" id="com-funciona">
        <div className="landing-section-head">
          <p className="eyebrow">Com funciona</p>
          <h2>Col·laborar és molt més fàcil del que penses</h2>
          <p>La plataforma t’acompanya en tot el procés: de la idea inicial a l’informe d’impacte final.</p>
        </div>
        <div className="landing-steps">
          {steps.map((s, i) => (
            <article className="landing-step" key={s.title}>
              <span className="landing-step-num">0{i + 1}</span>
              <div className="landing-step-icon"><s.icon /></div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-section" id="avantatges">
        <div className="landing-section-head">
          <p className="eyebrow">Avantatges</p>
          <h2>Què hi guanya la teva empresa?</h2>
          <p>Col·laborar amb el Banc de Sang i Teixits és molt més que un gest solidari: és una oportunitat per créixer com a equip i com a marca.</p>
        </div>
        <div className="landing-benefits">
          {benefits.map(b => (
            <article className="landing-benefit" key={b.title}>
              <div className="landing-step-icon"><b.icon /></div>
              <div>
                <h3>{b.title}</h3>
                <p>{b.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-section" id="empreses">
        <div className="landing-section-head">
          <p className="eyebrow">Empreses col·laboradores</p>
          <h2>Ja confien en la plataforma</h2>
          <p>Empreses de tot Catalunya ja creen campanyes de donació de sang amb nosaltres. La teva pot ser la següent.</p>
        </div>
        <div className="landing-marquee">
          <div className="landing-marquee-track">
            {[...partnerLogos, ...partnerLogos, ...partnerLogos, ...partnerLogos].map((l, i) => (
              <img key={i} src={l.src} alt={i < partnerLogos.length ? l.alt : ''} aria-hidden={i >= partnerLogos.length} />
            ))}
          </div>
        </div>
      </section>

      <section className="landing-cta">
        <div className="landing-rings2" aria-hidden="true" />
        <h2>Suma’t a les empreses que donen vida</h2>
        <p>Registra la teva empresa avui i llança la teva primera campanya de donació de sang amb el Banc de Sang i Teixits.</p>
        <Button variant="bstYellow" size="bst" asChild><Link to="/registre">Registra la teva empresa <ArrowRight size={16} /></Link></Button>
      </section>

      <footer className="landing-footer">
        <span>© 2026 Banc de Sang i Teixits de Catalunya</span>
        <span>Ja tens compte? <Link to="/login">Inicia sessió</Link></span>
      </footer>
    </main>
  );
}
