import * as neonCatalog from './neon-catalog';
import { trustedOrigin } from './request-security';
import * as neonAuth from './neon-auth';
import engine from './engine.cjs';
import commerce from './neon-commerce.cjs';
import { NextRequest, NextResponse } from 'next/server';
// Vercel has a read-only deployment filesystem. Keep the static repository
// catalogue available while the remaining SQLite modules are migrated to Neon.
const unavailable = async (..._args: any[]) => {
 throw new (engine as any).AppError('Este modulo requiere migracion a PostgreSQL. No se guardaran datos temporalmente.',503);
};
const useNeon = process.env.VERCEL === '1' || process.env.CAYO_USE_NEON === '1';
export const useNeonCommerce = useNeon && process.env.CAYO_NEON_COMMERCE === '1';
const cloudApi = {
 ...(engine as any),
 ...neonAuth,
 products: neonCatalog.products,
 database: unavailable,
 saveProduct: unavailable,
 orders: unavailable,
 orderDetail: unavailable,
 createOrder: unavailable,
 updateOrder: unavailable,
 discounts: unavailable,
 saveDiscount: unavailable,
 collectDiscount: unavailable,
 setup: unavailable,
 ...(useNeonCommerce ? commerce : {})
};
export const api = (useNeon ? cloudApi : engine) as any;
export async function userFrom(request: NextRequest) { return api.session(request.cookies.get('cayo_session')?.value); }
export async function handle(request: NextRequest, action: (user: any, body: any) => Promise<any>) {
 try {
  if (!['GET','HEAD'].includes(request.method)) {
   
   if (!trustedOrigin(request)) return NextResponse.json({error:'Origen no permitido.'},{status:403});
   if (request.method !== 'DELETE' && !(request.headers.get('content-type') || '').includes('application/json')) return NextResponse.json({error:'Envía JSON.'},{status:415});
  }
  const user = await userFrom(request);
  const body = ['GET','HEAD','DELETE'].includes(request.method) ? {} : await request.json();
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
   return NextResponse.json({success:false,error:'Envía un objeto JSON.'},{status:400});
  }
  return NextResponse.json(await action(user, body), {headers:{'Cache-Control':'no-store'}});
 } catch (error: any) {
  const status=error.status || (error instanceof SyntaxError ? 400 : 500);
  if(status===500) console.error('[cayo API]',error.message);
  return NextResponse.json({success:false,error:status===500?'Error interno. Revisa los registros del servidor.':error.message},{status});
 }
}
