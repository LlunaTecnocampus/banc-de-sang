import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { loadCampaigns, saveCampaigns, seeds, type Campaign, type Role } from '@/lib/campaigns';
const Context=createContext<{rows:Campaign[];ready:boolean;role:Role;company:string;setRole:(r:Role)=>void;setCompany:(c:string)=>void;save:(c:Campaign)=>boolean} | null>(null);
export function CampaignProvider({children}:{children:ReactNode}) { const [rows,setRows]=useState(seeds); const [ready,setReady]=useState(false); const [role,setRole]=useState<Role>('admin'); const [company,setCompany]=useState('PCComponentes');
 useEffect(()=>{setRows(loadCampaigns(localStorage));setRole(sessionStorage.getItem('bst-role')==='empresa'?'empresa':'admin');setCompany(sessionStorage.getItem('bst-company')||'PCComponentes');setReady(true);},[]);
 function save(c:Campaign){const next=rows.some(r=>r.id===c.id)?rows.map(r=>r.id===c.id?c:r):[...rows,c];try{saveCampaigns(localStorage,next);setRows(next);return true;}catch{toast.error('No s’ha pogut desar. Redueix la mida de les imatges o comprova l’espai del navegador.');return false;}}
 return <Context.Provider value={{rows,ready,role,company,setRole:r=>{setRole(r);sessionStorage.setItem('bst-role',r);},setCompany:c=>{setCompany(c);sessionStorage.setItem('bst-company',c);},save}}>{children}</Context.Provider>;
}
export function useCampaigns(){const value=useContext(Context);if(!value)throw new Error('CampaignProvider is required');return value;}
