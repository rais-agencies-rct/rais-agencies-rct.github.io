import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Instagram,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  Plus,
  QrCode,
  Search,
  Share2,
  Sparkles,
  Star,
  Youtube,
} from 'lucide-react';
import { BUSINESS_INFO, CATEGORIES, ProductItem } from '../data/catalogue';
import { AnalyticsService } from '../services/analyticsService';
import { assetUrl } from '../utils/assetUrl';
import { NavPage } from '../components/Header';
import { useCatalogProducts } from '../hooks/useCatalogProducts';

interface ConnectHubPageProps {
  onNavigate: (page: NavPage, categoryCode?: string) => void;
  onAddToQuote: (product: ProductItem) => void;
  onOpenQuote: () => void;
  quoteCount: number;
}

type Lang = 'en' | 'te';

const COPY: Record<
  Lang,
  {
    badge: string;
    heading: string;
    subheading: string;
    quickActionsTitle: string;
    aiTitle: string;
    aiSub: string;
    aiPlaceholder: string;
    aiEmptyHint: string;
    rateBtn: string;
    addQuoteBtn: string;
    viewQuoteBtn: string;
    qrKitTitle: string;
    qrKitSub: string;
    copyLink: string;
    copied: string;
    noMatchPrefix: string;
  }
> = {
  en: {
    badge: '1-QR SMART CONNECT HUB • ALL CHANNELS',
    heading: 'One Scan for Ordering, Maps, Reviews & Social Reels',
    subheading:
      'Authorized B2B cold-chain depot beside Indel Money Bank, Sundupalli Road, Rayachoty (516269). Tap any channel below or ask our instant catalogue helper.',
    quickActionsTitle: 'All 6 Verified Channels in One Place',
    aiTitle: 'Smart Catalogue & Route Finder',
    aiSub: 'Search 96 wholesale SKUs, pack sizes, or Rayachoty & Annamayya delivery routes in seconds.',
    aiPlaceholder: 'Ask e.g. "Milky Mist Mozzarella 2kg", "8x8 Pizza Box", or "Kadiri delivery"...',
    aiEmptyHint: 'Tap a quick topic or type any product, brand, or town name.',
    rateBtn: 'Ask Rate on WhatsApp',
    addQuoteBtn: 'Add to Quote',
    viewQuoteBtn: 'Open Quote Sheet',
    qrKitTitle: 'Print & Share Your 1-in-All Master QR Kit',
    qrKitSub:
      'Stick this single QR on delivery cartons, pizza boxes, billing counters, and visiting cards — zero third-party fees, works forever.',
    copyLink: 'Copy Hub URL',
    copied: 'Copied!',
    noMatchPrefix: 'No exact SKU match found locally — send this enquiry directly to our Rayachoty desk on WhatsApp:',
  },
  te: {
    badge: '1-QR స్మార్ట్ కనెక్ట్ హబ్ • అన్ని ఛానల్స్ ఒకే చోట',
    heading: 'ఆర్డర్, గూగుల్ మ్యాప్స్, రివ్యూ & వీడియోల కోసం ఒకే QR',
    subheading:
      'రాయచోటి సుండుపల్లి రోడ్ (ఇండెల్ మనీ బ్యాంక్ పక్కన, 516269) వద్ద మీ నమ్మకమైన -18°C ఫ్రోజెన్ ఫుడ్స్ & ప్యాకేజింగ్ హోల్‌సేల్ డిపో.',
    quickActionsTitle: 'అన్ని 6 ప్రధాన లింకులు (ఒక్క ట్యాప్‌లో)',
    aiTitle: 'స్మార్ట్ ప్రొడక్ట్ & డెలివరీ అసిస్టెంట్',
    aiSub: '96 హోల్‌సేల్ ఉత్పత్తులు, ప్యాక్ సైజులు లేదా డెలివరీ రూట్ల కోసం వెతకండి.',
    aiPlaceholder: 'ఉదా: "Mozzarella 2kg", "Pizza Box", "Triken Momos", లేదా "Kadiri"...',
    aiEmptyHint: 'ప్రొడక్ట్ పేరు, బ్రాండ్ లేదా పట్టణం టైప్ చేయండి లేదా క్రింది బటన్‌లు నొక్కండి.',
    rateBtn: 'WhatsAppలో రేటు అడగండి',
    addQuoteBtn: 'కోట్‌లో జోడించు',
    viewQuoteBtn: 'కోట్ షీట్ చూడు',
    qrKitTitle: 'మీ 1-in-All మాస్టర్ QR ప్రింట్ కిట్ డౌన్‌లోడ్',
    qrKitSub:
      'డెలివరీ బాక్సులు, కౌంటర్ మరియు విజిటింగ్ కార్డులపై ఈ ఒక్క QR ప్రింట్ చేయండి — శాశ్వతంగా ఉచితం.',
    copyLink: 'హబ్ లింక్ కాపీ',
    copied: 'కాపీ అయింది!',
    noMatchPrefix: 'నేరుగా మా రాయచోటి హోల్‌సేల్ డెస్క్‌కు WhatsApp ద్వారా వివరాలు పంపండి:',
  },
};

const QUICK_CHIPS = [
  'French Fries',
  'Mozzarella Cheese',
  'Triken Momos',
  'Pizza Boxes',
  'Sauces 5kg',
  'Kadiri & Delivery Routes',
];

const SYNONYM_MAP: Record<string, string[]> = {
  fries: ['french', 'amul', 'mccain', 'hup'],
  cheese: ['mozzarella', 'milky', 'slice'],
  pizza: ['mozzarella', 'base', 'box', 'pasta', 'oregano', 'chilli flakes'],
  momo: ['momos', 'triken'],
  momos: ['momo', 'triken'],
  burger: ['patty', 'bun', 'mayonnaise', 'box', 'cheese'],
  packaging: ['box', 'bucket', 'butter paper', 'tissue', 'cup'],
  sauces: ['sauce', 'ketchup', 'mayonnaise', 'mayo', 'vinegar', 'soya'],
  mojito: ['syrup', 'manama', 'crush'],
};

function findSmartProducts(query: string, catalogItems: ProductItem[]): ProductItem[] {
  const clean = query.toLowerCase().trim();
  if (!clean) return [];
  const rawTokens = clean.split(/[\s,]+/).filter((t) => t.length >= 2);
  const expanded = new Set<string>(rawTokens);
  for (const tok of rawTokens) {
    for (const syn of SYNONYM_MAP[tok] || []) {
      expanded.add(syn);
    }
  }

  const scored = catalogItems.map((item) => {
    const haystack = `${item.name} ${item.brand} ${item.categoryName} ${item.pack} ${item.sku} ${item.description}`.toLowerCase();
    let score = 0;
    if (haystack.includes(clean)) score += 10;
    for (const tok of rawTokens) {
      if (haystack.includes(tok)) score += 4;
    }
    for (const tok of expanded) {
      if (haystack.includes(tok)) score += 1;
    }
    return { item, score };
  })
    .filter((entry) => entry.score >= 3)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 4).map((entry) => entry.item);
}

function getServiceGuidance(query: string, lang: Lang): string | null {
  const q = query.toLowerCase();
  const asksRoute =
    q.includes('delivery') ||
    q.includes('route') ||
    q.includes('location') ||
    q.includes('address') ||
    q.includes('where') ||
    q.includes('hours') ||
    q.includes('timings') ||
    BUSINESS_INFO.deliveryRoutes.some((r) => q.includes(r.split(' ')[0].toLowerCase()));
  const asksRate = q.includes('price') || q.includes('rate') || q.includes('cost') || q.includes('kentha');

  if (asksRoute) {
    const routesList = BUSINESS_INFO.deliveryRoutes.join(' • ');
    return lang === 'te'
      ? `మా డిపో అడ్రస్: ${BUSINESS_INFO.address}. రోజువారీ డెలివరీ రూట్లు: ${routesList}. ఆర్డర్ కోసం +91 ${BUSINESS_INFO.primaryPhone} కు WhatsApp చేయండి.`
      : `Depot Address: ${BUSINESS_INFO.address}. Active Daily Delivery Routes: ${routesList}. Open 24h for pickup inquiries; WhatsApp +91 ${BUSINESS_INFO.primaryPhone}.`;
  }
  if (asksRate) {
    return lang === 'te'
      ? `హోల్‌సేల్ కార్టన్ రేట్లు పరిమాణం మరియు రూట్ ఆధారంగా రోజూ మారుతుంటాయి. ఖచ్చితమైన నేటి రేటు కోసం +91 ${BUSINESS_INFO.primaryPhone} కు WhatsApp చేయండి.`
      : `Commercial carton rates vary by order quantity and daily delivery route. Tap WhatsApp below to get today's verified wholesale rate sheet from +91 ${BUSINESS_INFO.primaryPhone}.`;
  }
  return null;
}

export const ConnectHubPage: React.FC<ConnectHubPageProps> = ({
  onNavigate,
  onAddToQuote,
  onOpenQuote,
  quoteCount,
}) => {
  const [lang, setLang] = useState<Lang>('en');
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const t = COPY[lang];
  const { products: liveCatalog } = useCatalogProducts();
  const matches = useMemo(() => findSmartProducts(query, liveCatalog), [query, liveCatalog]);
  const guidance = useMemo(() => (query.trim() ? getServiceGuidance(query, lang) : null), [query, lang]);

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(BUSINESS_INFO.connectHubQrUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const whatsappDirectUrl = `${BUSINESS_INFO.whatsappUrl}?text=${encodeURIComponent(
    'Namaste RAIS Agencies! I scanned your 1-QR Smart Hub and want today’s wholesale rate sheet & stock availability.'
  )}`;

  const queryWhatsappUrl = `${BUSINESS_INFO.whatsappUrl}?text=${encodeURIComponent(
    `Namaste RAIS Agencies! Enquiry from 1-QR Smart Hub: "${query.trim() || 'Wholesale product catalogue & prices'}".`
  )}`;

  const channelCards = [
    {
      id: 'whatsapp',
      title: lang === 'te' ? 'WhatsApp హోల్‌సేల్ ఆర్డర్' : 'WhatsApp Wholesale Desk',
      subtitle: `+91 ${BUSINESS_INFO.primaryPhone} • Instant Rate & Dispatch`,
      cta: lang === 'te' ? 'WhatsApp తెరువు' : 'Chat & Order Now',
      href: whatsappDirectUrl,
      accent: 'border-emerald-500/40 bg-emerald-500/10 hover:border-emerald-400',
      iconBg: 'bg-[#25D366]/20 text-emerald-300 border-emerald-400/40',
      Icon: MessageSquare,
    },
    {
      id: 'maps',
      title: lang === 'te' ? 'Google Maps లో చూడు' : 'Google Maps & Directions',
      subtitle: 'Beside Indel Money Bank, Sundupalli Rd • ⭐ 5.0',
      cta: lang === 'te' ? 'డైరెక్షన్స్ పొందు' : 'Navigate to Depot',
      href: BUSINESS_INFO.gmbDirectionsUrl,
      secondaryHref: BUSINESS_INFO.gmbReviewUrl,
      secondaryLabel: lang === 'te' ? '5★ రివ్యూ ఇవ్వండి' : 'Write a 5★ Google Review',
      accent: 'border-amber-500/40 bg-amber-500/10 hover:border-amber-400',
      iconBg: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
      Icon: Navigation,
    },
    {
      id: 'instagram',
      title: 'Instagram Reels',
      subtitle: `${BUSINESS_INFO.instagramHandle} • New Stock Alerts`,
      cta: lang === 'te' ? 'Reels చూడు' : 'Open Instagram',
      href: BUSINESS_INFO.instagramUrl,
      secondaryHref: BUSINESS_INFO.instagramDmUrl,
      secondaryLabel: 'Send Instagram DM',
      accent: 'border-pink-500/40 bg-pink-500/10 hover:border-pink-400',
      iconBg: 'bg-pink-500/20 text-pink-300 border-pink-400/40',
      Icon: Instagram,
    },
    {
      id: 'youtube',
      title: 'YouTube Shorts',
      subtitle: `${BUSINESS_INFO.youtubeHandle} • Product Demos`,
      cta: lang === 'te' ? 'వీడియోలు చూడు' : 'Watch YouTube',
      href: BUSINESS_INFO.youtubeUrl,
      accent: 'border-rose-500/40 bg-rose-500/10 hover:border-rose-400',
      iconBg: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
      Icon: Youtube,
    },
    {
      id: 'facebook',
      title: 'Facebook Page',
      subtitle: 'RAIS Agencies Frozen Foods & Packaging',
      cta: lang === 'te' ? 'Facebook పేజీ' : 'Visit Facebook',
      href: BUSINESS_INFO.facebookUrl,
      accent: 'border-blue-500/40 bg-blue-500/10 hover:border-blue-400',
      iconBg: 'bg-blue-500/20 text-blue-300 border-blue-400/40',
      Icon: Share2,
    },
  ] as const;

  return (
    <div className="min-h-screen bg-[#081026] text-slate-100 py-6 sm:py-10">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0f1c3f] border border-cyan-500/30 hover:border-cyan-400 text-xs font-bold text-cyan-300 transition-colors"
          >
            <span>← Full Website</span>
          </button>
          <a
            href={BUSINESS_INFO.connectHubQrUrl}
            className="text-[11px] font-bold text-amber-300 hover:underline"
          >
            Standalone Link: connect.html
          </a>
        </div>

        {/* Top Hero Hub Header */}
        <div className="rounded-3xl bg-gradient-to-br from-[#0f1c3f] via-[#0b1530] to-[#081026] border border-cyan-500/30 p-6 sm:p-8 shadow-2xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-[11px] font-extrabold tracking-wider">
              <QrCode className="w-3.5 h-3.5" />
              <span>{t.badge}</span>
            </div>

            <div className="inline-flex rounded-xl bg-[#070d1f] border border-slate-700 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded-lg transition-colors ${
                  lang === 'en' ? 'bg-amber-400 text-slate-950' : 'bg-transparent text-slate-300 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('te')}
                className={`px-3 py-1 rounded-lg transition-colors ${
                  lang === 'te' ? 'bg-amber-400 text-slate-950' : 'bg-transparent text-slate-300 hover:text-white'
                }`}
              >
                తెలుగు
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <img
              src={assetUrl('/images/ref-assets/rais_logo_icon.png')}
              alt="RAIS Agencies"
              className="w-16 h-16 rounded-2xl border border-amber-400/40 bg-[#070d1f] p-1 shrink-0"
            />
            <div>
              <h1 className="text-2xl sm:text-3xl font-black font-serif text-white tracking-tight">
                {t.heading}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">{t.subheading}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs pt-2 border-t border-cyan-500/15">
            <a
              href={BUSINESS_INFO.gmbUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => AnalyticsService.trackHubAction('maps', 'Clicked Google rating badge')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-300 font-bold"
            >
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>5.0 Google Rated</span>
            </a>
            <a
              href={`tel:${BUSINESS_INFO.primaryPhone}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 font-mono font-bold hover:border-cyan-400"
            >
              <Phone className="w-3.5 h-3.5 text-cyan-400" />
              <span>+91 {BUSINESS_INFO.primaryPhone}</span>
            </a>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 font-semibold">
              <MapPin className="w-3.5 h-3.5" />
              <span>Rayachoty (516269) • Open 24h</span>
            </span>
          </div>
        </div>

        {/* All 6 Verified Channels Grid */}
        <section className="space-y-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Globe className="w-4 h-4 text-cyan-400" />
            <span>{t.quickActionsTitle}</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Website & Interactive 100+ SKU Catalogue Card */}
            <div className="p-5 rounded-2xl border border-cyan-500/40 bg-cyan-500/10 hover:border-cyan-400 transition-all flex flex-col justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="p-3 rounded-xl border bg-cyan-500/20 text-cyan-300 border-cyan-400/40 shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">
                    {lang === 'te' ? 'వెబ్‌సైట్ & 100+ ప్రొడక్ట్ కేటలాగ్' : 'Website & 100+ SKU Catalogue'}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {CATEGORIES.length} Categories • Frozen Snacks, Cheese, Sauces & Packaging
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    AnalyticsService.trackHubAction('website', 'Opened Interactive Products Catalogue from Hub');
                    onNavigate('products');
                  }}
                  className="px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs transition-colors"
                >
                  {lang === 'te' ? 'కేటలాగ్ చూడు' : `Browse ${liveCatalog.length} Products`}
                </button>
                <a
                  href={BUSINESS_INFO.catalogueUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => AnalyticsService.trackCatalogueOpen()}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#070d1f] border border-cyan-500/30 text-cyan-300 hover:text-white font-bold text-xs"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Full HTML List</span>
                </a>
              </div>
            </div>

            {channelCards.map((card) => (
              <div
                key={card.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between gap-4 ${card.accent}`}
              >
                <div className="flex items-start gap-3.5">
                  <div className={`p-3 rounded-xl border shrink-0 ${card.iconBg}`}>
                    <card.Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white">{card.title}</h3>
                    <p className="text-xs text-slate-300 mt-0.5 break-all">{card.subtitle}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={card.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => AnalyticsService.trackHubAction(card.id as any)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/15 transition-colors"
                  >
                    <span>{card.cta}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  {'secondaryHref' in card && card.secondaryHref && (
                    <a
                      href={card.secondaryHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        AnalyticsService.trackHubAction(
                          card.id === 'maps' ? 'review' : 'instagram',
                          card.secondaryLabel
                        )
                      }
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#070d1f] border border-slate-700 hover:border-amber-400 text-amber-300 font-bold text-xs"
                    >
                      <span>{card.secondaryLabel}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Smart AI Product & Route Finder */}
        <section className="rounded-3xl bg-[#0f1c3f]/90 border border-amber-500/30 p-6 space-y-5 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-amber-400/15 border border-amber-400/30 text-amber-300">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-white">{t.aiTitle}</h2>
                <p className="text-xs text-slate-300 mt-0.5">{t.aiSub}</p>
              </div>
            </div>
            {quoteCount > 0 && (
              <button
                onClick={onOpenQuote}
                className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs"
              >
                {t.viewQuoteBtn} ({quoteCount})
              </button>
            )}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.aiPlaceholder}
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#070d1f] border border-slate-700 focus:border-amber-400 focus:outline-none text-sm text-white placeholder:text-slate-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                onClick={() => {
                  setQuery(chip);
                  AnalyticsService.trackHubAction('ai_helper', `Quick chip: ${chip}`);
                }}
                className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#070d1f] border border-slate-700 hover:border-cyan-400 text-slate-200 transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>

          {!query.trim() ? (
            <p className="text-xs text-slate-400">{t.aiEmptyHint}</p>
          ) : (
            <div className="space-y-4">
              {guidance && (
                <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-100 leading-relaxed space-y-2">
                  <p>{guidance}</p>
                  <a
                    href={queryWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => AnalyticsService.trackWhatsAppInquiry(undefined, query)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] text-white font-bold text-xs"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{t.rateBtn}</span>
                  </a>
                </div>
              )}

              {matches.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {matches.map((prod) => (
                    <div
                      key={prod.sku}
                      className="p-3.5 rounded-2xl bg-[#070d1f] border border-slate-800 flex items-center gap-3"
                    >
                      <img
                        src={assetUrl(prod.image)}
                        alt={prod.name}
                        className="w-16 h-16 rounded-xl object-cover bg-slate-900 shrink-0"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="text-[10px] font-mono text-cyan-300 truncate">
                          {prod.brand} • {prod.pack}
                        </div>
                        <h4 className="text-xs font-bold text-white truncate">{prod.name}</h4>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            onClick={() => onAddToQuote(prod)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-400/20 border border-amber-400/40 text-amber-300 hover:bg-amber-400 hover:text-slate-950 font-bold text-[11px] transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                            <span>{t.addQuoteBtn}</span>
                          </button>
                          <a
                            href={`${BUSINESS_INFO.whatsappUrl}?text=${encodeURIComponent(
                              `Hi RAIS Agencies, please share today's wholesale rate for ${prod.name} (${prod.pack}, SKU: ${prod.sku}).`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => AnalyticsService.trackWhatsAppInquiry(prod.sku, prod.name)}
                            className="text-[11px] font-bold text-emerald-400 hover:underline"
                          >
                            WhatsApp Rate →
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                !guidance && (
                  <div className="p-4 rounded-2xl bg-[#070d1f] border border-slate-800 text-xs text-slate-300 space-y-2">
                    <p>{t.noMatchPrefix}</p>
                    <a
                      href={queryWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => AnalyticsService.trackWhatsAppInquiry(undefined, query)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#25D366] text-white font-bold text-xs"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{t.rateBtn}</span>
                    </a>
                  </div>
                )
              )}
            </div>
          )}
        </section>

        {/* Master 1-in-All QR Print & Download Kit */}
        <section className="rounded-3xl bg-[#0f1c3f]/90 border border-cyan-500/30 p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6 shadow-2xl">
          <div className="w-44 h-44 sm:w-48 sm:h-48 rounded-2xl bg-white p-2.5 shrink-0 shadow-xl">
            <img
              src={assetUrl('/images/rais_master_connect_qr.png')}
              alt="RAIS Agencies 1-in-All Master QR Code"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="flex-1 space-y-3 text-center md:text-left">
            <h2 className="text-lg font-extrabold text-white">{t.qrKitTitle}</h2>
            <p className="text-xs text-slate-300 leading-relaxed">{t.qrKitSub}</p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-1">
              <button
                onClick={handleCopyUrl}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#070d1f] border border-slate-700 hover:border-cyan-400 text-xs font-bold text-cyan-300"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? t.copied : t.copyLink}</span>
              </button>

              <a
                href={assetUrl('/images/rais_master_connect_qr.png')}
                download="RAIS-Master-1inAll-QR.png"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>QR PNG (2400px)</span>
              </a>

              <a
                href={assetUrl('/images/rais_master_connect_qr.svg')}
                download="RAIS-Master-1inAll-QR.svg"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/15"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Vector SVG</span>
              </a>

              <a
                href={assetUrl('/images/rais_master_connect_standee_300dpi.png')}
                download="RAIS-Master-Counter-Standee-300DPI.png"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-300 font-bold text-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Counter Standee (300 DPI)</span>
              </a>

              <a
                href={assetUrl('/images/rais_master_connect_sticker_300dpi.png')}
                download="RAIS-Master-Box-Sticker-300DPI.png"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-300 font-bold text-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Box Sticker (300 DPI)</span>
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
