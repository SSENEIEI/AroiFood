'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { QRCodeSVG } from 'qrcode.react';
import Swal from 'sweetalert2';
import { Table2, Plus, Trash2, Download, QrCode, Settings, Edit3, Check, X, Printer } from 'lucide-react';

export default function DashboardTablesPage() {
  const { data: session } = useSession();
  const [tables, setTables] = useState([]);
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addCount, setAddCount] = useState(1);
  const [editingTable, setEditingTable] = useState(null);
  const [editName, setEditName] = useState('');
  const printRef = useRef();

  useEffect(() => {
    if (session?.user?.shopId) {
      fetchData();
    }
  }, [session]);

  async function fetchData() {
    try {
      const [tablesRes, shopRes] = await Promise.all([
        fetch(`/api/tables?shopId=${session.user.shopId}`),
        fetch(`/api/shops/${session.user.shopId}`),
      ]);
      const tablesData = await tablesRes.json();
      const shopData = await shopRes.json();
      setTables(tablesData.data || []);
      setShop(shopData.data || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleTableModeChange(mode) {
    try {
      const res = await fetch(`/api/shops/${session.user.shopId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tableMode: mode }),
      });
      if (res.ok) {
        setShop(prev => ({ ...prev, table_mode: mode }));
        Swal.fire({ icon: 'success', title: 'สำเร็จ', text: 'เปลี่ยนโหมดโต๊ะสำเร็จ', timer: 1500, showConfirmButton: false });
      }
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'ผิดพลาด', text: 'เกิดข้อผิดพลาด' });
    }
  }

  async function handleAddTables() {
    if (addCount < 1 || addCount > 50) return;
    try {
      const res = await fetch('/api/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shopId: session.user.shopId, count: addCount }),
      });
      const data = await res.json();
      if (res.ok) {
        Swal.fire({ icon: 'success', title: 'สำเร็จ', text: data.message, timer: 1500, showConfirmButton: false });
        fetchData();
      } else {
        Swal.fire({ icon: 'error', title: 'ผิดพลาด', text: data.error });
      }
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'ผิดพลาด', text: 'เกิดข้อผิดพลาด' });
    }
  }

  async function handleDeleteTable(tableId, tableName) {
    const result = await Swal.fire({
      title: `ลบ ${tableName}?`,
      text: 'ออเดอร์ที่เชื่อมกับโต๊ะนี้จะยังคงอยู่',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      confirmButtonText: 'ลบ',
      cancelButtonText: 'ยกเลิก',
    });
    if (!result.isConfirmed) return;

    try {
      const res = await fetch('/api/tables', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tableId }),
      });
      if (res.ok) {
        setTables(prev => prev.filter(t => t.id !== tableId));
        Swal.fire({ icon: 'success', title: 'ลบสำเร็จ', timer: 1200, showConfirmButton: false });
      }
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'ผิดพลาด', text: 'เกิดข้อผิดพลาด' });
    }
  }

  async function handleUpdateTableName(tableId) {
    try {
      const res = await fetch('/api/tables', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tableId, tableName: editName }),
      });
      if (res.ok) {
        setTables(prev => prev.map(t => t.id === tableId ? { ...t, table_name: editName } : t));
        setEditingTable(null);
      }
    } catch (err) {
      console.error(err);
    }
  }

  function getTableQRUrl(tableNumber) {
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}/q/${shop?.slug}?table=${tableNumber}`;
  }

  function downloadSingleQR(tableNumber, tableName) {
    const svgEl = document.getElementById(`table-qr-${tableNumber}`);
    if (!svgEl) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `QR-${shop?.name}-${tableName}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  }

  function handlePrintAll() {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const qrCards = tables.filter(t => t.is_active).map(t => {
      const url = getTableQRUrl(t.table_number);
      return `
        <div style="display:inline-block;width:45%;margin:2%;padding:20px;border:2px solid #ddd;border-radius:12px;text-align:center;page-break-inside:avoid;">
          <h3 style="margin:0 0 8px 0;font-size:18px;">${shop?.name || 'ร้านค้า'}</h3>
          <div style="margin:10px 0;">
            <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}" width="200" height="200" />
          </div>
          <h2 style="margin:8px 0 4px 0;font-size:24px;color:#e85d04;">${t.table_name || 'โต๊ะ ' + t.table_number}</h2>
          <p style="margin:0;font-size:12px;color:#666;">สแกนเพื่อสั่งอาหาร</p>
        </div>
      `;
    });

    printWindow.document.write(`
      <html>
      <head><title>QR Code - ${shop?.name || 'ร้านค้า'}</title></head>
      <body style="font-family:sans-serif;padding:20px;">
        <div style="text-align:center;">
          ${qrCards.join('')}
        </div>
        <script>
          setTimeout(() => { window.print(); }, 1000);
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  }

  if (loading) {
    return <div className="loading-overlay"><div className="spinner" /><p>กำลังโหลด...</p></div>;
  }

  const tableMode = shop?.table_mode || 'disabled';
  const activeTables = tables.filter(t => t.is_active);

  return (
    <div className="animate-fadeIn">
      {/* Table Mode Setting */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Settings size={20} /> โหมดการสั่งอาหาร
        </div>
        <div className="card-body">
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1rem' }}>
            เลือกรูปแบบการให้บริการลูกค้าที่ร้านของคุณ
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
            {/* Disabled */}
            <button
              className={`card ${tableMode === 'disabled' ? '' : ''}`}
              onClick={() => handleTableModeChange('disabled')}
              style={{
                padding: '1rem',
                cursor: 'pointer',
                border: tableMode === 'disabled' ? '2px solid var(--primary-500)' : '2px solid var(--border-light)',
                background: tableMode === 'disabled' ? 'var(--primary-50)' : 'var(--bg-secondary)',
                textAlign: 'center',
                transition: 'all 0.2s',
              }}
            >
              <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>📱</div>
              <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>ไม่ใช้โต๊ะ</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                QR เดียว สั่งแล้วรับหน้าร้าน
              </div>
            </button>

            {/* Pickup */}
            <button
              onClick={() => handleTableModeChange('pickup')}
              style={{
                padding: '1rem',
                cursor: 'pointer',
                border: tableMode === 'pickup' ? '2px solid var(--primary-500)' : '2px solid var(--border-light)',
                background: tableMode === 'pickup' ? 'var(--primary-50)' : 'var(--bg-secondary)',
                borderRadius: 'var(--radius-lg)',
                textAlign: 'center',
                transition: 'all 0.2s',
              }}
            >
              <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🪑</div>
              <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>สแกนที่โต๊ะ + รับเอง</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                ลูกค้าสแกน QR โต๊ะ สั่งแล้วไปรับเอง
              </div>
            </button>

            {/* Serve */}
            <button
              onClick={() => handleTableModeChange('serve')}
              style={{
                padding: '1rem',
                cursor: 'pointer',
                border: tableMode === 'serve' ? '2px solid var(--primary-500)' : '2px solid var(--border-light)',
                background: tableMode === 'serve' ? 'var(--primary-50)' : 'var(--bg-secondary)',
                borderRadius: 'var(--radius-lg)',
                textAlign: 'center',
                transition: 'all 0.2s',
              }}
            >
              <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🍽️</div>
              <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>สแกนที่โต๊ะ + เสิร์ฟ</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                ลูกค้าสแกน QR โต๊ะ สั่งแล้วพนักงานเสิร์ฟ
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Table Management */}
      {tableMode !== 'disabled' && (
        <>
          {/* Add Tables */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-header" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Table2 size={20} /> จัดการโต๊ะ ({activeTables.length} โต๊ะ)
            </div>
            <div className="card-body">
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end', marginBottom: '1rem' }}>
                <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                  <label className="form-label">จำนวนโต๊ะที่ต้องการเพิ่ม</label>
                  <input
                    type="number"
                    className="form-input"
                    min="1"
                    max="50"
                    value={addCount}
                    onChange={(e) => setAddCount(parseInt(e.target.value) || 1)}
                  />
                </div>
                <button
                  className="btn btn-primary"
                  onClick={handleAddTables}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', whiteSpace: 'nowrap' }}
                >
                  <Plus size={18} /> เพิ่มโต๊ะ
                </button>
              </div>

              {/* Tables List */}
              {tables.length === 0 ? (
                <div className="empty-state" style={{ padding: '2rem' }}>
                  <div className="empty-state-icon"><Table2 size={48} /></div>
                  <div className="empty-state-title">ยังไม่มีโต๊ะ</div>
                  <div className="empty-state-text">กดปุ่ม "เพิ่มโต๊ะ" เพื่อเริ่มต้น</div>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  {tables.map(table => (
                    <div
                      key={table.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.75rem 1rem',
                        background: table.is_active ? 'var(--bg-secondary)' : 'var(--bg-tertiary)',
                        borderRadius: 'var(--radius-md)',
                        opacity: table.is_active ? 1 : 0.5,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
                        <div style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: 'var(--radius-full)',
                          background: 'var(--primary-100)',
                          color: 'var(--primary-600)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: '0.875rem',
                        }}>
                          {table.table_number}
                        </div>
                        {editingTable === table.id ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                            <input
                              type="text"
                              className="form-input"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              style={{ fontSize: '0.875rem', padding: '0.375rem 0.5rem' }}
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleUpdateTableName(table.id);
                                if (e.key === 'Escape') setEditingTable(null);
                              }}
                            />
                            <button className="btn btn-ghost btn-sm" onClick={() => handleUpdateTableName(table.id)}>
                              <Check size={16} />
                            </button>
                            <button className="btn btn-ghost btn-sm" onClick={() => setEditingTable(null)}>
                              <X size={16} />
                            </button>
                          </div>
                        ) : (
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{table.table_name || `โต๊ะ ${table.table_number}`}</div>
                          </div>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: '0.375rem' }}>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => { setEditingTable(table.id); setEditName(table.table_name || `โต๊ะ ${table.table_number}`); }}
                          title="แก้ไขชื่อ"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => downloadSingleQR(table.table_number, table.table_name || `โต๊ะ ${table.table_number}`)}
                          title="ดาวน์โหลด QR"
                        >
                          <Download size={14} />
                        </button>
                        <button
                          className="btn btn-ghost btn-sm text-danger"
                          onClick={() => handleDeleteTable(table.id, table.table_name || `โต๊ะ ${table.table_number}`)}
                          title="ลบโต๊ะ"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* QR Codes Preview */}
          {activeTables.length > 0 && (
            <div className="card">
              <div className="card-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <QrCode size={20} /> QR Code ประจำโต๊ะ
                </span>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={handlePrintAll}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}
                >
                  <Printer size={16} /> พิมพ์ทั้งหมด
                </button>
              </div>
              <div className="card-body">
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                  ดาวน์โหลด QR Code แต่ละโต๊ะ แล้วพิมพ์นำไปวางที่โต๊ะ ลูกค้าสแกนสั่งอาหารได้ทันที
                </p>
                <div ref={printRef} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
                  {activeTables.map(table => (
                    <div
                      key={table.id}
                      style={{
                        textAlign: 'center',
                        padding: '1rem',
                        background: 'var(--bg-secondary)',
                        borderRadius: 'var(--radius-lg)',
                        border: '1px solid var(--border-light)',
                      }}
                    >
                      <div style={{ background: 'white', padding: '0.75rem', display: 'inline-block', borderRadius: 'var(--radius-md)', marginBottom: '0.5rem' }}>
                        <QRCodeSVG
                          id={`table-qr-${table.table_number}`}
                          value={getTableQRUrl(table.table_number)}
                          size={140}
                          level="M"
                          includeMargin={true}
                        />
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--primary-600)' }}>
                        {table.table_name || `โต๊ะ ${table.table_number}`}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', marginTop: '0.25rem', wordBreak: 'break-all' }}>
                        สแกนเพื่อสั่งอาหาร
                      </div>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => downloadSingleQR(table.table_number, table.table_name || `โต๊ะ ${table.table_number}`)}
                        style={{ marginTop: '0.5rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem', margin: '0.5rem auto 0' }}
                      >
                        <Download size={12} /> ดาวน์โหลด
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {tableMode === 'disabled' && (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📱</div>
            <h3 style={{ marginBottom: '0.5rem' }}>โหมดไม่ใช้โต๊ะ</h3>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto' }}>
              ลูกค้าสแกน QR Code หลักของร้าน สั่งอาหาร แล้วรับที่เคาน์เตอร์ หากต้องการเพิ่มโต๊ะ กรุณาเลือกโหมดด้านบน
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
