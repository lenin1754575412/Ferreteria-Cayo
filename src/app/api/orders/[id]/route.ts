import {NextRequest} from 'next/server'; import {api,handle} from '@/server/service';
export const runtime='nodejs'; export const dynamic='force-dynamic';
type Context={params: Promise<{id:string}>};
export async function GET(r:NextRequest,c:Context){return handle(r,async u=>({order:await api.orderDetail(u,(await c.params).id)}));}
export async function PATCH(r:NextRequest,c:Context){return handle(r,async(u,b)=>api.updateOrder(b,u,(await c.params).id));}
export async function DELETE(r:NextRequest,c:Context){return handle(r,async u=>api.updateOrder({},u,(await c.params).id,true));}
