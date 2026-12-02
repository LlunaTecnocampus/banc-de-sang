import {createFileRoute,Link} from '@tanstack/react-router';
import {toast} from 'sonner';
import {ArrowLeft,Building2} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Brand,DemoButtons} from '@/components/bst/shared';
import {pageHead} from '@/lib/campaigns';
export const Route=createFileRoute('/registre')({head:()=>pageHead('Registra la teva empresa'),component:Register});
function Register(){return <main className="workspace register-layout"><Brand red/><Link to="/login" className="back-link mt-7 flex"><ArrowLeft size={17}/>Inicia sessió</Link><div className="page-heading"><h1>Registra la teva empresa</h1></div><p className="page-subtitle">Sumem esforços per promoure la donació de sang.</p><form className="form-panel" onSubmit={e=>{e.preventDefault();toast.info('Funcionalitat de demostració. No s’ha creat cap compte. Utilitza els accessos de demostració.');}}><h2><Building2 size={17} className="inline mr-2"/>Informació de l’empresa</h2><div className="form-panel-content">{[['Nom de l’empresa','text'],['Persona de contacte','text'],['Correu electrònic','email'],['Contrasenya','password']].map(([label,type])=><div className="field" key={label}><label>{label}<input type={type} required/></label></div>)}<Button variant="bst" type="submit">Registra la teva empresa</Button><p className="form-help mt-4">Funcionalitat de demostració</p></div></form><DemoButtons/></main>;}
