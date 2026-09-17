import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const previewFile=new URL('../preview/iphone.html',import.meta.url);
let expo;
try{await fetch('http://127.0.0.1:8081',{signal:AbortSignal.timeout(800)})}
catch{
 expo=spawn(process.platform==='win32'?'npm.cmd':'npm',['--prefix','mobile','run','web','--','--port','8081'],{cwd:root,stdio:'inherit'});
}
const server=createServer((request,response)=>{
 if(request.url==='/'||request.url==='/iphone'){
  response.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  response.end(readFileSync(previewFile));return;
 }
 response.writeHead(404);response.end('Not found');
});
server.listen(8082,'127.0.0.1',()=>console.log('Preview iPhone: http://localhost:8082'));
function stop(){server.close();if(expo&&!expo.killed)expo.kill();}
process.once('SIGINT',stop);process.once('SIGTERM',stop);
