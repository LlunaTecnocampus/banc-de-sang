import {createFileRoute} from '@tanstack/react-router';
import {CampaignForm} from '@/components/bst/campaign-form';
import {pageHead} from '@/lib/campaigns';
export const Route=createFileRoute('/campanyes_/nova')({head:()=>pageHead('Crear campanya'),component:CampaignForm});
