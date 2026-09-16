import {env} from 'cloudflare:workers';
import {redirect} from 'next/navigation';
export const dynamic='force-dynamic';
export default function Home(){
 if(env.APP_SURFACE==='crm')redirect('/clinica');
 return <main className="app-preview"><iframe src="/app-cliente/index.html" title="PetSINA — aplicativo para Android e iPhone" allow="web-share"/></main>
}
