"use client";

import React, { useState, useEffect } from "react";
import { useAppContext } from "@/context/AppContext";
import { queueOfflineLead } from "@/lib/offline-lead-sync";

export default function Modals() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [modalContent, setModalContent] = useState<React.ReactNode | null>(null);
  
  // App context for Shortlist
  const { isShortlistDrawerOpen, setShortlistDrawerOpen, shortlist } = useAppContext();

  const showLeadModal = (title: string, subtitle: string) => {
    const handleFormSubmit = async (ev: React.FormEvent<HTMLFormElement>) => {
      ev.preventDefault();
      const form = ev.currentTarget;
      const submitBtn = form.querySelector('button[type="submit"]') as HTMLButtonElement;

      // ── Honeypot check (client-side guard) ──
      const honeypot = (form.elements.namedItem('website') as HTMLInputElement)?.value;
      if (honeypot) {
        // Silent block for bot submissions
        window.dispatchEvent(new CustomEvent('arena-close-modal'));
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';

      const formData = new FormData(form);
      const name = formData.get('name') as string;
      const phone = formData.get('phone') as string;
      const email = formData.get('email') as string;
      const configuration = formData.get('configuration') as string;

      // Extract saved UTM parameters from localStorage
      let utmData = {};
      try {
        const savedUtm = localStorage.getItem('mta_utm_params');
        if (savedUtm) utmData = JSON.parse(savedUtm);
      } catch {
        // Fallback gracefully
      }

      try {
        const response = await fetch('/api/lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            phone,
            email,
            configuration,
            domain: window.location.hostname,
            source: title,
            utm: utmData,
          }),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          sessionStorage.setItem('mta_lead_captured', 'true');
          window.dispatchEvent(new CustomEvent('arena-close-modal'));
          window.dispatchEvent(new CustomEvent('arena-toast', { detail: '✅ Enquiry received! Connecting to WhatsApp sales desk...' }));

          const win = window as Window & { dataLayer?: Record<string, unknown>[] };
          if (typeof window !== 'undefined' && win.dataLayer) {
            win.dataLayer.push({ event: 'lead_captured', lead_type: title, configuration, lead_source: window.location.href });
          }

          // ── Instant WhatsApp Direct Link to 7744009295 (Bypasses mobile popup blockers) ──
          const isMahalaxmi = typeof window !== 'undefined' && window.location.hostname.includes('mahalaxmi');
          const brandName = isMahalaxmi ? 'Mahalaxmi The Arena' : 'Kohinoor The Arena';
          const waMsg = `Hi, I have submitted an enquiry for ${title} at ${brandName} Pimpri:\n• Name: ${name}\n• Phone: ${phone}\n• Configuration: ${configuration || '2/3/4 BHK'}\n• Domain: ${window.location.hostname}`;
          const waUrl = `https://wa.me/917744009295?text=${encodeURIComponent(waMsg)}`;
          
          // Immediate navigation works reliably on iOS Safari, Android Chrome & Desktop
          window.location.href = waUrl;
        } else {
          const errMsg = data.error || 'Submission failed. Please try again.';
          window.dispatchEvent(new CustomEvent('arena-toast', { detail: `⚠️ ${errMsg}` }));
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit Request';
        }
      } catch {
        // ── Digital Fortress Fail-Safe Offline Protection ──
        queueOfflineLead({
          name,
          phone,
          email: email || undefined,
          configuration: configuration || undefined,
          domain: typeof window !== 'undefined' ? window.location.hostname : 'kohinoorthearena.in',
          source: `Modal Enquiry (Fail-Safe Offline): ${title}`,
          utm: utmData,
        });

        sessionStorage.setItem('mta_lead_captured', 'true');
        window.dispatchEvent(new CustomEvent('arena-close-modal'));
        window.dispatchEvent(new CustomEvent('arena-toast', { detail: '✅ Enquiry saved securely! Opening WhatsApp sales desk...' }));

        // Launch WhatsApp directly without depending on server
        const isMahalaxmi = typeof window !== 'undefined' && window.location.hostname.includes('mahalaxmi');
        const brandName = isMahalaxmi ? 'Mahalaxmi The Arena' : 'Kohinoor The Arena';
        const waMsg = `Hi, I have submitted an enquiry for ${title} at ${brandName} Pimpri:\n• Name: ${name}\n• Phone: ${phone}\n• Configuration: ${configuration || '2/3/4 BHK'}\n• Domain: ${typeof window !== 'undefined' ? window.location.hostname : ''}`;
        const waUrl = `https://wa.me/917744009295?text=${encodeURIComponent(waMsg)}`;
        setTimeout(() => {
          window.open(waUrl, '_blank');
        }, 500);
      }
    };

    const formContent = (
      <div className="modal-lead-box">
        <h3 className="modal-title">{title}</h3>
        <p className="modal-subtitle">{subtitle}</p>

        <form onSubmit={handleFormSubmit} className="modal-form">
          {/* Honeypot field (hidden from human users, visible to bots) */}
          <label htmlFor="modal-website" className="sr-only">Website</label>
          <input type="text" id="modal-website" name="website" aria-label="Website" tabIndex={-1} autoComplete="off" style={{ display: 'none', position: 'absolute', left: '-9999px' }} />

          <div className="form-group">
            <label htmlFor="modal-name" className="sr-only">Full Name</label>
            <input type="text" id="modal-name" name="name" aria-label="Full Name" placeholder="Full Name *" required className="form-input" />
          </div>
          <div className="form-group">
            <label htmlFor="modal-phone" className="sr-only">Phone Number</label>
            <input type="tel" id="modal-phone" name="phone" aria-label="Phone Number" placeholder="Phone Number *" required pattern="[0-9]{10}" title="Please enter a valid 10-digit phone number" className="form-input" />
          </div>
          <div className="form-group">
            <label htmlFor="modal-config" className="sr-only">Select Configuration</label>
            <select id="modal-config" name="configuration" aria-label="Select Configuration" className="form-input" required defaultValue="" style={{ appearance: 'none', background: 'var(--bg-dark) url("data:image/svg+xml;utf8,<svg fill=%27white%27 height=%2724%27 viewBox=%270 0 24 24%27 width=%2724%27 xmlns=%27http://www.w3.org/2000/svg%27><path d=%27M7 10l5 5 5-5z%27/><path d=%27M0 0h24v24H0z%27 fill=%27none%27/></svg>") no-repeat right 10px center' }}>
              <option value="" disabled>Select Configuration *</option>
              <option value="2 BHK">2 BHK Premium Residence</option>
              <option value="3 BHK">3 BHK Luxury Residence</option>
              <option value="4 BHK">4 BHK Ultra-Luxury Residence</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="modal-email" className="sr-only">Email Address</label>
            <input type="email" id="modal-email" name="email" aria-label="Email Address (Optional)" placeholder="Email Address (Optional)" className="form-input" />
          </div>

          <button type="submit" className="btn btn-primary btn-block" aria-label="Submit Request" style={{ width: '100%', marginTop: '10px' }}>
            Submit Request
          </button>
        </form>
      </div>
    );

    window.dispatchEvent(new CustomEvent('arena-modal', { detail: formContent }));
  };

  useEffect(() => {
    // Toast Handler
    const handleToast = (e: Event) => {
      setToastMessage((e as CustomEvent<string>).detail);
      setTimeout(() => setToastMessage(null), 4500);
    };

    // Modal Handler
    const handleModal = (e: Event) => {
      setModalContent((e as CustomEvent<React.ReactNode>).detail);
      document.body.style.overflow = 'hidden';
    };

    const handleClose = () => {
      setModalContent(null);
      document.body.style.overflow = '';
    };

    window.addEventListener('arena-toast', handleToast);
    window.addEventListener('arena-modal', handleModal);
    window.addEventListener('arena-close-modal', handleClose);

    // Global click listener for generic buttons
    const handleDocumentClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      
      // Schedule Visit
      if (target.closest('.trigger-schedule')) {
        e.preventDefault();
        showLeadModal("Schedule VIP Site Visit", "Experience 80,000 Sq. Ft. of The Arena sports ecosystem and tour our 34-storey architectural models.");
      } 
      // Download Brochure
      else if (target.closest('.trigger-brochure')) {
        e.preventDefault();
        showLeadModal("Download Exclusive Brochure", "Unlock the masterplan, high-resolution floor layouts, and complete specifications.");
      }
    };
    
    document.addEventListener("click", handleDocumentClick);

    // Exit Intent Logic
    let exitIntentTriggered = false;
    const handleMouseLeave = (e: MouseEvent) => {
      // If cursor leaves the top of the viewport and hasn't submitted a lead yet
      if (e.clientY < 0 && !exitIntentTriggered && !sessionStorage.getItem('mta_lead_captured')) {
        exitIntentTriggered = true;
        showLeadModal("Wait! Don't Miss Out.", "Unlock the exclusive Pre-Launch Price Sheet before you go.");
      }
    };
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener('arena-toast', handleToast);
      window.removeEventListener('arena-modal', handleModal);
      window.removeEventListener('arena-close-modal', handleClose);
      document.removeEventListener("click", handleDocumentClick);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <>
      {/* Dynamic Modal Overlay */}
      {modalContent && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.85)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', padding: '1rem' }}>
          <div className="glass-card" style={{ position: 'relative', width: '100%', maxWidth: '480px', maxHeight: '90vh', overflowY: 'auto', WebkitOverflowScrolling: 'touch', padding: '2.25rem 1.5rem', animation: 'fade-in 0.25s ease-out' }}>
            <button 
              onClick={() => window.dispatchEvent(new CustomEvent('arena-close-modal'))}
              style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', fontSize: '1.4rem', cursor: 'pointer', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              aria-label="Close modal dialog"
            >
              <i className="ri-close-line" aria-hidden="true"></i>
              <span className="sr-only">Close modal</span>
            </button>
            {modalContent}
          </div>
        </div>
      )}

      {/* Global Toast */}
      {toastMessage && (
        <div style={{ position: 'fixed', bottom: '20px', left: '50%', transform: 'translateX(-50%)', background: 'var(--neon-lime)', color: '#000', padding: '12px 24px', borderRadius: '30px', fontWeight: 'bold', zIndex: 10000, boxShadow: '0 4px 20px rgba(223, 254, 0, 0.4)', animation: 'slide-up 0.3s ease-out' }}>
          {toastMessage}
        </div>
      )}

      {/* "My Shortlist" Slide-out Drawer */}
      <div 
        style={{
          position: 'fixed', top: 0, right: 0, width: '100%', maxWidth: '400px', height: '100vh', 
          background: 'rgba(13, 8, 24, 0.95)', backdropFilter: 'blur(15px)', zIndex: 99999,
          borderLeft: '1px solid rgba(255,255,255,0.1)', padding: '2rem',
          transform: isShortlistDrawerOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
          display: 'flex', flexDirection: 'column'
        }}
      >
        <button 
          onClick={() => setShortlistDrawerOpen(false)}
          aria-label="Close My Shortlist drawer"
          style={{ position: 'absolute', top: '20px', left: '20px', background: 'transparent', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer' }}
        >
          <i className="ri-arrow-right-line" aria-hidden="true"></i>
          <span className="sr-only">Close Shortlist</span>
        </button>
        
        <h2 style={{ textAlign: 'center', marginBottom: '2rem', marginTop: '1rem', fontSize: '1.5rem' }}>My Shortlist</h2>
        
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {shortlist.length === 0 ? (
            <p style={{ color: 'rgba(255,255,255,0.5)', textAlign: 'center', marginTop: '2rem' }}>You haven&apos;t saved any floor plans yet.</p>
          ) : (
            shortlist.map(id => (
              <div key={id} className="glass-card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 'bold' }}>{id.toUpperCase()} Residence</span>
                <i className="ri-heart-fill" aria-hidden="true" style={{ color: 'var(--neon-lime)' }}></i>
              </div>
            ))
          )}
        </div>

        {shortlist.length > 0 && (
          <div style={{ marginTop: '2rem' }}>
            <button className="btn btn-neon trigger-schedule" style={{ width: '100%' }}>Enquire About Shortlist</button>
          </div>
        )}
      </div>
      
      {/* Backdrop for Shortlist */}
      {isShortlistDrawerOpen && (
        <div 
          onClick={() => setShortlistDrawerOpen(false)}
          style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.5)', zIndex: 99998 }}
        />
      )}
    </>
  );
}
