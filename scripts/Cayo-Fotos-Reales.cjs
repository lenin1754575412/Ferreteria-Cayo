'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');
const { spawnSync } = require('node:child_process');
const readline = require('node:readline/promises');
const root = process.cwd();
const out = path.resolve(root, '..', path.basename(root) + '-Fotos-Revision');
const pool = path.join(out, 'candidatas');
const manifest = path.join(out, 'candidatas.json');
const publicDir = path.join(root, 'public', 'productos');
const syncScript = path.join(root, 'scripts', 'sync-product-photos.cjs');
const key = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const direct = {
 'alicate-universal-8-pulgadas':'https://www.promart.pe/alicate-8-universal-uso-rudo-mango-pvc-profesional-17308-truper-1001328205/p',
 'amoladora-angular-4-1-2-pulgadas':'https://www.promart.pe/amoladora-4-1-2-d4120-900w/p',
 'atornillador-inalambrico-12v':'https://mundoconstructor.com.pe/producto/taladro-atornillador-inalambrico-1-4-12v-2-baterias-4-0ah-cargador-df033dsmj-makita/',
 'arena-fina-para-tarrajeo-40-kg':'https://ferreteriacromat.pe/producto/arena-fina-bolsa-40-kg/',
 'arena-gruesa-bolsa-40-kg':'https://ferreteriacromat.pe/producto/arena-gruesa-bolsa-40kg/',
 'bloque-de-concreto-39-x-19-x-14-cm':'https://bloquesdelpacifico.com/producto/bloque-de-concreto-b14/',
 'codo-pvc-sanitario-2-pulgadas':'https://icofesa.com/producto.php?id=14441',
 'tee-pvc-sanitaria-2-pulgadas':'https://www.sannigroup.com/producto/tee-sanitaria-sal-2-caja-x-132-pavco-1140',
 'ducha-cromada-para-bano':'https://cymollperu.com/producto/llave-de-ducha-c-salida-cromada-ibiza-vainsa/'
};
const wrong = new Set(['alicate-universal-8-pulgadas','amoladora-angular-4-1-2-pulgadas','atornillador-inalambrico-12v']);
const allowedExt = /\.(jpg|jpeg|png|webp|avif)$/i;
const sleep = ms => new Promise(r=>setTimeout(r,ms));
const blocked = new Set();
async function get(url, limit) {
 const u = new URL(url); if(u.protocol !== 'https:') throw Error('Solo HTTPS');
 if(blocked.has(u.hostname)) throw Error('Proveedor no disponible en esta ejecucion');
 const r = await fetch(u,{signal:AbortSignal.timeout(15000),headers:{'User-Agent':'CayoCatalogPhotoReview/1.0','Accept':'*/*'}});
 if([401,403,429].includes(r.status)) blocked.add(u.hostname);
 if(!r.ok) {await r.body?.cancel();throw Error('HTTP '+r.status);}
 if(new URL(r.url).protocol!=='https:') {await r.body?.cancel();throw Error('Redireccion no HTTPS');}
 const chunks=[]; let size=0; const reader=r.body.getReader();
 try {while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>limit)throw Error('Archivo demasiado grande');chunks.push(Buffer.from(value));}} finally {await reader.cancel().catch(()=>{});}
 return {bytes:Buffer.concat(chunks),url:r.url};
}
function imageExt(b){if(b.length<1000)return '';if(b[0]===255&&b[1]===216&&b[2]===255)return 'jpg';if(b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return 'png';if(b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP')return 'webp';return '';}
const dec = s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
function structuredImage(html){
 for(const m of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
  try{const q=[JSON.parse(m[1])];while(q.length){const a=q.shift();if(!a||typeof a!=='object')continue;if(Array.isArray(a)){q.push(...a);continue;}if([a['@type']].flat().includes('Product')){const im=[a.image].flat()[0];const url=typeof im==='string'?im:im?.url||im?.contentUrl;if(url)return {url,title:a.name||''};}if(a['@graph'])q.push(a['@graph']);}}catch{}
 }
 for(const tag of html.match(/<meta\b[^>]*>/gi)||[]){const attrs={};for(const m of tag.matchAll(/([\w:-]+)\s*=\s*(["'])(.*?)\2/g))attrs[m[1].toLowerCase()]=dec(m[3]);if((attrs.property||attrs.name)==='og:image'&&attrs.content)return {url:attrs.content,title:''};}
 return null;
}
async function fromPage(url){const r=await get(url,4*1024*1024);const im=structuredImage(r.bytes.toString('utf8'));if(!im)throw Error('Sin imagen estructurada');return {url:new URL(im.url,r.url).href,source:url,title:im.title||'Referencia de la ficha del proveedor'};}
const stop=new Set(['de','para','con','y','en','la','el','un','una','por','pulgada','pulgadas','pack','x']);
function words(s){return key(s).split('-').filter(w=>w&&!stop.has(w));}
async function search(p){
 const query=[p.name,p.brand==='Cayo'?'':p.brand].join(' ').trim();
 const url='https://www.promart.pe/api/catalog_system/pub/products/search?ft='+encodeURIComponent(query)+'&_from=0&_to=9';
 const data=JSON.parse((await get(url,4*1024*1024)).bytes.toString('utf8'));
 if(!Array.isArray(data))return null;
 const w=words(p.name), nums=w.filter(t=>/^\d+$/.test(t)||/^\d+[a-z]+$/.test(t));
 const rows=data.map(d=>{
  const name=d.productName||'';const t=words(name);const brand=key(d.brand);const brandOK=p.brand==='Cayo'||brand===key(p.brand)||key(name).split('-').includes(key(p.brand));
  const matches=w.filter(a=>t.some(b=>a===b||a.length>4&&b.length>4&&(a.startsWith(b)||b.startsWith(a)))).length;
  const score=matches/Math.max(1,w.length);const numberOK=nums.every(a=>t.includes(a));
  const item=d.items?.find(i=>i.images?.length);return {url:item?.images?.[0]?.imageUrl,source:d.link?new URL(d.link,'https://www.promart.pe').href:'https://www.promart.pe/'+d.linkText+'/p',title:name,score,brandOK,numberOK};
 }).filter(d=>d.url&&d.brandOK&&d.numberOK&&d.score>=0.65).sort((a,b)=>b.score-a.score);
 return rows[0]||null;
}
function localFiles(k){return fs.readdirSync(publicDir).filter(f=>allowedExt.test(f)&&key(path.parse(f).name)===k);}
function report(rows){
 const html=`<!doctype html><html lang="es"><meta charset="utf-8"><title>Cayo - Fotos candidatas</title><style>body{font:15px system-ui;background:#f4f6f8;color:#122233;margin:25px}header{max-width:1000px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(285px,1fr));gap:16px}article{background:white;border:1px solid #dfe5eb;border-radius:12px;padding:14px}img,.blank{width:100%;height:170px;object-fit:contain;background:#f7f8fa}.blank{display:grid;place-items:center;color:#64748b}h3{font-size:17px}small{color:#5b6570}a{color:#1749ac}.warn{color:#9b4100}</style><header><h1>Ferretería Cayo · Revisión de fotos</h1><p>${rows.filter(r=>r.file).length} candidatas descargadas de ${rows.length} productos. Ninguna se publica hasta que la apruebes. Comprueba marca, modelo, medida, empaque y autorización de uso. Las referencias de otros fabricantes no son fotografías del inventario Cayo.</p><p>Para instalar, ejecuta el programa con <code>--apply</code> y escribe los números aprobados separados por comas. También puedes escribir TODOS si verificaste todas las candidatas.</p></header><main>${rows.map(r=>`<article><h3>${r.id}. ${esc(r.name)}</h3><small>${esc(r.brand)}</small><p>${r.file?`<img src="${esc(pathToFileURL(path.join(pool,r.file)).href)}">`:'<div class="blank">Sin candidata descargada</div>'}</p><p>${esc(r.title||r.error||'Sin resultado compatible')}</p>${r.source?`<a href="${esc(r.source)}" target="_blank" rel="noopener noreferrer">Ficha de origen</a>`:''}<p><a href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(r.name+' '+r.brand)}" target="_blank" rel="noopener noreferrer">Buscar otra foto</a></p>${r.existing?`<p class="warn">Foto anterior (no verificada):</p><img src="${esc(pathToFileURL(path.join(publicDir,r.existing)).href)}">`:''}${wrong.has(r.key)?'<p class="warn">Foto anterior incorrecta según la captura.</p>':''}</article>`).join('')}</main></html>`;
 fs.writeFileSync(path.join(out,'revision.html'),html,'utf8');
}
async function scan(products){
 const rows=[];const seen=new Set();
 for(const p of products){const k=key(p.name);const row={id:rows.length+1,key:k,name:p.name,brand:p.brand,existing:localFiles(k)[0]||null};
  try{let candidate=null;if(direct[k]){try{candidate=await fromPage(direct[k]);}catch(e){row.error=e.message;}}
   if(!candidate){try{candidate=await search(p);}catch(e){row.error=e.message;}}
   if(candidate){row.source=candidate.source;row.title=candidate.title;const b=(await get(candidate.url,8*1024*1024)).bytes;const ext=imageExt(b);if(!ext)throw Error('Formato de imagen no admitido');const hash=crypto.createHash('sha256').update(b).digest('hex');if(seen.has(hash))throw Error('Imagen repetida: revisar manualmente');seen.add(hash);row.file=k+'.'+ext;fs.writeFileSync(path.join(pool,row.file),b);delete row.error;}
  }catch(e){row.error=e.message;}
  rows.push(row);console.log(`[${rows.length}/${products.length}] ${row.file?'CANDIDATA':'PENDIENTE'}: ${p.name}${row.error?' ('+row.error+')':''}`);await sleep(600);
 }
 fs.writeFileSync(manifest,JSON.stringify(rows,null,2));report(rows);
 console.log('DESCARGADAS:',rows.filter(r=>r.file).length,'PENDIENTES:',rows.filter(r=>!r.file).length);console.log('REVISION:',path.join(out,'revision.html'));
}
async function apply(products){
 const rows=JSON.parse(fs.readFileSync(manifest,'utf8'));const known=new Map(products.map(p=>[key(p.name),p]));const rl=readline.createInterface({input:process.stdin,output:process.stdout});let answer;
 try{answer=(await rl.question('Numeros aprobados separados por comas, o TODOS si verificaste todo y tienes permiso de uso (Enter cancela): ')).trim();}finally{rl.close();}
 if(!answer)return;
 const ids=new Set(answer.split(',').map(s=>Number(s.trim())));const selected=rows.filter(r=>r.file&&(answer.toUpperCase()==='TODOS'||ids.has(r.id)));
 if(!selected.length){console.log('Ninguna candidata aprobada.');return;}
 const plans=selected.map(r=>{if(!known.has(r.key)||path.basename(r.file)!==r.file||key(path.parse(r.file).name)!==r.key)throw Error('Manifiesto incompatible');const b=fs.readFileSync(path.join(pool,r.file));const ext=imageExt(b);if(!ext||r.file!==r.key+'.'+ext)throw Error('Imagen invalida');return {r,b};});
 const backup=path.join(out,'respaldo-'+new Date().toISOString().replace(/[:.]/g,'-'));fs.mkdirSync(backup,{recursive:true});
 const map=path.join(root,'src/features/catalog/data/individualPhotos.ts');if(fs.existsSync(map))fs.copyFileSync(map,path.join(backup,'individualPhotos.ts'));
 const changed=[];try{
 for(const {r,b} of plans){const files=localFiles(r.key);for(const f of files){fs.copyFileSync(path.join(publicDir,f),path.join(backup,f));}changed.push({r,files});for(const f of files)fs.unlinkSync(path.join(publicDir,f));fs.writeFileSync(path.join(publicDir,r.file),b);}
 const child=spawnSync(process.execPath,[syncScript],{cwd:root,stdio:'inherit'});if(child.status!==0)throw Error('Fallo la sincronizacion');
 }catch(e){for(const {r,files} of changed){for(const f of localFiles(r.key))fs.unlinkSync(path.join(publicDir,f));for(const f of files)fs.copyFileSync(path.join(backup,f),path.join(publicDir,f));}if(fs.existsSync(path.join(backup,'individualPhotos.ts')))fs.copyFileSync(path.join(backup,'individualPhotos.ts'),map);throw e;}
 console.log('FOTOS INSTALADAS:',plans.length,'RESPALDO:',backup);console.log('Reinicia Next.js y verifica el catalogo.');
}
async function main(){if(!fs.existsSync(syncScript))throw Error('Ejecuta en la carpeta Ferreteria-Cayo con el sincronizador existente');fs.mkdirSync(pool,{recursive:true});fs.mkdirSync(publicDir,{recursive:true});const {loadTS}=require(path.join(root,'scripts','init-db.cjs'));const {products}=loadTS('src/features/catalog/data/store.ts');if(!Array.isArray(products)||!products.length)throw Error('No se pudo leer el catalogo inicial');if(process.argv.includes('--apply'))await apply(products);else await scan(products);}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
