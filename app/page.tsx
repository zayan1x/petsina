import {env} from 'cloudflare:workers';
import {redirect} from 'next/navigation';
import IPhonePreview from './iphone-preview';
export const dynamic='force-dynamic';
export default function Home(){
 if(env.APP_SURFACE==='crm')redirect('/clinica');
 return <IPhonePreview/>
}
