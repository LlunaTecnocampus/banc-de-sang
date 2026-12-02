import { createFileRoute } from "@tanstack/react-router";
import { PublicCampaign } from "@/components/bst/public-campaign";
import { pageHead } from "@/lib/campaigns";

export const Route = createFileRoute("/reward/$id")({
  head: ({ params }) =>
    pageHead(
      `Moltes gràcies · ${params.id}`,
      "Gràcies per sumar-te a la campanya. Descobreix la recompensa de la teva empresa col·laboradora.",
    ),
  component: Reward,
});

function Reward() {
  const { id } = Route.useParams();
  return <PublicCampaign id={id} reward />;
}
