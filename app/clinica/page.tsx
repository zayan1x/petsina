import AppShell from '../app-shell';
import {getChatGPTUser,usesStandaloneAuth,usesStaffCodes} from '../chatgpt-auth';
import StaffLogin from '../staff-login';
import {env} from 'cloudflare:workers';
import {redirect} from 'next/navigation';
export const dynamic='force-dynamic';
export default async function Clinic(){
 if(env.APP_SURFACE==='mobile'&&env.CRM_URL)redirect(env.CRM_URL);
 if(usesStandaloneAuth()&&!await getChatGPTUser()){
  if(usesStaffCodes())return <StaffLogin/>;
  return <main className="entry-page"><section className="entry-wrap"><p className="entry-kicker">PETSINA · EQUIPE</p><h1>Acesso protegido da clínica</h1><p>A conexão segura da equipe ainda precisa ser concluída. Fale com a administração SINA para liberar seu acesso.</p><a className="btn primary" href="/">Voltar aos acessos</a></section></main>;
 }
 return <AppShell/>;
}
