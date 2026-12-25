// Run with Node 20+. Only the public site assets are served.
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const port = Number(process.env.PORT || 3000);
const inbox = path.resolve(process.env.PORTFOLIO_INBOX || path.join(__dirname,'..','akshay-inbox'));
const mime = {svg:'image/svg+xml',pdf:'application/pdf',html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',woff2:'font/woff2',png:'image/png',webp:'image/webp',jpg:'image/jpeg',jpeg:'image/jpeg',avif:'image/avif'};
const attempts = new Map();
const minute = 60000;
setInterval(()=>{for(const [ip,record] of attempts)if(Date.now()>=record.until)attempts.delete(ip)},minute).unref();

function reply(res,status,error){
  res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});
  res.end(JSON.stringify(error?{error}:{ok:true}));
}

async function receive(req,res){
  if(req.method!=='POST')return reply(res,405,'Use POST');
  if(req.headers['sec-fetch-site']==='cross-site'||!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))
    return reply(res,415,'Send the form from this website.');
  const ip=req.socket.remoteAddress;
  let bucket=attempts.get(ip);
  if(!bucket||Date.now()>=bucket.until){
    bucket={count:0,until:Date.now()+minute};
    attempts.set(ip,bucket);
  }
  if(++bucket.count>12)return reply(res,429,'Please wait a minute and try again.');
  let size=0;
  const chunks=[];
  for await (const chunk of req){
    size+=chunk.length;
    if(size>16384)return reply(res,413,'Your message is too long.');
    chunks.push(chunk);
  }
  let data;
  try{data=JSON.parse(Buffer.concat(chunks).toString())}
  catch{return reply(res,400,'Invalid request.')}
  const value=key=>typeof data?.[key]==='string'?data[key].trim():'';
  const name=value('name'),email=value('email'),message=value('message');
  if(value('trap'))return reply(res,400,'Invalid request.');
  if(!name||name.length>100||/[\r\n]/.test(name))return reply(res,400,'Please check your name.');
  if(email.length>255||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return reply(res,400,'Please check your email.');
  if(!message||message.length>2000)return reply(res,400,'Please enter a message of up to 2,000 characters.');
  const entry={id:randomUUID(),received:new Date().toISOString(),name,email,message};
  await fs.mkdir(inbox,{recursive:true,mode:0o700});
  await fs.appendFile(path.join(inbox,'messages.jsonl'),JSON.stringify(entry)+'\n',{mode:0o600,flush:true});
  reply(res,201);
}

http.createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  try{
    const route=req.url.split('?')[0];
    if(route==='/api/contact')return await receive(req,res);
    if(!['GET','HEAD'].includes(req.method))return reply(res,405,'Method not allowed.');
    const file=route==='/'?'index.html':route.slice(1);
    if(!/^(?:(?:index|resume)\.html|[a-z0-9-]+\.(?:js|css)|assets\/[a-z0-9_.-]+\.(?:svg|png|webp|pdf|woff2|jpe?g|avif))$/i.test(file))
      return reply(res,404,'Not found.');
    let body=await fs.readFile(path.join(__dirname,file));
    if(file==='assets/Akshay_D_Resume.pdf'){
      const view=new URLSearchParams(req.url.split('?')[1]).get('view')==='1';
      res.setHeader('Content-Disposition',(view?'inline':'attachment')+'; filename="Akshay_D_Resume.pdf"');
      res.setHeader('Content-Length',body.length);
    }
    if(file==='index.html')body=body.toString().replace('id="contact-form"','id="contact-form" action="/api/contact"');
    res.writeHead(200,{'Content-Type':mime[file.split('.').pop().toLowerCase()],'Cache-Control':'no-cache'});
    res.end(body);
  }catch(e){
    if(!res.headersSent)reply(res,e.code==='ENOENT'?404:500,'Could not save your message. Please try again.');
    else res.end();
  }
}).listen(port,'0.0.0.0',()=>console.log('Akshay portfolio running on port '+port));
