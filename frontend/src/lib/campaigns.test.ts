import {describe,it,expect} from 'vitest';
import {emptyCampaign,newCampaign,seeds,status,visibleCampaigns,saveCampaigns,loadCampaigns,STORAGE_KEY} from './campaigns';
describe('Campaign prototype rules',()=>{
 it('creates company campaigns pending validation',()=>{expect(newCampaign({...emptyCampaign,name:'Nova',validation:'Acceptada'},'new').validation).toBe('Pendent');});
 it('shows only the selected company campaigns in company mode',()=>{expect(visibleCampaigns(seeds,'empresa','PCComponentes').map(c=>c.id)).toEqual(['pccomponentes']);});
 it('shows every company to administrators',()=>{expect(visibleCampaigns(seeds,'admin','PCComponentes')).toHaveLength(4);});
 it('approved pending campaign becomes active in its date range',()=>{const seed=seeds.find(c=>c.id==='batecs-novembre');if(!seed)throw new Error('Missing seed');const c={...seed,validation:'Acceptada' as const};expect(status(c,'2026-11-20')).toBe('Activa');});
 it('denied campaigns are cancelled',()=>{const seed=seeds.find(c=>c.id==='batecs-solidaris');if(!seed)throw new Error('Missing seed');expect(status({...seed,validation:'Denegada'})).toBe('Campanya cancel·lada');});
 it('preserves created campaigns and validation on reload',()=>{const c=newCampaign({...emptyCampaign,name:'Test'},'test');const data=[...seeds,{...c,validation:'Acceptada' as const}];localStorage.clear();saveCampaigns(localStorage,data);expect(loadCampaigns(localStorage).find(c=>c.id==='test')?.validation).toBe('Acceptada');expect(JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]')).toHaveLength(5);});
 it('searches names case insensitively',()=>{expect(visibleCampaigns(seeds,'admin','PCComponentes','TECNODONA').map(c=>c.id)).toEqual(['tecnodona']);});
});
