'use strict';
// Commerce for existing PostgreSQL schema. No schema changes or seed operations.
const {Client,neon}=require('@neondatabase/serverless');
const {randomUUID}=require('node:crypto');
class AppError extends Error {constructor(message,status=400){super(message);this.status=status;}}
const fail=(message,status=400)=>{throw new AppError(message,status);};
const id=()=>randomUUID(),now=()=>new Date().toISOString();
const states=['Pendiente confirmación de pago','Preparando envío','Enviado','Entregado','Cancelado'];
function requireRole(user,roles){if(!user)fail('Inicia sesión.',401);if(!roles.includes(user.role))fail('No autorizado.',403);}
function url(){if(!process.env.DATABASE_URL)fail('Falta DATABASE_URL en el servidor.',503);return process.env.DATABASE_URL;}
function statement(s,args){let n=0;const sql=s.replace(/\?/g,()=>'$'+(++n));if(n!==args.length)throw Error('Parámetros SQL incorrectos.');return sql;}
async function all(db,s,args=[]){return (await db.query(statement(s,args),args)).rows;}
async function one(db,s,args=[]){return (await all(db,s,args))[0];}
async function run(db,s,args=[]){return db.query(statement(s,args),args);}
async function audit(db,actor,action,entity){await run(db,'INSERT INTO audit_log (id,actor_id,action,entity_id,created_at) VALUES (?,?,?,?,?)',[id(),actor.id,action,entity,now()]);}
async function read(fn){const sql=neon(url());return fn({query:async(s,args)=>({rows:await sql.query(s,args)})});}
async function tx(fn){
 if(typeof WebSocket==='undefined')fail('Para escribir en Neon se necesita Node.js 22 o posterior.',503);
 const client=new Client({connectionString:url(),connectionTimeoutMillis:12000});
 try{await client.connect();await client.query('BEGIN');await client.query("SET LOCAL lock_timeout = '10s'");await client.query("SET LOCAL statement_timeout = '30s'");
 // Serializes commerce mutations made by this module. All stock changes use the same transaction.
 await client.query('SELECT pg_advisory_xact_lock(1498820953)');
 const result=await fn(client);await client.query('COMMIT');return result;
 }catch(e){try{await client.query('ROLLBACK');}catch{}if(e.code==='23505')fail('Ya existe un registro con esos datos.',409);if(e.code==='23503')fail('El registro está relacionado con otros datos.',409);if(['55P03','40P01','40001'].includes(e.code))fail('Operación ocupada. Vuelve a intentar.',409);throw e;}
 finally{try{await client.end();}catch{}}
}
function text(value,label,min=1,max=200) { const v=String(value??'').trim(); if(v.length<min||v.length>max) fail(`${label}: entre ${min} y ${max} caracteres.`); return v; }
function numeric(v,label,min=0) { if(v===''||v==null) fail(`${label} es obligatorio.`); const n=Number(v); if(!Number.isFinite(n)||n<min||n>1e8) fail(`${label} inválido.`); return n; }
const cents=(v,label)=>Math.round(numeric(v,label)*100);
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function imageList(v) { const list=Array.isArray(v)?v:String(v||'').split('\n'); const clean=list.map(s=>String(s).trim()).filter(Boolean); if(!clean.length||clean.length>12||clean.some(s=>!s.startsWith('/')&&!/^https?:\/\//.test(s))) fail('Incluye de 1 a 12 imágenes con URL http/https o ruta / local.'); return clean; }
async function saveProduct(body,actor,productId,remove=false) {
 requireRole(actor,['admin']);  return tx(async db=>{ const existing=productId?await one(db,'SELECT * FROM products WHERE id=? FOR UPDATE',[productId]):null;
 if(productId&&!existing) fail('Producto no encontrado.',404);
 if(remove) { if(!existing) fail('Producto no encontrado.',404); await run(db,'UPDATE products SET active=0 WHERE id=?',[productId]); await audit(db,actor,'producto.eliminar',productId); return {success:true}; }
 const name=text(body.name,'Nombre'), sku=text(body.sku,'SKU',1,60), category=text(body.cat,'Categoría'), brand=text(body.brand,'Marca'), description=text(body.description,'Descripción',1,5000);
 const price=cents(body.price,'Precio en soles'), usd=cents(body.priceUsd,'Precio USD'), stock=numeric(body.stock,'Stock'), weight=numeric(body.weight,'Peso'); if(!Number.isInteger(stock)||stock>2147483647) fail('El stock debe ser entero.');
 if(price>2147483647||usd>2147483647) fail('Precio demasiado alto.'); const dimensions=text(body.dimensions,'Dimensiones'), warranty=text(body.warranty,'Garantía'), images=imageList(body.images||body.img);
 let specs=body.specs||{}; if(typeof specs==='string') { try { specs=JSON.parse(specs); } catch { fail('Especificaciones: usa un objeto JSON válido.'); } } if(!specs||Array.isArray(specs)||typeof specs!=='object'||Object.values(specs).some(v=>typeof v!=='string')) fail('Especificaciones: claves y valores de texto.');
 const productSlug=slug(String(body.slug||name)); if(!productSlug) fail('Nombre inválido para URL.'); const old=body.oldPrice?cents(body.oldPrice,'Precio anterior'):null;
 if(await one(db,'SELECT id FROM products WHERE (sku=? OR slug=?) AND id<>?',[sku,productSlug,productId||''])) fail('SKU o URL ya existe.',409);
  let cat=await one(db,'SELECT id FROM categories WHERE lower(name)=lower(?)',[category]); if(!cat) { cat={id:id()}; await run(db,'INSERT INTO categories (id,name) VALUES (?,?)',[cat.id,category]); }
  const pid=productId||id(); const vals=[sku,productSlug,cat.id,name,brand,description,price,usd,stock,JSON.stringify(images),JSON.stringify(specs),weight,dimensions,warranty,old,body.active===false?0:1,body.featured?1:0];
  if(existing) await run(db,'UPDATE products SET sku=?,slug=?,category_id=?,name=?,brand=?,description=?,price_cents=?,usd_cents=?,stock=?,images_json=?,specs_json=?,weight=?,dimensions=?,warranty=?,old_price_cents=?,active=?,featured=? WHERE id=?',[...vals,pid]);
  else await run(db,'INSERT INTO products (id,sku,slug,category_id,name,brand,description,price_cents,usd_cents,stock,images_json,specs_json,weight,dimensions,warranty,old_price_cents,active,featured) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',[pid,...vals]); await audit(db,actor,existing?'producto.editar':'producto.crear',pid); return {success:true,id:pid}; });
}
async function discounts(actor,query='') { requireRole(actor,['cliente','vendedor','admin']); return read(async db=>(await all(db,"SELECT d.*,EXISTS(SELECT 1 FROM user_discounts ud WHERE ud.discount_id=d.id AND ud.user_id=?) saved FROM discounts d WHERE (code||description) LIKE ?"+(actor.role==='admin'?'':' AND active=1'),[actor.id,'%'+String(query).slice(0,200)+'%'])).map(d=>({...d,value:Number(d.value),active:Number(d.active),saved:Boolean(d.saved)}))); }
async function saveDiscount(body,actor,discountId,remove=false) {
 requireRole(actor,['admin']);  return tx(async db=>{ if(discountId&&!await one(db,'SELECT id FROM discounts WHERE id=?',[discountId])) fail('Descuento no encontrado.',404);
 if(remove) { if(!discountId) fail('Descuento no encontrado.',404); await run(db,'UPDATE discounts SET active=0 WHERE id=?',[discountId]); await audit(db,actor,'descuento.eliminar',discountId); return {success:true}; }
 const code=String(body.code??'').trim(); if(!/^[A-Z]{12}$/.test(code)) fail('Código: 12 letras mayúsculas.'); const description=text(body.description,'Descripción',10,200); if(!/^[\p{L}\p{P}\s]+$/u.test(description)) fail('Descripción: solo letras y puntuación.');
 const type=body.type; if(!['Porcentaje','Monto fijo'].includes(type)) fail('Tipo inválido.'); const value=numeric(body.value,'Valor',0.01); if(type==='Porcentaje'&&value>100) fail('Porcentaje máximo: 100.');
 if(await one(db,'SELECT id FROM discounts WHERE code=? AND id<>?',[code,discountId||''])) fail('Código repetido.',409); const did=discountId||id();
  if(discountId) await run(db,'UPDATE discounts SET code=?,description=?,type=?,value=?,active=? WHERE id=?',[code,description,type,value,body.active===false?0:1,did]); else await run(db,'INSERT INTO discounts (id,code,description,type,value,active) VALUES (?,?,?,?,?,?)',[did,code,description,type,value,1]); await audit(db,actor,'descuento.guardar',did); return {success:true,id:did}; });
}
async function collectDiscount(code,actor) { requireRole(actor,['cliente','vendedor','admin']);  return tx(async db=>{ const d=await one(db,'SELECT id FROM discounts WHERE code=? AND active=1',[String(code).trim()]); if(!d) fail('Código no válido.'); await run(db,'INSERT INTO user_discounts (user_id,discount_id) VALUES (?,?) ON CONFLICT DO NOTHING',[actor.id,d.id]); await audit(db,actor,'descuento.guardar_usuario',d.id); return {success:true}; }); }
function canOrder(actor,order) { requireRole(actor,['cliente','vendedor','admin']); if(actor.role!=='admin'&&(actor.role==='cliente'?order.customer_id!==actor.id:order.seller_id!==actor.id)) fail('No autorizado.',403); }
const detailSelect = `SELECT o.*, 
 (SELECT json_build_object('id',u.id,'names',u.names,'surnames',u.surnames,'email',u.email,'phone',u.phone,'role',u.role) FROM users u WHERE u.id=o.customer_id) AS customer,
 (SELECT json_build_object('id',u.id,'names',u.names,'surnames',u.surnames,'role',u.role) FROM users u WHERE u.id=o.seller_id) AS seller,
 COALESCE((SELECT json_agg(json_build_object('productId',i.product_id,'sku',i.sku,'name',i.name,'price',i.price_cents/100.0,'quantity',i.quantity)) FROM order_items i WHERE i.order_id=o.id),'[]'::json) AS items,
 COALESCE((SELECT json_agg(json_build_object('amount',i.amount_cents/100.0,'date',i.due_date) ORDER BY i.due_date) FROM installments i WHERE i.order_id=o.id),'[]'::json) AS installments,
 COALESCE((SELECT json_agg(json_build_object('code',d.code,'type',d.type,'value',d.value)) FROM order_discounts d WHERE d.order_id=o.id),'[]'::json) AS discounts
 FROM orders o JOIN users u ON u.id=o.customer_id`;
function details(order) {
 return {id:order.id,createdAt:order.created_at,customer:order.customer,seller:order.seller,paymentStatus:order.payment_status,status:order.delivery_status,department:order.department,province:order.province,district:order.district,address:order.address,delivery:order.delivery,notes:order.notes,subtotal:Number(order.subtotal_cents)/100,discount:Number(order.discount_cents)/100,total:Number(order.total_cents)/100,items:order.items,installments:order.installments,discounts:order.discounts};
}
async function orders(actor,filters={}) {
 requireRole(actor,['cliente','vendedor','admin']); return read(async db=>{let where='1=1',args=[];
 if(actor.role==='cliente') {where+=' AND o.customer_id=?';args.push(actor.id);} if(actor.role==='vendedor'){where+=' AND o.seller_id=?';args.push(actor.id);}
 if(filters.q) { where+=" AND ((o.id||u.names||u.surnames||o.created_at::text||o.payment_status||o.delivery_status) LIKE ? OR EXISTS(SELECT 1 FROM order_items i WHERE i.order_id=o.id AND i.name LIKE ?))"; args.push('%'+filters.q+'%','%'+filters.q+'%'); }
 for(const [input,col] of [['payment','payment_status'],['status','delivery_status']]) if(filters[input]) {where+=` AND o.${col}=?`;args.push(filters[input]);}
 if(filters.date) {where+=' AND substr(o.created_at::text,1,10)=?';args.push(filters.date);}
 return (await all(db,`${detailSelect} WHERE ${where} ORDER BY o.created_at DESC`,args)).map(details); });
}
async function orderDetail(actor,orderId) { requireRole(actor,['cliente','vendedor','admin']); return read(async db=>{const o=await one(db,detailSelect+' WHERE o.id=?',[orderId]); if(!o) fail('Pedido no encontrado.',404); canOrder(actor,o); return details(o); }); }
async function quote(db,body,actor,existing) {
 const customerId=existing?.customer_id||(actor.role==='cliente'?actor.id:body.customerId); const customer=await one(db,"SELECT * FROM users WHERE id=? AND role='cliente'",[customerId||'']); if(!customer) fail('Selecciona un cliente válido.');
 const list=body.items; if(!Array.isArray(list)||!list.length||list.length>100) fail('Agrega de 1 a 100 productos.'); const merged=new Map();
 for(const item of list) { const pid=String(item?.productId||item?.product?.id||''); if(!pid||pid.length>200) fail('Producto inválido.'); const qty=numeric(item.quantity,'Cantidad',1); if(!Number.isInteger(qty)||qty>1000000) fail('Cantidad entera requerida.'); merged.set(pid,(merged.get(pid)||0)+qty); }
 const previous=existing?await all(db,'SELECT * FROM order_items WHERE order_id=?',[existing.id]):[]; const lines=[]; let subtotal=0;
 for(const [pid,qty] of merged) { const p=await one(db,'SELECT * FROM products WHERE id=? AND active=1 FOR UPDATE',[pid||'']); if(!p) fail('Producto no disponible.'); const old=previous.find(i=>i.product_id===pid); const available=Number(p.stock)+Number(old?.quantity||0); if(qty>available) fail(`Stock insuficiente para ${p.name}. Disponible: ${available}.`);
  const unit=Number(old?.price_cents??p.price_cents); subtotal+=unit*qty; if(!Number.isSafeInteger(subtotal)||subtotal>2147483647) fail('Importe demasiado alto.'); lines.push({product:p,quantity:qty,price:unit}); }
 let selected=[]; if(body.codes!=null) { const codes=[...new Set((Array.isArray(body.codes)?body.codes:String(body.codes).split(',')).map(c=>String(c).trim()).filter(Boolean))]; if(codes.length>20) fail('Máximo 20 códigos.');
  selected=await Promise.all(codes.map(async code=>{ const d=await one(db,'SELECT * FROM discounts WHERE code=? AND active=1',[code]); if(!d) fail(`Código inválido: ${code}`); if(!await one(db,'SELECT user_id FROM user_discounts WHERE user_id=? AND discount_id=?',[customer.id,d.id])) fail(`El cliente debe guardar primero el código ${code}.`); return d; })); }
 else if(existing) selected=await all(db,'SELECT discount_id id,code,type,value FROM order_discounts WHERE order_id=?',[existing.id]);
 const raw=selected.reduce((sum,d)=>sum+(d.type==='Porcentaje'?Math.round(subtotal*d.value/100):Math.round(d.value*100)),0); const reduction=Math.min(raw,Math.floor(subtotal*0.2));
 const payment=actor.role==='cliente'?(existing?.payment_status||'Sin pago'):(body.paymentStatus||existing?.payment_status||'Sin pago'); if(actor.role==='cliente'&&body.paymentStatus&&body.paymentStatus!=='Sin pago') fail('Solo el personal puede registrar pagos.',403); if(!['Sin pago','En cuotas','Pago confirmado'].includes(payment)) fail('Estado de pago inválido.');
 const installments=payment==='En cuotas'?(body.installments||[]):[]; if(!Array.isArray(installments)||installments.length>100) fail('Cuotas inválidas.'); if(payment==='En cuotas'&&!installments.length) fail('Agrega monto y fecha de las cuotas.');
 const cuotas=installments.map(i=>{const amount=cents(i.amount,'Monto de cuota'); const date=new Date(i.date+'T12:00:00Z'); if(amount<=0||!/^\d{4}-\d{2}-\d{2}$/.test(i.date)||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==i.date) fail('Cuota inválida.');return {amount,date:i.date};});
 if(payment==='En cuotas'&&cuotas.reduce((sum,i)=>sum+i.amount,0)!==subtotal-reduction) fail('Las cuotas deben sumar exactamente el total del pedido.');
 return {customerId,lines,subtotal,reduction,total:subtotal-reduction,selected,payment,cuotas,department:text(body.department??existing?.department,'Departamento'),province:text(body.province??existing?.province,'Provincia'),district:text(body.district??existing?.district,'Distrito'),address:text(body.address??body.customer?.address??existing?.address,'Dirección'),delivery:text(body.delivery??existing?.delivery??'Delivery','Entrega'),notes:String(body.notes??body.customer?.notes??existing?.notes??'').trim().slice(0,500),previous};
}
async function writeLines(db,oid,q) { await run(db,'DELETE FROM order_items WHERE order_id=?',[oid]); await run(db,'DELETE FROM installments WHERE order_id=?',[oid]); await run(db,'DELETE FROM order_discounts WHERE order_id=?',[oid]);
 for(const line of q.lines) { const p=line.product; await run(db,'INSERT INTO order_items (order_id,product_id,sku,name,price_cents,quantity) VALUES (?,?,?,?,?,?)',[oid,p.id,p.sku,p.name,line.price,line.quantity]); await run(db,'UPDATE products SET stock=stock-? WHERE id=?',[line.quantity,p.id]); }
 for(const i of q.cuotas) await run(db,'INSERT INTO installments (id,order_id,amount_cents,due_date) VALUES (?,?,?,?)',[id(),oid,i.amount,i.date]);
 for(const d of q.selected) await run(db,'INSERT INTO order_discounts (order_id,discount_id,code,type,value) VALUES (?,?,?,?,?)',[oid,d.id,d.code,d.type,d.value]);
}
async function createOrder(body,actor) { requireRole(actor,['cliente','vendedor','admin']);  return tx(async db=>{ const q=await quote(db,body,actor); const oid='CAYO-'+id().slice(0,12).toUpperCase();
 await run(db,'INSERT INTO orders (id,customer_id,seller_id,created_at,payment_status,delivery_status,department,province,district,address,delivery,notes,subtotal_cents,discount_cents,total_cents) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',[oid,q.customerId,actor.role==='cliente'?null:actor.id,now(),q.payment,'Pendiente confirmación de pago',q.department,q.province,q.district,q.address,q.delivery,q.notes,q.subtotal,q.reduction,q.total]); await writeLines(db,oid,q); await audit(db,actor,'pedido.crear',oid); return {success:true,stored:true,orderId:oid,total:q.total/100}; }); }
async function updateOrder(body,actor,oid,cancel=false) { requireRole(actor,['cliente','vendedor','admin']);  return tx(async db=>{ const o=await one(db,'SELECT * FROM orders WHERE id=? FOR UPDATE',[oid]); if(!o) fail('Pedido no encontrado.',404); canOrder(actor,o);
 if(body.deliveryStatus&&!cancel) {requireRole(actor,['admin','vendedor']); const status=body.deliveryStatus; const index=states.indexOf(o.delivery_status); if(!states.includes(status)||status==='Cancelado'||states.indexOf(status)!==index+1||index>=3) fail('Transición de entrega no permitida.'); if(status==='Preparando envío'&&o.payment_status==='Sin pago') fail('Confirma el pago antes de preparar el envío.'); await run(db,'UPDATE orders SET delivery_status=? WHERE id=?',[status,oid]); await audit(db,actor,'pedido.entrega',oid); return {success:true};}
 if(o.payment_status!=='Sin pago'&&(actor.role==='cliente'||cancel)) fail('Contacta con la tienda para modificar un pedido con pago registrado.',409);
 if(o.delivery_status!=='Pendiente confirmación de pago') fail('Solo puedes modificar o cancelar antes de Preparando envío.',409);
 const old=await all(db,'SELECT * FROM order_items WHERE order_id=?',[oid]);
 if(cancel) {for(const i of old) await run(db,'UPDATE products SET stock=stock+? WHERE id=?',[i.quantity,i.product_id]); await run(db,"UPDATE orders SET delivery_status='Cancelado' WHERE id=?",[oid]); await audit(db,actor,'pedido.cancelar',oid); return {success:true};}
 const q=await quote(db,body,actor,o); if(o.payment_status!=='Sin pago'&&(q.total!==Number(o.total_cents)||q.payment==='Sin pago')) fail('No se puede alterar el importe de un pedido con pago registrado.',409); for(const i of old) await run(db,'UPDATE products SET stock=stock+? WHERE id=?',[i.quantity,i.product_id]);
 await run(db,'UPDATE orders SET payment_status=?,department=?,province=?,district=?,address=?,delivery=?,notes=?,subtotal_cents=?,discount_cents=?,total_cents=? WHERE id=?',[q.payment,q.department,q.province,q.district,q.address,q.delivery,q.notes,q.subtotal,q.reduction,q.total,oid]); await writeLines(db,oid,q); await audit(db,actor,'pedido.editar',oid); return {success:true}; }); }
async function categoriesList(actor){requireRole(actor,['admin']);return read(async db=>(await all(db,'SELECT c.id,c.name,COUNT(p.id) AS total FROM categories c LEFT JOIN products p ON p.category_id=c.id GROUP BY c.id,c.name ORDER BY c.name')).map(x=>({...x,total:Number(x.total)})));}
async function saveCategory(body,actor,editing){requireRole(actor,['admin']);const name=text(body.name,'Categoría',2,100);return tx(async db=>{const cid=editing?text(body.id,'ID',1,200):id();if(editing&&!await one(db,'SELECT id FROM categories WHERE id=?',[cid]))fail('Categoría no encontrada.',404);if(await one(db,'SELECT id FROM categories WHERE lower(name)=lower(?) AND id<>?',[name,cid]))fail('La categoría ya existe.',409);if(editing)await run(db,'UPDATE categories SET name=? WHERE id=?',[name,cid]);else await run(db,'INSERT INTO categories (id,name) VALUES (?,?)',[cid,name]);await audit(db,actor,'categoria.guardar',cid);return {success:true,id:cid};});}
async function deleteCategory(cid,actor){requireRole(actor,['admin']);return tx(async db=>{if(!cid||!await one(db,'SELECT id FROM categories WHERE id=?',[cid]))fail('Categoría no encontrada.',404);if(await one(db,'SELECT id FROM products WHERE category_id=? LIMIT 1',[cid]))fail('No puedes eliminar una categoría con productos.',409);await run(db,'DELETE FROM categories WHERE id=?',[cid]);await audit(db,actor,'categoria.eliminar',cid);return {success:true};});}
module.exports={saveProduct,discounts,saveDiscount,collectDiscount,orders,orderDetail,createOrder,updateOrder,categoriesList,saveCategory,deleteCategory};
