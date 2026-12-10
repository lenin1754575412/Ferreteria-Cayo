export default async function healthcheck(): Promise<Response> {
  return new Response("Hello from Neon Functions");
}
