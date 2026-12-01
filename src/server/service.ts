import { trustedOrigin } from './request-security';
import * as neonAuth from './neon-auth';
import engine from './engine.cjs';
import { NextRequest, NextResponse } from 'next/server';
// Vercel has a read-only deployment filesystem. Keep the static repository
// catalogue available while the remaining SQLite modules are migrated to Neon.
const unavailable = async (..._args: any[]) => {
 throw new (engine as any).AppError('Este modulo requiere migracion a PostgreSQL. No se guardaran datos temporalmente.',503);
};
const cloudApi = {
 ...(engine as any),
 ...neonAuth,
 products: async (includeInactive = false) => {
  const {products} = await import('@/features/catalog/data/store');
  return products.filter(p => includeInactive || p.active !== false)
    .slice().sort((a,b) => a.name.localeCompare(b.name,'es'));
 },
 database: unavailable,
 saveProduct: unavailable,
 orders: unavailable,
 orderDetail: unavailable,
 createOrder: unavailable,
 updateOrder: unavailable,
 discounts: unavailable,
 saveDiscount: unavailable,
 collectDiscount: unavailable,
 setup: unavailable
};
export const api = (process.env.VERCEL === '1' ? cloudApi : (process.env.DATABASE_URL || process.env.NODE_ENV === 'production') ? {...(engine as any), ...neonAuth} : engine) as any;
export async function userFrom(request: NextRequest) { return api.session(request.cookies.get('cayo_session')?.value); }
export async function handle(request: NextRequest, action: (user: any, body: any) => Promise<any>) {
 try {
  if (!['GET','HEAD'].includes(request.method)) {
   
   if (!trustedOrigin(request)) return NextResponse.json({error:'Origen no permitido.'},{status:403});
   if (request.method !== 'DELETE' && !(request.headers.get('content-type') || '').includes('application/json')) return NextResponse.json({error:'Envía JSON.'},{status:415});
  }
  const user = await userFrom(request);
  const body = ['GET','HEAD','DELETE'].includes(request.method) ? {} : await request.json();
  return NextResponse.json(await action(user, body), {headers:{'Cache-Control':'no-store'}});
 } catch (error: any) {
  const status=error.status || (error instanceof SyntaxError ? 400 : 500);
  if(status===500) console.error('[cayo API]',error.message);
  return NextResponse.json({success:false,error:status===500?'Error interno. Revisa los registros del servidor.':error.message},{status});
 }
}
