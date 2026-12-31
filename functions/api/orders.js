export async function onRequestPost({ request, env }) {
  const { user_id = 'guest', address, items = [], coupon_applied = 0 } = await request.json().catch(() => ({}));
  if (!address || !Array.isArray(items) || items.length === 0) {
    return Response.json({ ok: false, error: 'Invalid order payload' }, { status: 400 });
  }
  let subtotal = 0;
  const statements = [];
  for (const item of items) {
    const product = await env.DB.prepare('SELECT id, price, stock FROM products WHERE id = ?').bind(item.id).first();
    if (!product || product.stock < item.qty) {
      return Response.json({ ok: false, error: `Insufficient stock for ${item.id}` }, { status: 409 });
    }
    subtotal += product.price * item.qty;
    statements.push(
      env.DB.prepare('UPDATE products SET stock = stock - ?, sold_count = sold_count + ? WHERE id = ? AND stock >= ?')
        .bind(item.qty, item.qty, item.id, item.qty)
    );
  }
  const total = Math.max(0, subtotal - Number(coupon_applied || 0));
  const orderId = 'ord_' + crypto.randomUUID().slice(0, 8);
  statements.push(
    env.DB.prepare('INSERT INTO orders (id, user_id, total_amount, coupon_applied, status, address, items_json) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(orderId, user_id, total, Number(coupon_applied || 0), 'pending', address, JSON.stringify(items))
  );
  await env.DB.batch(statements);
  return Response.json({ ok: true, order_id: orderId, total_amount: total });
}
