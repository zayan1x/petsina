export const dynamic='force-dynamic';

async function proxy(request:Request){
 const source=new URL(request.url);
 const target=new URL(source.pathname+source.search,'https://petsina-c9fab.firebaseapp.com');
 const headers=new Headers(request.headers);
 headers.delete('host');
 headers.delete('cookie');
 const upstream=await fetch(target,{method:request.method,headers,body:request.method==='GET'||request.method==='HEAD'?undefined:request.body,redirect:'manual'});
 const responseHeaders=new Headers(upstream.headers);
 responseHeaders.delete('set-cookie');
 responseHeaders.set('Cache-Control','no-store');
 return new Response(upstream.body,{status:upstream.status,headers:responseHeaders});
}

export const GET=proxy;
export const POST=proxy;
