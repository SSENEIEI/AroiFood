'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useCart } from '@/hooks/useCart';
import { formatPrice } from '@/lib/utils';
import { UtensilsCrossed, Store, ShoppingCart, FileText, Frown, Lock, Star } from 'lucide-react';

export default function ShopMenuPage() {
  const params = useParams();
  const router = useRouter();
  const { shopSlug } = params;

  const [shop, setShop] = useState(null);
  const [categories, setCategories] = useState([]);
  const [menus, setMenus] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [specialInput, setSpecialInput] = useState({});

  const searchParams = useSearchParams();
  const tableNumber = searchParams.get('table');

  const cart = useCart();

  useEffect(() => {
    fetchMenus();
  }, [shopSlug]);

  async function fetchMenus() {
    try {
      const res = await fetch(`/api/menus?shopSlug=${shopSlug}`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'ไม่พบร้านค้า');
        return;
      }

      setShop(data.data.shop);
      setCategories(data.data.categories);
      setMenus(data.data.menus);
    } catch (err) {
      setError('ไม่สามารถโหลดข้อมูลร้านค้าได้');
    } finally {
      setLoading(false);
    }
  }

  const filteredMenus = activeCategory === 'all'
    ? menus
    : menus.filter(m => String(m.category_id) === String(activeCategory));

  function handleAddToCart(menu) {
    const instructions = specialInput[menu.id] || '';
    cart.addItem(menu, instructions);
    setSpecialInput(prev => ({ ...prev, [menu.id]: '' }));
  }

  function handleCheckout() {
    // เก็บ cart data ลง sessionStorage แล้ว redirect ไป checkout
    sessionStorage.setItem('cart', JSON.stringify({
      items: cart.items,
      totalAmount: cart.totalAmount,
      shopId: shop.id,
      shopSlug: shop.slug,
      shopName: shop.name,
      promptpayId: shop.promptpay_id,
      promptpayName: shop.promptpay_name,
      tableNumber: tableNumber || null,
      tableMode: shop.table_mode || 'disabled',
    }));
    router.push(`/q/${shopSlug}/checkout${tableNumber ? `?table=${tableNumber}` : ''}`);
  }

  if (loading) {
    return (
      <div className="loading-overlay" style={{ minHeight: '100vh' }}>
        <div className="spinner" />
        <p>กำลังโหลดเมนู...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="loading-overlay" style={{ minHeight: '100vh' }}>
        <div className="empty-state-icon"><Frown size={48} /></div>
        <h3>{error}</h3>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
          กรุณาตรวจสอบ QR Code แล้วลองใหม่
        </p>
      </div>
    );
  }

  if (!shop.is_open || shop.status !== 'active') {
    return (
      <div className="loading-overlay" style={{ minHeight: '100vh' }}>
        <div className="empty-state-icon"><Lock size={48} /></div>
        <h3>ร้านปิดให้บริการชั่วคราว</h3>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
          กรุณาลองใหม่ภายหลัง
        </p>
      </div>
    );
  }

  return (
    <div style={{ paddingBottom: cart.totalItems > 0 ? '5rem' : '0' }}>
      {/* Shop Header */}
      <div className="shop-header">
        {shop.logo_url && (
          <img src={shop.logo_url} alt={shop.name} className="shop-logo" />
        )}
        <h1 className="shop-name">{shop.name}</h1>
        {shop.description && (
          <p className="shop-description">{shop.description}</p>
        )}
      </div>

      {/* Table Banner */}
      {tableNumber && (
        <div style={{
          background: 'linear-gradient(135deg, var(--primary-500), var(--primary-700))',
          color: 'white',
          padding: '0.75rem 1rem',
          textAlign: 'center',
          fontSize: '0.9375rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
        }}>
          🪑 กำลังสั่งอาหารสำหรับ โต๊ะ {tableNumber}
        </div>
      )}

      {/* Category Tabs */}
      <div className="category-tabs">
        <button
          className={`category-tab ${activeCategory === 'all' ? 'active' : ''}`}
          onClick={() => setActiveCategory('all')}
        >
          ทั้งหมด
        </button>
        {categories.map(cat => (
          <button
            key={cat.id}
            className={`category-tab ${String(activeCategory) === String(cat.id) ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Menu Grid */}
      <div style={{ padding: '1rem' }}>
        {filteredMenus.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><UtensilsCrossed size={48} /></div>
            <div className="empty-state-title">ยังไม่มีเมนูในหมวดนี้</div>
          </div>
        ) : (
          <div className="menu-grid">
            {filteredMenus.map(menu => (
              <div
                key={menu.id}
                className={`menu-card relative ${!menu.is_available ? 'menu-card-unavailable' : ''}`}
              >
                <div
                  style={{
                    width: '100%',
                    height: '120px',
                    background: menu.image_url
                      ? `url(${menu.image_url}) center/cover`
                      : 'linear-gradient(135deg, var(--primary-100), var(--primary-200))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2.5rem',
                  }}
                >
                  {!menu.image_url && <Store size={32} color="var(--primary-400)" />}
                </div>
                <div className="menu-card-body">
                  <div className="menu-card-name" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <span>{menu.name}</span>
                    {menu.is_recommended ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.65rem', background: '#fef3c7', color: '#b45309', padding: '0.125rem 0.375rem', borderRadius: '1rem', fontWeight: 600, whiteSpace: 'nowrap', marginTop: '0.125rem' }}>
                        <Star size={10} fill="currentColor" /> แนะนำ
                      </span>
                    ) : null}
                  </div>
                  {menu.description && (
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '0.25rem' }}>
                      {menu.description}
                    </p>
                  )}
                  <div className="menu-card-price">{formatPrice(menu.price)}</div>

                  {menu.is_available && (
                    <div style={{ marginTop: '0.5rem' }}>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="หมายเหตุ เช่น ไม่ใส่ผักชี"
                        value={specialInput[menu.id] || ''}
                        onChange={(e) => setSpecialInput(prev => ({ ...prev, [menu.id]: e.target.value }))}
                        style={{ fontSize: '0.75rem', padding: '0.375rem 0.5rem', marginBottom: '0.375rem' }}
                      />
                      <button
                        className="btn btn-primary btn-sm btn-full"
                        onClick={() => handleAddToCart(menu)}
                      >
                        + เพิ่ม
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cart Bar */}
      {cart.totalItems > 0 && !showCart && (
        <div className="cart-bar" onClick={() => setShowCart(true)}>
          <div className="cart-info">
            <div className="cart-count">{cart.totalItems}</div>
            <span>ดูตะกร้า</span>
          </div>
          <div className="cart-total">{formatPrice(cart.totalAmount)}</div>
        </div>
      )}

      {/* Cart Drawer */}
      {showCart && (
        <>
          <div
            className="modal-backdrop"
            onClick={() => setShowCart(false)}
            style={{ alignItems: 'flex-end', padding: 0 }}
          />
          <div className="cart-drawer">
            <div className="cart-drawer-header">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><ShoppingCart size={20} /> ตะกร้าของคุณ</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowCart(false)}>✕</button>
            </div>
            <div className="cart-drawer-body">
              {cart.items.map((item, index) => (
                <div key={index} className="cart-item">
                  <div className="cart-item-info">
                    <div className="cart-item-name">{item.menuName}</div>
                    <div className="cart-item-price">{formatPrice(item.price)} / ชิ้น</div>
                    {item.specialInstructions && (
                      <div className="cart-item-special" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><FileText size={12} /> {item.specialInstructions}</div>
                    )}
                  </div>
                  <div className="cart-quantity-control">
                    <button
                      className="cart-quantity-btn"
                      onClick={() => cart.updateQuantity(index, item.quantity - 1)}
                    >
                      −
                    </button>
                    <span className="cart-quantity-value">{item.quantity}</span>
                    <button
                      className="cart-quantity-btn"
                      onClick={() => cart.updateQuantity(index, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="cart-drawer-footer">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '1.125rem', fontWeight: 700 }}>
                <span>รวมทั้งหมด</span>
                <span style={{ color: 'var(--primary-600)' }}>{formatPrice(cart.totalAmount)}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  className="btn btn-secondary"
                  onClick={() => { cart.clearCart(); setShowCart(false); }}
                >
                  ล้างตะกร้า
                </button>
                <button
                  className="btn btn-primary btn-lg"
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                  onClick={handleCheckout}
                >
                  <Store size={20} /> สั่งอาหาร ({cart.totalItems} รายการ)
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
