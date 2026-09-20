import {env} from 'cloudflare:workers';
import {redirect} from 'next/navigation';
import LandingPage from './landing-page';
export const dynamic='force-dynamic';
export default function Home(){
 if(env.APP_SURFACE==='crm')redirect('/clinica');
 const crmUrl=(env.CRM_URL||'').replace(/\/$/,'');
 return <LandingPage clinicLoginUrl={crmUrl?`${crmUrl}/clinica`:'/clinica'}/>;
}
