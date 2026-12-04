import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { 
  X, QrCode, Download, Printer, Copy, Check, ExternalLink, 
  Smartphone, Globe, ShieldCheck, Sparkles 
} from 'lucide-react';

export const SYSTEM_LANDING_URL = 'https://hiring.impactprophcrm.com/register';

export default function QRCodeModal({ isOpen, onClose }) {
  const [copied, setCopied] = useState(false);
  const qrCanvasRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const targetUrl = SYSTEM_LANDING_URL;

  const handleCopy = () => {
    navigator.clipboard.writeText(targetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleDownload = () => {
    const tempCanvas = qrCanvasRef.current?.querySelector('canvas');
    if (!tempCanvas) return;

    const exportSize = 1024;
    const padding = 64;
    const qrDrawSize = exportSize - padding * 2;

    const canvas = document.createElement('canvas');
    canvas.width = exportSize;
    canvas.height = exportSize;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, exportSize, exportSize);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tempCanvas, padding, padding, qrDrawSize, qrDrawSize);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hireimpact-system-qr.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handlePrint = () => {
    window.print();
  };

  return createPortal(
    <div 
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'var(--bg-modal-backdrop)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        overflowY: 'auto'
      }}
    >
      <div 
        className="glass-panel animate-scale-up" 
        style={{
          width: '100%',
          maxWidth: '520px',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-strong)',
          borderRadius: '24px',
          boxShadow: 'var(--shadow-float)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '90vh',
          margin: 'auto',
          position: 'relative',
          padding: 0
        }}
      >
        {/* Modal Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--bg-subtle)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '11px',
              background: 'var(--gradient-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)'
            }}>
              <QrCode size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>
                Official System QR Code
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Scan to open the HireImpact Registration Form
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border-color)',
              borderRadius: '10px',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '24px', overflowY: 'auto' }}>
          
          {/* QR Display Card with Team Collage Photo Background */}
          <div style={{
            position: 'relative',
            borderRadius: '20px',
            overflow: 'hidden',
            padding: '24px 20px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            boxShadow: '0 14px 32px rgba(15, 23, 42, 0.35)',
            background: '#0F172A'
          }}>
            <img 
              src="/img/qr_bg.jpg" 
              alt="HireImpact Team" 
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: 'brightness(0.75) contrast(1.1)'
              }}
            />
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(135deg, rgba(30, 58, 138, 0.84) 0%, rgba(15, 23, 42, 0.90) 100%)'
            }} />

            <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '16px',
                background: 'rgba(255, 255, 255, 0.16)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: '#FFFFFF',
                fontSize: '0.72rem',
                fontWeight: 700,
                marginBottom: '14px',
                letterSpacing: '0.04em'
              }}>
                <Sparkles size={13} color="#FBBF24" />
                <span>HIREIMPACT TEAM & CULTURE</span>
              </div>

              <div 
                ref={qrCanvasRef}
                style={{
                  background: '#FFFFFF',
                  padding: '16px',
                  borderRadius: '18px',
                  boxShadow: '0 16px 36px rgba(0, 0, 0, 0.45)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <QRCodeCanvas
                  value={targetUrl}
                  size={210}
                  level="H"
                  includeMargin={false}
                  imageSettings={{
                    src: '/img/logo.jpg',
                    height: 44,
                    width: 44,
                    excavate: true
                  }}
                />
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginTop: '14px',
                padding: '6px 16px',
                borderRadius: '999px',
                background: 'rgba(0, 0, 0, 0.45)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#FFFFFF',
                fontSize: '0.78rem',
                fontWeight: 600,
                backdropFilter: 'blur(8px)'
              }}>
                <Smartphone size={14} color="#60A5FA" />
                <span>Point phone camera to open registration form</span>
              </div>
            </div>
          </div>

          {/* Fixed Destination URL */}
          <div style={{ marginTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{ 
                fontSize: '0.76rem', 
                fontWeight: 700, 
                color: 'var(--text-muted)', 
                textTransform: 'uppercase', 
                letterSpacing: '0.06em'
              }}>
                Permanent Registration Link
              </label>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.74rem', color: 'var(--accent-green)', fontWeight: 700 }}>
                <ShieldCheck size={13} /> Verified URL
              </span>
            </div>
            
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border-strong)',
              borderRadius: '12px',
              padding: '10px 14px'
            }}>
              <Globe size={16} style={{ color: 'var(--accent-blue)', flexShrink: 0 }} />
              <input
                type="text"
                readOnly
                value={targetUrl}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--accent-blue)',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  fontFamily: 'var(--font-mono)',
                  width: '100%',
                  outline: 'none'
                }}
              />
              <button
                onClick={handleCopy}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: copied ? 'var(--accent-green)' : 'rgba(37, 99, 235, 0.12)',
                  border: copied ? '1px solid var(--accent-green)' : '1px solid rgba(37, 99, 235, 0.3)',
                  color: copied ? '#fff' : 'var(--accent-blue)',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  flexShrink: 0,
                  transition: 'all 0.2s'
                }}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <a
                href={targetUrl}
                target="_blank"
                rel="noreferrer"
                title="Open link in new tab"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-muted)',
                  padding: '6px 8px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  flexShrink: 0,
                  transition: 'all 0.2s'
                }}
              >
                <ExternalLink size={14} />
              </a>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '20px' }}>
            <button
              onClick={handleDownload}
              className="btn btn-primary"
              style={{
                padding: '12px 16px',
                borderRadius: '12px',
                fontSize: '0.88rem'
              }}
            >
              <Download size={16} />
              Download PNG
            </button>
            <button
              onClick={handlePrint}
              className="btn btn-outline"
              style={{
                padding: '12px 16px',
                borderRadius: '12px',
                fontSize: '0.88rem'
              }}
            >
              <Printer size={16} />
              Print Poster
            </button>
          </div>

        </div>
      </div>
    </div>,
    document.body
  );
}
