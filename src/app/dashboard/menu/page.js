'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { formatPrice } from '@/lib/utils';
import { prepareImageForUpload } from '@/lib/client-image';
import { UtensilsCrossed, ChefHat, Camera, Star } from 'lucide-react';

export default function DashboardMenuPage() {
  const { data: session } = useSession();
  const [menus, setMenus] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState(null);
  
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    categoryId: '',
    isAvailable: true,
    isRecommended: false,
    imageFile: null,
    imagePreview: '',
  });
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    if (session?.user?.shopId) {
      fetchMenus();
    }
  }, [session]);

  async function fetchMenus() {
    try {
      const res = await fetch(`/api/menus?shopId=${session.user.shopId}`);
      const data = await res.json();
      if (data.data) {
        setMenus(data.data.menus);
        setCategories(data.data.categories);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleOpenModal = (menu = null) => {
    if (menu) {
      setEditingMenu(menu);
      setForm({
        name: menu.name,
        description: menu.description || '',
        price: menu.price,
        categoryId: menu.category_id || '',
        isAvailable: menu.is_available,
        isRecommended: !!menu.is_recommended,
        imageFile: null,
        imagePreview: menu.image_url || '',
      });
    } else {
      setEditingMenu(null);
      setForm({
        name: '',
        description: '',
        price: '',
        categoryId: categories[0]?.id || '',
        isAvailable: true,
        isRecommended: false,
        imageFile: null,
        imagePreview: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const preparedFile = await prepareImageForUpload(file);
        setForm({
          ...form,
          imageFile: preparedFile,
          imagePreview: URL.createObjectURL(preparedFile),
        });
      } catch (err) {
        e.target.value = '';
        alert(err.message || 'ไม่สามารถเตรียมรูปภาพได้');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      let imageUrl = editingMenu?.image_url;

      // Upload image if changed
      if (form.imageFile) {
        const formData = new FormData();
        formData.append('file', form.imageFile);
        formData.append('type', 'menus');
        
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        const uploadData = await uploadRes.json();

        if (!uploadRes.ok) {
          throw new Error(uploadData.error || 'อัปโหลดรูปภาพไม่สำเร็จ');
        }

        imageUrl = uploadData.data.url;
      }

      const payload = {
        name: form.name,
        description: form.description,
        price: form.price,
        categoryId: form.categoryId || null,
        isAvailable: form.isAvailable,
        isRecommended: form.isRecommended,
        imageUrl,
      };

      const url = editingMenu ? `/api/menus/${editingMenu.id}` : '/api/menus';
      const method = editingMenu ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setIsModalOpen(false);
        fetchMenus(); // reload
      } else {
        const err = await res.json();
        alert(err.error);
      }
    } catch (err) {
      alert(err.message || 'เกิดข้อผิดพลาด');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('แน่ใจหรือไม่ที่จะลบเมนูนี้?')) return;
    try {
      await fetch(`/api/menus/${id}`, { method: 'DELETE' });
      fetchMenus();
    } catch (err) {
      alert('เกิดข้อผิดพลาด');
    }
  };

  const handleToggleAvailable = async (menu) => {
    try {
      await fetch(`/api/menus/${menu.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable: !menu.is_available }),
      });
      fetchMenus();
    } catch (err) {}
  };

  const handleToggleRecommended = async (menu) => {
    try {
      await fetch(`/api/menus/${menu.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRecommended: !menu.is_recommended }),
      });
      fetchMenus();
    } catch (err) {}
  };

  if (loading) return <div className="loading-overlay"><div className="spinner" /></div>;

  return (
    <div className="animate-fadeIn">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <h3 style={{ fontSize: '1.25rem' }}>รายการเมนูอาหาร</h3>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          + เพิ่มเมนู
        </button>
      </div>

      {menus.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon"><UtensilsCrossed size={48} /></div>
          <div className="empty-state-title">ยังไม่มีเมนูอาหาร</div>
          <div className="empty-state-text">เพิ่มเมนูแรกของคุณเพื่อเริ่มขาย</div>
          <button className="btn btn-primary mt-md" onClick={() => handleOpenModal()}>
            + เพิ่มเมนู
          </button>
        </div>
      ) : (
        <div className="table-container bg-white">
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: '80px' }}>รูป</th>
                <th>ชื่อเมนู</th>
                <th>หมวดหมู่</th>
                <th>ราคา</th>
                <th>สถานะ</th>
                <th style={{ textAlign: 'right' }}>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {menus.map(menu => (
                <tr key={menu.id}>
                  <td>
                    {menu.image_url ? (
                      <img src={menu.image_url} alt={menu.name} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
                    ) : (
                      <div style={{ width: '50px', height: '50px', background: 'var(--gray-200)', color: 'var(--text-tertiary)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ChefHat size={24} /></div>
                    )}
                  </td>
                  <td>
                    <div style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                      {menu.name}
                      {menu.is_recommended ? <Star size={14} fill="var(--warning-500)" color="var(--warning-500)" /> : null}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{menu.description}</div>
                  </td>
                  <td>{menu.category_name || '-'}</td>
                  <td style={{ fontWeight: 600 }}>{formatPrice(menu.price)}</td>
                  <td>
                    <button 
                      className={`badge ${menu.is_available ? 'badge-success' : 'badge-neutral'}`}
                      style={{ border: 'none', cursor: 'pointer' }}
                      onClick={() => handleToggleAvailable(menu)}
                    >
                      {menu.is_available ? 'เปิดขาย' : 'ปิดชั่วคราว'}
                    </button>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', alignItems: 'center' }}>
                      <button 
                        className="btn btn-ghost btn-sm" 
                        onClick={() => handleToggleRecommended(menu)}
                        title="ตั้งเป็นเมนูแนะนำ"
                        style={{ padding: '0.25rem', color: menu.is_recommended ? 'var(--warning-500)' : 'var(--text-tertiary)' }}
                      >
                        <Star size={18} fill={menu.is_recommended ? "currentColor" : "none"} />
                      </button>
                      <button className="btn btn-secondary btn-sm" onClick={() => handleOpenModal(menu)}>แก้ไข</button>
                      <button className="btn btn-ghost btn-sm text-danger" onClick={() => handleDelete(menu.id)}>ลบ</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal เพิ่ม/แก้ไข */}
      {isModalOpen && (
        <>
          <div className="modal-backdrop" onClick={() => setIsModalOpen(false)} />
          <div className="modal" style={{ position: 'fixed', top: '5vh', left: '50%', transform: 'translateX(-50%)' }}>
            <form onSubmit={handleSubmit}>
              <div className="modal-header">
                <h3>{editingMenu ? 'แก้ไขเมนู' : 'เพิ่มเมนูใหม่'}</h3>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setIsModalOpen(false)}>✕</button>
              </div>
              <div className="modal-body">
                <div className="form-group" style={{ textAlign: 'center' }}>
                  <label className="slip-upload" style={{ display: 'inline-block', padding: '1rem', width: '100%' }}>
                    {form.imagePreview ? (
                      <img src={form.imagePreview} alt="Preview" style={{ height: '120px', objectFit: 'contain', margin: '0 auto' }} />
                    ) : (
                      <div style={{ padding: '2rem 0', display: 'flex', flexDirection: 'column', alignItems: 'center', color: 'var(--text-secondary)' }}>
                        <div style={{ marginBottom: '0.5rem' }}><Camera size={32} /></div>
                        <div>เพิ่มรูปภาพ</div>
                      </div>
                    )}
                    <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
                  </label>
                </div>

                <div className="form-group">
                  <label className="form-label">ชื่อเมนู *</label>
                  <input type="text" className="form-input" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                </div>

                <div className="form-group">
                  <label className="form-label">รายละเอียด (optional)</label>
                  <textarea className="form-textarea" rows="2" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
                </div>

                <div className="grid grid-2 gap-md">
                  <div className="form-group">
                    <label className="form-label">ราคา (บาท) *</label>
                    <input type="number" step="0.01" className="form-input" required value={form.price} onChange={e => setForm({...form, price: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">หมวดหมู่</label>
                    <select className="form-select" value={form.categoryId} onChange={e => setForm({...form, categoryId: e.target.value})}>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input type="checkbox" id="isAvail" checked={form.isAvailable} onChange={e => setForm({...form, isAvailable: e.target.checked})} />
                    <label htmlFor="isAvail">เปิดขายทันที</label>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input type="checkbox" id="isRecom" checked={form.isRecommended} onChange={e => setForm({...form, isRecommended: e.target.checked})} />
                    <label htmlFor="isRecom" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Star size={14} fill="var(--warning-500)" color="var(--warning-500)" /> ตั้งเป็นเมนูแนะนำ
                    </label>
                  </div>
                </div>

              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>ยกเลิก</button>
                <button type="submit" className="btn btn-primary" disabled={formLoading}>
                  {formLoading ? 'กำลังบันทึก...' : 'บันทึก'}
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
