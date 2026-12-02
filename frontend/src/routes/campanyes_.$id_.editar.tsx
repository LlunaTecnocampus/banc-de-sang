import { createFileRoute } from "@tanstack/react-router";
import { CampaignForm } from "@/components/bst/campaign-form";
import { useCampaigns } from "@/components/bst/store";
import { AppHeader, BackLink } from "@/components/bst/shared";
import { pageHead } from "@/lib/campaigns";
export const Route = createFileRoute("/campanyes_/$id_/editar")({
  head: () => pageHead("Editar campanya"),
  component: Edit,
});
function Edit() {
  const { id } = Route.useParams();
  const { rows, ready, user } = useCampaigns();
  const c = rows.find((c) => c.id === id);
  if (!ready) return <div className="loading-page">Carregant campanya…</div>;
  if (!user)
    return (
      <>
        <AppHeader />
        <main className="workspace">
          <h1>Inicia sessió per continuar</h1>
        </main>
      </>
    );
  return c ? (
    <CampaignForm existing={c} />
  ) : (
    <>
      <AppHeader />
      <main className="workspace">
        <BackLink />
        <h1>Campanya no trobada</h1>
      </main>
    </>
  );
}
