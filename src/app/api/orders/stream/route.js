export const dynamic = 'force-dynamic';
import { getToken } from 'next-auth/jwt';
import { query } from '@/lib/db';

/**
 * GET /api/orders/stream — Server-Sent Events สำหรับ Real-time order updates
 * 
 * ใช้ polling ภายใน SSE connection เพื่อส่ง update ให้ client
 * ?shopId=xxx → ร้านค้ารับ update ออเดอร์ทั้งหมด
 * ?orderId=xxx → ลูกค้าติดตามสถานะออเดอร์เฉพาะ
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const shopId = searchParams.get('shopId');
  const orderId = searchParams.get('orderId');

  if (!shopId && !orderId) {
    return new Response('ต้องระบุ shopId หรือ orderId', { status: 400 });
  }

  if (shopId) {
    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return new Response('กรุณาเข้าสู่ระบบ', { status: 401 });
    }
    if (token.role !== 'admin' && String(token.shopId) !== String(shopId)) {
      return new Response('ไม่มีสิทธิ์ดูออเดอร์ร้านนี้', { status: 403 });
    }
  }

  const encoder = new TextEncoder();
  let intervalId;
  let lastData = '';

  const stream = new ReadableStream({
    async start(controller) {
      // ส่ง initial connection event
      controller.enqueue(
        encoder.encode(`event: connected
data: ${JSON.stringify({ message: 'connected' })}

`)
      );

      // Poll ทุก 3 วินาที
      intervalId = setInterval(async () => {
        try {
          let data;

          if (shopId) {
            // ดึงออเดอร์ร้านวันนี้ (สำหรับ merchant dashboard)
            const orders = await query(
              `SELECT o.id, o.order_number, o.queue_number, o.customer_name, o.total_amount, 
                      o.status, o.slip_url, o.notes, o.created_at, o.updated_at,
                      o.order_type, o.table_id,
                      st.table_number, st.table_name,
                      GROUP_CONCAT(
                        CONCAT(oi.menu_name, ' x', oi.quantity) 
                        SEPARATOR ', '
                      ) as items_summary
               FROM orders o
               LEFT JOIN order_items oi ON o.id = oi.order_id
               LEFT JOIN shop_tables st ON o.table_id = st.id
               WHERE o.shop_id = ? AND o.order_date = CURDATE()
               GROUP BY o.id, st.table_number, st.table_name
               ORDER BY 
                 FIELD(o.status, 'pending_confirm', 'preparing', 'ready', 'pending_payment', 'completed', 'cancelled'),
                 o.created_at DESC`,
              [shopId]
            );
            data = JSON.stringify(orders);
          } else if (orderId) {
            // ดึงสถานะออเดอร์เฉพาะ (สำหรับลูกค้า)
            const orders = await query(
              'SELECT id, order_number, queue_number, status, total_amount, updated_at FROM orders WHERE id = ?',
              [orderId]
            );
            data = JSON.stringify(orders[0] || null);
          }

          // ส่งเฉพาะเมื่อข้อมูลเปลี่ยน
          if (data !== lastData) {
            lastData = data;
            controller.enqueue(
              encoder.encode(`event: update
data: ${data}

`)
            );
          }

          // Heartbeat
          controller.enqueue(encoder.encode(`: heartbeat

`));
        } catch (error) {
          console.error('SSE poll error:', error);
        }
      }, 3000);
    },
    cancel() {
      if (intervalId) clearInterval(intervalId);
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
