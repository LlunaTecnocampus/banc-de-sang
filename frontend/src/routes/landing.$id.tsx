import {createFileRoute} from '@tanstack/react-router';
import {PublicCampaign} from '@/components/bst/public-campaign';
import {pageHead} from '@/lib/campaigns';
export const Route=createFileRoute('/landing/$id')({head:({params})=>pageHead(`Campanya ${params.id} · Dona sang`,'Una campanya compartida amb el Banc de Sang i Teixits. Consulta les sessions i reserva hora per donar sang.'),component:Landing});
function Landing(){const {id}=Route.useParams();return <PublicCampaign id={id}/>;}
