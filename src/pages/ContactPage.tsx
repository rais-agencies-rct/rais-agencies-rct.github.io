import React, { useState } from 'react';
import { BUSINESS_INFO } from '../data/catalogue';
import { assetUrl } from '../utils/assetUrl';
import { MapPin, Phone, MessageSquare, Clock, Send, CheckCircle2, ExternalLink, Truck } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  const handleWhatsAppDirect = () => {
    const text = `*COMMERCIAL CONTACT INQUIRY — RAIS AGENCIES*\n` +
      `👤 *Name:* ${name || 'N/A'}\n` +
      `🏢 *Business:* ${business || 'N/A'}\n` +
      `📞 *Phone:* ${phone || 'N/A'}\n` +
      `💬 *Message:* ${message || 'Inquiring about product catalogue and wholesale delivery schedule.'}`;
    window.open(`https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="py-12 sm:py-20 bg-[#081026] text-white min-h-screen relative overflow-hidden">
      {/* Background radial ambient lights */}
      <div className="absolute top-0 right-1/4 w-[700px] h-[350px] bg-cyan-500/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/3 left-0 w-[500px] h-[400px] bg-blue-600/10 blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 text-cyan-300 text-xs font-bold uppercase tracking-[0.2em] mb-3">
            <MessageSquare className="size-4 text-cyan-400" />
            <span>Direct Commercial Desk</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Contact &{' '}
            <span className="bg-gradient-to-r from-cyan-300 to-sky-400 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(0,210,255,0.4)]">
              Distribution Hub
            </span>
            <span className="sr-only"> — Wholesale Depot Beside Indel Money Bank, Rayachoty</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">
            Reach out for immediate wholesale orders, product availability confirmation, or to establish a recurring restaurant delivery schedule across Rayachoty and Rayalaseema.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">

          {/* Left Column: Direct channels and location */}
          <div className="lg:col-span-5 space-y-5">
            <div className="mb-2">
              <h2 className="text-xl sm:text-2xl font-bold font-serif text-white">
                Depot Channels & Counter Location
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Direct phone, WhatsApp, and Google Maps coordinates for Rayachoty depot pickup
              </p>
            </div>

            {/* Phone Card */}
            <div className="p-6 rounded-3xl bg-[#0f1c3f]/85 border border-cyan-500/25 shadow-xl backdrop-blur-xl flex items-start gap-4">
              <div className="size-12 rounded-2xl bg-cyan-400/15 border border-cyan-400/30 text-cyan-300 flex items-center justify-center shrink-0">
                <Phone className="size-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                  Direct Phone Lines
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Daily Order Desk & Commercial Logistics:
                </p>
                <div className="mt-2 space-y-1">
                  <a
                    href={`tel:${BUSINESS_INFO.primaryPhone}`}
                    className="text-base font-bold font-mono text-white hover:text-cyan-300 transition-colors block"
                  >
                    +91 {BUSINESS_INFO.primaryPhone}
                  </a>
                </div>
              </div>
            </div>

            {/* WhatsApp Card */}
            <div className="p-6 rounded-3xl bg-[#0f1c3f]/85 border border-cyan-500/25 shadow-xl backdrop-blur-xl flex items-start gap-4">
              <div className="size-12 rounded-2xl bg-[#25D366]/20 border border-[#25D366]/40 text-[#25D366] flex items-center justify-center shrink-0">
                <MessageSquare className="size-5 fill-current" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#25D366] uppercase tracking-wider">
                  WhatsApp Ordering Desk
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Instant stock checks & route booking:
                </p>
                <a
                  href={`https://wa.me/${BUSINESS_INFO.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 mt-2 text-xs font-bold text-cyan-300 hover:text-white transition-colors"
                >
                  <span>Chat on WhatsApp (+91 {BUSINESS_INFO.phones[0]})</span>
                  <ExternalLink className="size-3.5" />
                </a>
              </div>
            </div>

            {/* Instagram DM Card */}
            <div className="p-6 rounded-3xl bg-[#0f1c3f]/85 border border-pink-500/25 shadow-xl backdrop-blur-xl flex items-start gap-4">
              <div className="size-12 rounded-2xl bg-gradient-to-tr from-amber-500/20 via-pink-500/20 to-purple-500/20 border border-pink-500/40 text-pink-400 flex items-center justify-center shrink-0">
                <Send className="size-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-pink-400 uppercase tracking-wider">
                  Instagram Direct Message (DM)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Message {BUSINESS_INFO.instagramHandle} for instant catalogue & wholesale rates:
                </p>
                <div className="flex flex-wrap items-center gap-3 mt-2">
                  <a
                    href={BUSINESS_INFO.instagramDmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-300 hover:text-white transition-colors"
                  >
                    <span>Send Instagram DM</span>
                    <ExternalLink className="size-3.5" />
                  </a>
                  <span className="text-slate-600">•</span>
                  <a
                    href={BUSINESS_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-slate-300 hover:text-pink-300 transition-colors"
                  >
                    {BUSINESS_INFO.instagramHandle}
                  </a>
                </div>
              </div>
            </div>

            {/* Digital Catalogue Card */}
            <div className="p-6 rounded-3xl bg-[#0f1c3f]/85 border border-amber-500/25 shadow-xl backdrop-blur-xl flex items-start gap-4">
              <div className="size-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-300 flex items-center justify-center shrink-0">
                <ExternalLink className="size-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                  Commercial Wholesale Master Catalogue
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  View complete product list, pack sizes & specifications online:
                </p>
                <a
                  href={assetUrl('/catalogue.html')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 mt-2 text-xs font-bold text-amber-300 hover:text-white transition-colors"
                >
                  <span>Open Full Digital Catalogue (HTML)</span>
                  <ExternalLink className="size-3.5" />
                </a>
              </div>
            </div>

            {/* Warehouse Location Card */}
            <div className="p-6 rounded-3xl bg-[#0f1c3f]/85 border border-cyan-500/25 shadow-xl backdrop-blur-xl flex items-start gap-4">
              <div className="size-12 rounded-2xl bg-cyan-400/15 border border-cyan-400/30 text-cyan-300 flex items-center justify-center shrink-0">
                <MapPin className="size-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                  Warehouse Location
                </h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  {BUSINESS_INFO.address}
                </p>
                <div className="mt-3 p-2.5 rounded-xl bg-[#081026] border border-cyan-500/20 text-[11px] font-mono text-slate-400">
                  <span>UPI Payment ID: </span>
                  <strong className="text-white">{BUSINESS_INFO.upiId}</strong>
                </div>
              </div>
            </div>

            {/* All-in-One 1-QR Smart Hub */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-[#0f1c3f]/95 to-[#081026] border border-amber-400/35 shadow-xl backdrop-blur-xl flex flex-col sm:flex-row items-center gap-5">
              <div className="size-28 sm:size-32 rounded-2xl bg-white p-2 shrink-0 shadow-lg flex items-center justify-center">
                <img
                  src={assetUrl('/images/rais_master_connect_qr.png')}
                  alt="RAIS Agencies 1-in-All Master Connect QR"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="space-y-1.5 text-center sm:text-left">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-[10px] font-bold text-amber-300 uppercase tracking-wider">
                  <span>1-QR Smart Connect Hub</span>
                </div>
                <h3 className="text-sm font-bold text-white">
                  1 QR for Website, Maps, WhatsApp, IG, YT &amp; FB
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Print once for cartons, pizza boxes, and counters — opens your bilingual product finder &amp; all 6 channels.
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1">
                  <a
                    href="#/connect"
                    className="inline-flex items-center gap-1 text-xs font-bold text-cyan-300 hover:text-white transition-colors"
                  >
                    <span>Open 1-QR Hub</span>
                    <ExternalLink className="size-3.5" />
                  </a>
                  <span className="text-slate-600">•</span>
                  <a
                    href={assetUrl('/images/rais_master_connect_standee_300dpi.png')}
                    download="RAIS-Master-Counter-Standee-300DPI.png"
                    className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 hover:text-white transition-colors"
                  >
                    <span>Download 300 DPI Standee</span>
                    <ExternalLink className="size-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Official Google Business Profile QR */}
            <div className="p-6 rounded-3xl bg-[#0f1c3f]/85 border border-cyan-500/25 shadow-xl backdrop-blur-xl flex flex-col sm:flex-row items-center gap-5">
              <div className="size-28 sm:size-32 rounded-2xl bg-white p-2 shrink-0 shadow-lg flex items-center justify-center">
                <img
                  src={assetUrl('/images/google_qr_sticker_official.png')}
                  alt="RAIS Agencies Official Google QR Code"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="space-y-1 text-center sm:text-left">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-[10px] font-bold text-cyan-300 uppercase tracking-wider">
                  <span>Official Google QR</span>
                </div>
                <h3 className="text-sm font-bold text-white">
                  Scan on Google Maps
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Scan outside our hub or directly on your phone to open reviews, directions, and verified Google Business details.
                </p>
                <a
                  href={assetUrl('/images/google_qr_sticker_official.png')}
                  download="RAIS-Agencies-Google-QR-Sticker.png"
                  className="inline-flex items-center gap-1.5 mt-2 text-xs font-bold text-cyan-300 hover:text-white transition-colors"
                >
                  <span>Download High-Res Sticker</span>
                  <ExternalLink className="size-3.5" />
                </a>
              </div>
            </div>

            {/* Operating Hours */}
            <div className="p-5 rounded-2xl bg-[#0f1c3f]/85 border border-cyan-500/25 flex items-center gap-3 text-xs text-slate-300">
              <Clock className="size-4 text-cyan-300 shrink-0" />
              <span>Monday – Sunday: <strong className="text-white">6:00 AM – 9:00 PM</strong> (Commercial Deliveries)</span>
            </div>

          </div>

          {/* Right Column: Contact & Dispatch Form */}
          <div className="lg:col-span-7 p-6 sm:p-10 rounded-3xl bg-[#0f1c3f]/90 border border-cyan-500/25 shadow-2xl backdrop-blur-xl">
            <h2 className="text-2xl font-bold font-serif text-white mb-1">
              Send a Commercial Message
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Our Rayachoty desk manager will respond with current wholesale rates, carton specifications, and delivery schedules.
            </p>

            {sent ? (
              <div className="py-12 text-center space-y-4">
                <div className="size-14 rounded-2xl bg-cyan-400/20 text-cyan-300 mx-auto flex items-center justify-center border border-cyan-400/40">
                  <CheckCircle2 className="size-8" />
                </div>
                <h3 className="text-xl font-bold font-serif text-white">Inquiry Transmitted</h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-sm mx-auto">
                  Thank you, <strong>{name}</strong>. Your message has been logged for commercial follow-up. For instant dispatch, confirm directly via WhatsApp.
                </p>
                <button
                  onClick={handleWhatsAppDirect}
                  className="px-6 py-3 rounded-full bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950 font-bold text-xs shadow-lg hover:scale-[1.02] transition-all"
                >
                  Confirm on WhatsApp Now
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-cyan-300 uppercase tracking-wider mb-1.5">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Chef Rajesh"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#081026] border border-cyan-400/30 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-300 focus:ring-1 focus:ring-cyan-300 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-cyan-300 uppercase tracking-wider mb-1.5">
                      Business / Kitchen Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={business}
                      onChange={(e) => setBusiness(e.target.value)}
                      placeholder="e.g. Royal Burger Hub, Rayachoty"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#081026] border border-cyan-400/30 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-300 focus:ring-1 focus:ring-cyan-300 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-cyan-300 uppercase tracking-wider mb-1.5">
                    Phone Number (Calling / WhatsApp) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9347453135"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#081026] border border-cyan-400/30 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-300 focus:ring-1 focus:ring-cyan-300 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-cyan-300 uppercase tracking-wider mb-1.5">
                    Items of Interest & Estimated Volumes
                  </label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="e.g. Inquiring about weekly 20kg French fries (9mm), 10 cases of Momos, and 500 burger clamshell boxes..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#081026] border border-cyan-400/30 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-300 focus:ring-1 focus:ring-cyan-300 transition-all resize-none"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3.5 rounded-xl bg-[#081026] border border-cyan-400/40 hover:border-cyan-300 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all hover:bg-cyan-400/10"
                  >
                    <Send className="size-3.5 text-cyan-300" />
                    <span>Submit Inquiry</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleWhatsAppDirect}
                    className="flex-1 px-6 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md hover:scale-[1.02]"
                  >
                    <MessageSquare className="size-3.5 fill-current" />
                    <span>Send via WhatsApp</span>
                  </button>
                </div>

                <p className="text-[11px] text-slate-400 text-center pt-2">
                  🔒 Strictly B2B commercial terms. No retail pricing or spam.
                </p>
              </form>
            )}
          </div>

        </div>

        {/* Regional Delivery Fleet Routes & Coverage Area */}
        <div className="rounded-3xl border border-cyan-500/30 bg-[#0f1c3f]/95 p-6 sm:p-8 shadow-2xl backdrop-blur-xl mb-16 relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col lg:flex-row items-center gap-8">
            {/* Delivery Poster */}
            <div className="w-full lg:w-1/2 relative rounded-2xl overflow-hidden border border-cyan-400/30 shadow-2xl group bg-[#081026]">
              <img
                src={assetUrl('/images/rais_delivery_routes_poster.jpg')}
                alt="RAIS Agencies Delivery Vehicle Fleet covering Rayachoty and 7 Surrounding Routes"
                className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg">
                Official Delivery Vehicle Fleet
              </div>
            </div>

            {/* Route Details & Order Action */}
            <div className="w-full lg:w-1/2 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-bold uppercase tracking-wider">
                <Truck className="size-4" />
                <span>Daily Refrigerated Route Coverage</span>
              </div>

              <h3 className="font-serif text-2xl sm:text-3xl font-black text-white">
                We Deliver to <span className="text-cyan-300">Rayachoty</span> and 7 Nearby Routes
              </h3>

              <p className="text-sm text-slate-300 leading-relaxed">
                Our refrigerated delivery vehicle services restaurant kitchens, fast food hubs, and bakeries across 7 key regional corridors with strict -18°C cold chain compliance.
              </p>

              {/* 8 Town Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                {[
                  { name: 'Rayachoty (Hub)', dist: 'Hub 516269', main: true },
                  { name: 'Chinnamandem', dist: 'Route 1' },
                  { name: 'Kalakada', dist: 'Route 2' },
                  { name: 'Mahal', dist: 'Route 3' },
                  { name: 'Galiveedu', dist: 'Route 4' },
                  { name: 'Rajampeta', dist: 'Route 5' },
                  { name: 'Sundupalli', dist: 'Route 6' },
                  { name: 'Kadiri', dist: 'Route 7' },
                ].map((route) => (
                  <div
                    key={route.name}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      route.main
                        ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                        : 'border-cyan-500/20 bg-[#081026]/80 text-slate-300'
                    }`}
                  >
                    <div className="font-bold text-xs text-white">{route.name}</div>
                    <div className="text-[10px] text-cyan-300 font-mono mt-0.5">{route.dist}</div>
                  </div>
                ))}
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <a
                  href={`https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent('Hello RAIS Agencies, I want to book a delivery route dispatch for my shop.')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 hover:scale-[1.02]"
                >
                  <MessageSquare className="size-4 fill-white" />
                  <span>Book Route Dispatch on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Live Rayachoty Google Maps & GMB Verification Embed */}
        <div className="rounded-3xl border border-cyan-500/25 bg-[#0f1c3f]/90 overflow-hidden shadow-2xl relative">
          <div className="p-6 border-b border-cyan-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-[10px] font-bold text-amber-300 uppercase tracking-wider mb-2">
                <span>⭐ 5.0 Google Business Profile</span>
                <span className="text-slate-400 font-normal">• Frozen food store</span>
              </div>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-white">
                RAIS Agencies — Central Distribution Hub
              </h3>
              <p className="text-xs text-slate-300 pt-0.5">
                {BUSINESS_INFO.gmbAddress}
              </p>
              <p className="text-[11px] text-cyan-300 pt-0.5 font-mono">
                Plus Code: {BUSINESS_INFO.gmbPlusCode} • {BUSINESS_INFO.gmbOperatingHours}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href={BUSINESS_INFO.gmbDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-400 text-slate-950 text-xs font-bold hover:bg-cyan-300 transition-all shadow-md"
              >
                <span>Get Directions</span>
                <ExternalLink className="size-3.5" />
              </a>
              <a
                href={BUSINESS_INFO.gmbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-200 text-xs font-bold hover:bg-amber-500 hover:text-slate-950 transition-all"
              >
                <span>View on Google Maps</span>
                <ExternalLink className="size-3.5" />
              </a>
            </div>
          </div>

          <div className="w-full h-[420px] relative bg-[#081026]">
            <iframe
              title="RAIS Agencies Google Maps Location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3868.567845347249!2d78.75682707573424!3d14.059358986366034!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bb30318ccf76259%3A0x47c3e259f30654fa!2sRAIS%20Agencies!5e0!3m2!1sen!2sin!4v1716000000000!5m2!1sen!2sin"
              className="w-full h-full border-0 filter contrast-105"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

      </div>
    </div>
  );
};
