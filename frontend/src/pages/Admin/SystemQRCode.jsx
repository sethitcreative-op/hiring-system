import React, { useState, useRef, useEffect } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import {
  QrCode, Printer, Download, Copy, Check, ExternalLink,
  Smartphone, Sparkles, Globe, ShieldCheck,
  Palette, Image as ImageIcon
} from 'lucide-react';

export const SYSTEM_LANDING_URL = 'https://hiring.impactprophcrm.com/register';

// Helper to safely draw rounded rectangles on HTML5 Canvas
function drawRoundRect(ctx, x, y, width, height, radius) {
  const r = typeof radius === 'number' ? radius : 16;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export default function SystemQRCode() {
  const [copied, setCopied] = useState(false);
  const [qrSize, setQrSize] = useState(260);
  const [fgColor, setFgColor] = useState('#0F172A');
  const [includeLogo, setIncludeLogo] = useState(true);

  // Background Photo Customizations
  const [showBgPhoto, setShowBgPhoto] = useState(true);
  const [bgOverlay, setBgOverlay] = useState('blue'); // 'blue' | 'dark' | 'light' | 'vivid'
  const [activeTab, setActiveTab] = useState('photo'); // 'photo' | 'styling'

  const qrCanvasRef = useRef(null);
  const printAreaRef = useRef(null);
  const bgImgRef = useRef(null);
  const logoImgRef = useRef(null);

  // Permanent Fixed Landing Link
  const targetUrl = SYSTEM_LANDING_URL;

  // Preload team photo and company logo for instant canvas PNG export
  useEffect(() => {
    const bg = new Image();
    bg.crossOrigin = 'anonymous';
    bg.src = '/img/qr_bg.jpg';
    bg.onload = () => { bgImgRef.current = bg; };

    const logo = new Image();
    logo.crossOrigin = 'anonymous';
    logo.src = '/img/logo.jpg';
    logo.onload = () => { logoImgRef.current = logo; };
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(targetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  // Export ONLY the QR Code as a clean, high-resolution PNG
  const handleDownloadPNG = () => {
    const tempCanvas = qrCanvasRef.current?.querySelector('canvas');
    if (!tempCanvas) return;

    const exportSize = 1024;
    const padding = 64; // Quiet zone margin for 100% reliable camera scanning
    const qrDrawSize = exportSize - padding * 2;

    const canvas = document.createElement('canvas');
    canvas.width = exportSize;
    canvas.height = exportSize;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, exportSize, exportSize);

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tempCanvas, padding, padding, qrDrawSize, qrDrawSize);

    const logoImg = logoImgRef.current;
    if (includeLogo && logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      const logoSize = Math.round(qrDrawSize * 0.22);
      const logoX = Math.round((exportSize - logoSize) / 2);
      const logoY = Math.round((exportSize - logoSize) / 2);

      ctx.save();
      drawRoundRect(ctx, logoX - 4, logoY - 4, logoSize + 8, logoSize + 8, 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      drawRoundRect(ctx, logoX, logoY, logoSize, logoSize, 8);
      ctx.clip();
      ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
      ctx.restore();
    }

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hireimpact-qr-code.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handlePrint = () => {
    window.print();
  };

  const colorThemes = [
    { name: 'Classic Dark', color: '#0F172A' },
    { name: 'Navy Blue', color: '#1E3A8A' },
    { name: 'Brand Crimson', color: '#DC2626' },
    { name: 'Emerald', color: '#047857' }
  ];

  return (
    <div className="admin-qr-page-container" style={{ paddingBottom: '60px' }}>
      
      {/* ────── Page Header ────── */}
      <div className="no-print" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
        marginBottom: '28px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 10px',
              borderRadius: '20px',
              background: 'rgba(59, 130, 246, 0.14)',
              color: 'var(--accent-blue)',
              fontSize: '0.75rem',
              fontWeight: 700,
              letterSpacing: '0.04em'
            }}>
              <QrCode size={13} />
              Applicant Portal QR Generator
            </span>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 10px',
              borderRadius: '20px',
              background: 'rgba(16, 185, 129, 0.12)',
              color: '#10B981',
              fontSize: '0.75rem',
              fontWeight: 700
            }}>
              <ShieldCheck size={13} />
              Fixed Landing URL
            </span>
          </div>

          <h1 className="text-gradient" style={{
            fontSize: '2rem',
            fontWeight: 800,
            letterSpacing: '-0.5px',
            margin: 0
          }}>
            Official System QR Code
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginTop: '6px' }}>
            Directs candidates directly to the registration form (<strong style={{ color: 'var(--accent-blue)' }}>{targetUrl}</strong>).
          </p>
        </div>

        {/* Top Right Action Buttons */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            onClick={handlePrint}
            className="btn btn-outline"
            style={{
              padding: '11px 20px',
              borderRadius: '12px',
              fontSize: '0.85rem'
            }}
          >
            <Printer size={16} /> Print QR Card
          </button>

          <button
            onClick={handleDownloadPNG}
            className="btn btn-primary"
            style={{
              padding: '11px 22px',
              borderRadius: '12px',
              fontSize: '0.85rem'
            }}
          >
            <Download size={16} /> Download QR Code (PNG)
          </button>
        </div>
      </div>

      {/* ────── Main Layout Grid ────── */}
      <div className="qr-layout-grid" style={{ display: 'grid', gridTemplateColumns: '1.1fr 1.4fr', gap: '28px', alignItems: 'start' }}>

        {/* ────── LEFT COLUMN: Controls ────── */}
        <div className="no-print" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Permanent Link Card */}
          <div className="glass-panel" style={{ padding: '20px 22px', borderRadius: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-main)' }}>
                <Globe size={16} color="var(--accent-blue)" />
                Permanent Registration QR URL
              </div>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.7rem',
                color: '#10B981',
                fontWeight: 700,
                background: 'rgba(16, 185, 129, 0.12)',
                padding: '3px 8px',
                borderRadius: '6px'
              }}>
                ALWAYS FIXED
              </span>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border-strong)',
              borderRadius: '12px',
              padding: '8px 12px'
            }}>
              <Globe size={15} color="var(--accent-blue)" style={{ flexShrink: 0 }} />
              <input
                type="text"
                readOnly
                value={targetUrl}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--accent-blue)',
                  fontSize: '0.85rem',
                  fontWeight: 700,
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
                  background: copied ? '#10B981' : 'rgba(59, 130, 246, 0.14)',
                  border: copied ? '1px solid #10B981' : '1px solid rgba(59, 130, 246, 0.35)',
                  color: copied ? '#fff' : 'var(--accent-blue)',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  flexShrink: 0,
                  transition: 'all 0.2s'
                }}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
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
                <ExternalLink size={13} />
              </a>
            </div>
          </div>

          {/* Tab Navigation for Left Column Controls */}
          <div style={{
            display: 'flex',
            background: 'var(--bg-secondary)',
            padding: '4px',
            borderRadius: '14px',
            border: '1px solid var(--border-color)'
          }}>
            {[
              { id: 'photo', label: 'Background Photo', icon: ImageIcon },
              { id: 'styling', label: 'QR Styling', icon: Palette }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '9px 12px',
                    borderRadius: '10px',
                    fontSize: '0.82rem',
                    fontWeight: isActive ? 700 : 600,
                    background: isActive ? 'linear-gradient(135deg, #2563EB, #1D4ED8)' : 'transparent',
                    color: isActive ? '#FFFFFF' : 'var(--text-muted)',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <Icon size={15} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: Background Photo Settings */}
          {activeTab === 'photo' && (
            <div className="glass-panel" style={{ padding: '22px', borderRadius: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ImageIcon size={17} color="#0284C7" />
                  Team Collage Photo Settings
                </h3>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.8rem', color: 'var(--accent-blue)', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={showBgPhoto}
                    onChange={e => setShowBgPhoto(e.target.checked)}
                    style={{ width: '16px', height: '16px', accentColor: '#3B82F6', cursor: 'pointer' }}
                  />
                  <span>Show Photo</span>
                </label>
              </div>

              {/* Photo Thumbnail Preview */}
              <div style={{
                position: 'relative',
                height: '110px',
                borderRadius: '14px',
                overflow: 'hidden',
                marginBottom: '18px',
                border: '1px solid var(--border-strong)',
                boxShadow: 'var(--shadow-sm)'
              }}>
                <img
                  src="/img/qr_bg.jpg"
                  alt="HireImpact Team Collage"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(15, 23, 42, 0.85) 0%, transparent 60%)',
                  display: 'flex',
                  alignItems: 'flex-end',
                  padding: '10px 14px',
                  justifyContent: 'space-between'
                }}>
                  <div style={{ fontSize: '0.78rem', color: '#fff', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Sparkles size={13} color="#FBBF24" />
                    <span>Official Team Culture Collage</span>
                  </div>
                  <span style={{ fontSize: '0.68rem', color: '#93C5FD', background: 'rgba(37, 99, 235, 0.45)', padding: '2px 8px', borderRadius: '6px' }}>
                    /img/qr_bg.jpg
                  </span>
                </div>
              </div>

              {/* Overlay Tint & Contrast */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '8px', fontWeight: 600 }}>
                  Photo Overlay Tint:
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                  {[
                    { id: 'blue', label: 'Brand Navy Blue', color: '#1E3A8A' },
                    { id: 'dark', label: 'Midnight Dark', color: '#0F172A' },
                    { id: 'light', label: 'Soft Glass Frost', color: '#E2E8F0' },
                    { id: 'vivid', label: 'Vivid Photo', color: '#2563EB' }
                  ].map(o => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setBgOverlay(o.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '9px 12px',
                        borderRadius: '10px',
                        background: bgOverlay === o.id ? 'rgba(59, 130, 246, 0.14)' : 'var(--bg-subtle)',
                        border: bgOverlay === o.id ? '2px solid var(--accent-blue)' : '1px solid var(--border-color)',
                        color: 'var(--text-main)',
                        fontSize: '0.78rem',
                        fontWeight: bgOverlay === o.id ? 700 : 500,
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      <span style={{ width: '14px', height: '14px', borderRadius: '50%', background: o.color, border: '2px solid var(--border-strong)', flexShrink: 0 }} />
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: QR Styling & Colors */}
          {activeTab === 'styling' && (
            <div className="glass-panel" style={{ padding: '22px', borderRadius: '20px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '16px', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Palette size={17} color="#F59E0B" />
                QR Code Appearance
              </h3>

              {/* Color Themes */}
              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '8px', fontWeight: 600 }}>
                  QR Code Matrix Color:
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                  {colorThemes.map(t => (
                    <button
                      key={t.name}
                      type="button"
                      onClick={() => setFgColor(t.color)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        background: fgColor === t.color ? 'rgba(59, 130, 246, 0.14)' : 'var(--bg-subtle)',
                        border: fgColor === t.color ? '2px solid var(--accent-blue)' : '1px solid var(--border-color)',
                        color: 'var(--text-main)',
                        fontSize: '0.78rem',
                        fontWeight: fgColor === t.color ? 700 : 500,
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      <span style={{ width: '16px', height: '16px', borderRadius: '50%', background: t.color, border: '2px solid var(--border-strong)' }} />
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Slider */}
              <div style={{ marginBottom: '18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                    Display Size:
                  </label>
                  <span style={{ fontSize: '0.8rem', color: 'var(--accent-blue)', fontWeight: 700 }}>
                    {qrSize}px
                  </span>
                </div>
                <input
                  type="range"
                  min="220"
                  max="340"
                  step="10"
                  value={qrSize}
                  onChange={e => setQrSize(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#3B82F6', cursor: 'pointer' }}
                />
              </div>

              {/* Center Logo Toggle */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '14px', borderTop: '1px solid var(--border-color)' }}>
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)' }}>Embed HireImpact Logo</div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Centers the official emblem with 30% error correction</div>
                </div>
                <input
                  type="checkbox"
                  checked={includeLogo}
                  onChange={e => setIncludeLogo(e.target.checked)}
                  style={{ width: '18px', height: '18px', accentColor: '#3B82F6', cursor: 'pointer' }}
                />
              </div>
            </div>
          )}

          {/* Quick Notice Card */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: 'rgba(59, 130, 246, 0.08)',
            border: '1px solid rgba(59, 130, 246, 0.25)',
            padding: '12px 16px',
            borderRadius: '12px',
            fontSize: '0.8rem',
            color: 'var(--text-secondary)'
          }}>
            <Sparkles size={16} color="var(--accent-blue)" style={{ flexShrink: 0 }} />
            <span>
              All adjustments update live on the QR card preview. Download exports a clean high-res QR code.
            </span>
          </div>

        </div>

        {/* ────── RIGHT COLUMN: QR Showcase Card with Background Photo ────── */}
        <div className="qr-preview-column" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Main QR Showcase Card with Team Background Photo */}
          <div 
            ref={printAreaRef}
            className="qr-poster-preview"
            style={{
              position: 'relative',
              borderRadius: '28px',
              overflow: 'hidden',
              padding: '36px 28px',
              border: showBgPhoto ? '1px solid rgba(59, 130, 246, 0.4)' : '1px solid var(--border-strong)',
              boxShadow: 'var(--shadow-float)',
              background: '#0F172A',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center'
            }}
          >
            {/* Background Team Collage Photo with Overlay Tint */}
            {showBgPhoto && (
              <>
                <img
                  src="/img/qr_bg.jpg"
                  alt="HireImpact Team Background"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    filter: bgOverlay === 'dark' ? 'brightness(0.65) contrast(1.1)' :
                            bgOverlay === 'blue' ? 'brightness(0.8) saturate(1.2)' :
                            bgOverlay === 'light' ? 'brightness(1.1) opacity(0.85)' : 'none'
                  }}
                />
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: bgOverlay === 'blue'
                    ? 'linear-gradient(135deg, rgba(30, 58, 138, 0.82) 0%, rgba(15, 23, 42, 0.90) 100%)'
                    : bgOverlay === 'dark'
                    ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.88) 0%, rgba(2, 6, 23, 0.94) 100%)'
                    : bgOverlay === 'light'
                    ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.88) 0%, rgba(241, 245, 249, 0.92) 100%)'
                    : 'linear-gradient(180deg, rgba(15, 23, 42, 0.35) 0%, rgba(15, 23, 42, 0.70) 100%)'
                }} />
              </>
            )}

            {/* Content on top */}
            <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
              
              {/* Culture Badge */}
              {showBgPhoto && (
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '5px 14px',
                  borderRadius: '20px',
                  background: 'rgba(255, 255, 255, 0.18)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  color: bgOverlay === 'light' ? '#1E3A8A' : '#FFFFFF',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  marginBottom: '18px',
                  letterSpacing: '0.03em',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.15)'
                }}>
                  <Sparkles size={14} color="#FBBF24" />
                  <span>HIREIMPACT TEAM & CULTURE</span>
                </div>
              )}

              {/* Crisp White QR Code Frame for 100% Scan Reliability */}
              <div style={{
                display: 'inline-flex',
                padding: '18px',
                background: '#FFFFFF',
                borderRadius: '22px',
                boxShadow: '0 20px 45px rgba(0, 0, 0, 0.45)',
                border: '3px solid #FFFFFF'
              }}>
                <div ref={qrCanvasRef}>
                  <QRCodeCanvas
                    value={targetUrl}
                    size={qrSize}
                    fgColor={fgColor}
                    bgColor="#FFFFFF"
                    level="H"
                    includeMargin={false}
                    imageSettings={includeLogo ? {
                      src: '/img/logo.jpg',
                      height: Math.round(qrSize * 0.2),
                      width: Math.round(qrSize * 0.2),
                      excavate: true
                    } : undefined}
                  />
                </div>
              </div>

              {/* Camera Scan Prompt */}
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                marginTop: '18px',
                padding: '7px 18px',
                borderRadius: '999px',
                background: (showBgPhoto && bgOverlay !== 'light') ? 'rgba(0, 0, 0, 0.5)' : 'rgba(37, 99, 235, 0.12)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                color: (showBgPhoto && bgOverlay !== 'light') ? '#FFFFFF' : '#1E3A8A',
                fontSize: '0.82rem',
                fontWeight: 600
              }}>
                <Smartphone size={15} color="#60A5FA" />
                <span>Point phone camera to register & apply</span>
              </div>
            </div>

          </div>

          {/* Action Buttons under Preview */}
          <div className="no-print" style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={handlePrint}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '14px',
                background: 'linear-gradient(135deg, #10B981, #059669)',
                border: 'none',
                borderRadius: '14px',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.92rem',
                cursor: 'pointer',
                boxShadow: '0 4px 16px rgba(16, 185, 129, 0.35)',
                transition: 'all 0.2s'
              }}
            >
              <Printer size={18} />
              Print QR Card
            </button>

            <button
              onClick={handleDownloadPNG}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '14px',
                background: 'linear-gradient(135deg, #2563EB, #1D4ED8)',
                border: 'none',
                borderRadius: '14px',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.92rem',
                cursor: 'pointer',
                boxShadow: '0 4px 16px rgba(37, 99, 235, 0.35)',
                transition: 'all 0.2s'
              }}
            >
              <Download size={18} />
              Download QR Code (PNG)
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
