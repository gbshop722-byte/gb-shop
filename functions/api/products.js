export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const category = url.searchParams.get('category') || 'all';
  const query = category === 'all'
    ? await env.DB.prepare('SELECT * FROM products ORDER BY is_flash DESC, sold_count DESC').all()
    : await env.DB.prepare('SELECT * FROM products WHERE category = ? ORDER BY is_flash DESC, sold_count DESC').bind(category).all();
  return Response.json({ products: query.results || [] });
}
