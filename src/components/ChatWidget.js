'use client';

import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Poll for messages
  useEffect(() => {
    if (!isOpen) return;

    fetchMessages();
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, [isOpen]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const res = await fetch('/api/support');
      const data = await res.json();
      if (data.data) {
        setMessages(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const tempMessage = {
      id: Date.now(),
      sender: 'shop',
      message: newMessage,
      created_at: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, tempMessage]);
    setNewMessage('');
    setLoading(true);

    try {
      await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: tempMessage.message }),
      });
      await fetchMessages();
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="btn btn-primary"
        style={{
          position: 'fixed',
          bottom: '1.5rem',
          right: '1.5rem',
          width: '3.5rem',
          height: '3.5rem',
          borderRadius: '50%',
          display: isOpen ? 'none' : 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-lg)',
          zIndex: 1000,
          padding: 0
        }}
      >
        <MessageCircle size={28} color="white" />
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div style={{
          position: 'fixed',
          bottom: '1.5rem',
          right: '1.5rem',
          width: '350px',
          height: '500px',
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-xl)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          zIndex: 1000,
          border: '1px solid var(--border-light)'
        }}>
          {/* Header */}
          <div style={{
            padding: '1rem',
            background: 'linear-gradient(135deg, var(--primary-500), var(--primary-600))',
            color: 'white',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MessageCircle size={20} />
              <span style={{ fontWeight: 600 }}>คุยกับแอดมิน</span>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages Area */}
          <div style={{
            flex: 1,
            padding: '1rem',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
            background: 'var(--bg-primary)'
          }}>
            {messages.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-tertiary)', marginTop: '2rem' }}>
                <MessageCircle size={32} style={{ opacity: 0.5, marginBottom: '0.5rem' }} />
                <p>สอบถามปัญหาหรือรายละเอียดแพ็กเกจได้ทันที</p>
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} style={{
                  alignSelf: msg.sender === 'shop' ? 'flex-end' : 'flex-start',
                  maxWidth: '80%',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  <div style={{
                    background: msg.sender === 'shop' ? 'var(--primary-500)' : 'var(--bg-tertiary)',
                    color: msg.sender === 'shop' ? 'white' : 'var(--text-primary)',
                    padding: '0.5rem 0.75rem',
                    borderRadius: 'var(--radius-md)',
                    borderBottomRightRadius: msg.sender === 'shop' ? '0' : 'var(--radius-md)',
                    borderBottomLeftRadius: msg.sender === 'shop' ? 'var(--radius-md)' : '0',
                    fontSize: '0.9375rem',
                    wordBreak: 'break-word'
                  }}>
                    {msg.message}
                  </div>
                  <span style={{ 
                    fontSize: '0.7rem', 
                    color: 'var(--text-tertiary)', 
                    marginTop: '0.25rem',
                    alignSelf: msg.sender === 'shop' ? 'flex-end' : 'flex-start'
                  }}>
                    {new Date(msg.created_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={handleSend} style={{
            padding: '0.75rem',
            borderTop: '1px solid var(--border-light)',
            display: 'flex',
            gap: '0.5rem',
            background: 'var(--bg-secondary)'
          }}>
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="พิมพ์ข้อความ..."
              className="form-input"
              style={{ flex: 1, marginBottom: 0 }}
              disabled={loading}
            />
            <button 
              type="submit" 
              className="btn btn-primary btn-icon"
              disabled={loading || !newMessage.trim()}
              style={{ borderRadius: 'var(--radius-md)' }}
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
