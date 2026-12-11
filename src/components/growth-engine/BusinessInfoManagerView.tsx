import React, { useEffect, useMemo, useRef, useState } from 'react';
import { invalidateCatalogCache } from '../../hooks/useCatalogProducts';
import {
  Check,
  CheckCircle2,
  Copy,
  Eye,
  Globe,
  Image as ImageIcon,
  Layers,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { api, BusinessProfile, CatalogSKU, ServiceArea } from '../../services/api';
import { BUSINESS_INFO, PRODUCTS } from '../../data/catalogue';
import { assetUrl } from '../../utils/assetUrl';
import { ConfirmDialog, ModalShell, NoticeBanner, StatusBadge } from './uiShared';

interface BusinessInfoManagerViewProps {
  onStatsChange?: () => void;
}

const STATIC_MEDIA = [
  {
    key: 'static-1',
    title: 'Commercial Deep Freezer Inventory Fleet',
    category: 'Cold Storage',
    filename: 'commercial_chest_freezers_row.jpg',
    imageUrl: assetUrl('/assets/enhanced_insta_photos/08_Depot_Facility/commercial_chest_freezers_row.jpg'),
    caption: '-18°C cold-chain deep freezers holding verified Triken momos, chicken nuggets & french fries.',
  },
  {
    key: 'static-2',
    title: 'Milky Mist Diced Mozzarella (1kg & 2kg)',
    category: 'Dairy Products',
    filename: 'milky_mist_mozzarella_diced_packs.jpg',
    imageUrl: assetUrl('/assets/enhanced_insta_photos/03_Dairy_Cheese/milky_mist_mozzarella_diced_packs.jpg'),
    caption: 'High-stretch commercial mozzarella cheese pouches ready for pizzerias and cafes.',
  },
  {
    key: 'static-3',
    title: 'Amul French Fries (9mm Regular Cut)',
    category: 'Frozen Foods',
    filename: 'amul_french_fries_9mm.jpg',
    imageUrl: assetUrl('/assets/enhanced_insta_photos/02_Veg_Snacks/amul_french_fries_9mm.jpg'),
    caption: 'Grade-A 9mm crispy fries for QSR and fast-food counters.',
  },
  {
    key: 'static-4',
    title: 'Triken Chicken Momos (1kg Pack)',
    category: 'Frozen Foods',
    filename: 'triken_chicken_momos_pack_details.jpg',
    imageUrl: assetUrl('/assets/enhanced_insta_photos/01_Frozen_Chicken/triken_chicken_momos_pack_details.jpg'),
    caption: 'Thin-wrapper frozen chicken momos in cold storage.',
  },
  {
    key: 'static-5',
    title: 'Habit Canned Mushrooms, Baby Corn & Jalapenos',
    category: 'Sauces & Canned',
    filename: 'habit_canned_mushrooms_babycorn_jalapenos.jpg',
    imageUrl: assetUrl('/assets/enhanced_insta_photos/06_Canned_Syrups/habit_canned_mushrooms_babycorn_jalapenos.jpg'),
    caption: 'Commercial canned toppings for pizzerias, cafes, and hotel kitchens.',
  },
  {
    key: 'static-6',
    title: 'Printed Pizza Boxes & Burger Packaging',
    category: 'Packaging',
    filename: 'pizza_boxes_8x8_printed_plain_flat.jpg',
    imageUrl: assetUrl('/assets/enhanced_insta_photos/07_Packaging_Disposables/pizza_boxes_8x8_printed_plain_flat.jpg'),
    caption: '3-ply corrugated takeaway pizza boxes and clamshell food packaging.',
  },
  {
    key: 'static-7',
    title: 'RAIS Agencies Depot Storefront',
    category: 'Cold Storage',
    filename: 'rais_storefront_official.jpg',
    imageUrl: assetUrl('/images/ref-assets/rais_storefront_official.jpg'),
    caption: 'Beside Indel Money Bank, Sundupalli Road, Rayachoty (516269).',
  },
];

const MEDIA_CATEGORIES = ['ALL', 'Cold Storage', 'Dairy Products', 'Frozen Foods', 'Sauces & Canned', 'Bakery', 'Packaging'];

export const BusinessInfoManagerView: React.FC<BusinessInfoManagerViewProps> = ({ onStatsChange }) => {
  const [subTab, setSubTab] = useState<'catalogue' | 'profile' | 'media'>('catalogue');
  const [notice, setNotice] = useState<{ text: string; tone?: 'success' | 'error' | 'info' } | null>(null);
  const [loading, setLoading] = useState(true);
  const [offlineReadonly, setOfflineReadonly] = useState(false);

  // Profile & Service Areas
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [newAreaName, setNewAreaName] = useState('');
  const [newAreaFreq, setNewAreaFreq] = useState('Scheduled Route');
  const [newAreaNotes, setNewAreaNotes] = useState('');
  const [deleteAreaTarget, setDeleteAreaTarget] = useState<ServiceArea | null>(null);

  // 100-SKU Catalog
  const [skus, setSkus] = useState<CatalogSKU[]>([]);
  const [skuSearch, setSkuSearch] = useState('');
  const [skuCategory, setSkuCategory] = useState('ALL');
  const [onlyOutOfStock, setOnlyOutOfStock] = useState(false);
  const [showSkuModal, setShowSkuModal] = useState(false);
  const [editingSku, setEditingSku] = useState<CatalogSKU | null>(null);
  const [skuForm, setSkuForm] = useState({
    sku: '',
    name: '',
    brand: '',
    category: 'Frozen Veg Snacks',
    pack_size: '1 kg',
    hsn_code: '',
    selling_price: '',
    price_unit: '',
    stock_quantity: '',
    description: '',
    in_stock: true,
    is_commercial_focus: true,
  });
  const [savingSku, setSavingSku] = useState(false);
  const [deleteSkuTarget, setDeleteSkuTarget] = useState<CatalogSKU | null>(null);

  // Media Library
  const [cloudMedia, setCloudMedia] = useState<any[]>([]);
  const [mediaCategory, setMediaCategory] = useState('ALL');
  const [uploadCategory, setUploadCategory] = useState('Cold Storage');
  const [uploadSku, setUploadSku] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [lightboxMedia, setLightboxMedia] = useState<{ title: string; imageUrl: string; caption?: string } | null>(null);
  const [editingMedia, setEditingMedia] = useState<any | null>(null);
  const [mediaEditForm, setMediaEditForm] = useState({ title: '', category: 'Cold Storage', caption: '', sku: '' });
  const [deleteMediaTarget, setDeleteMediaTarget] = useState<any | null>(null);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    setOfflineReadonly(false);
    try {
      const [pData, skusData, areasData, mediaData] = await Promise.all([
        api.getProfile(),
        api.listSkus(),
        api.listServiceAreas(),
        api.listMediaAssets().catch(() => []),
      ]);
      setProfile(pData);
      setSkus(skusData || []);
      setAreas(areasData || []);
      setCloudMedia(mediaData || []);
    } catch {
      setOfflineReadonly(true);
      setProfile({
        id: 0,
        business_name: BUSINESS_INFO.name,
        tagline: BUSINESS_INFO.tagline,
        address: BUSINESS_INFO.address,
        city: 'Rayachoty',
        state: 'Andhra Pradesh',
        pin_code: '516269',
        primary_phone: BUSINESS_INFO.primaryPhone,
        secondary_phone: '',
        whatsapp_number: BUSINESS_INFO.whatsappNumber,
        website_url: 'https://rais-agencies-rct.github.io/',
        catalogue_url: 'https://rais-agencies-rct.github.io/#/products',
        google_maps_url: BUSINESS_INFO.gmbUrl,
        primary_category: 'Wholesale food store',
        secondary_categories: 'Frozen food manufacturer, Food products supplier',
        description: BUSINESS_INFO.tagline,
      });
      setSkus(
        PRODUCTS.map((p, i) => ({
          id: i + 1,
          sku: p.sku,
          name: p.name,
          brand: p.brand,
          category: p.categoryName,
          pack_size: p.pack,
          in_stock: true,
          is_commercial_focus: Boolean(p.isFeatured),
          description: p.description,
          verification_status: 'VERIFIED',
        }))
      );
      setAreas(
        BUSINESS_INFO.deliveryRoutes.map((routeName, i) => ({
          id: i + 1,
          area_name: routeName,
          is_primary: i === 0,
          delivery_frequency: i === 0 ? 'Daily Fulfillment' : 'Scheduled Route',
          notes: 'Wholesale cold-chain delivery route',
          verification_status: 'VERIFIED',
        }))
      );
    } finally {
      setLoading(false);
    }
  };

  const skuCategories = useMemo(
    () => ['ALL', ...Array.from(new Set(skus.map((s) => s.category).filter(Boolean)))],
    [skus]
  );

  const filteredSkus = useMemo(() => {
    const q = skuSearch.trim().toLowerCase();
    return skus.filter((s) => {
      if (skuCategory !== 'ALL' && s.category !== skuCategory) return false;
      if (onlyOutOfStock && s.in_stock) return false;
      if (q && !`${s.sku} ${s.name} ${s.brand} ${s.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [skus, skuSearch, skuCategory, onlyOutOfStock]);

  const handleToggleStock = async (sku: CatalogSKU) => {
    if (offlineReadonly) return;
    try {
      const updated = await api.updateSku(sku.id, { in_stock: !sku.in_stock });
      setSkus((prev) => prev.map((s) => (s.id === sku.id ? updated : s)));
      invalidateCatalogCache();
      setNotice({
        text: `${updated.name} marked ${updated.in_stock ? 'IN STOCK (-18°C)' : 'OUT OF STOCK'}. Storefront syncs live!`,
        tone: 'success',
      });
    } catch (err: any) {
      setNotice({ text: err?.message || 'Failed to toggle SKU stock', tone: 'error' });
    }
  };

  const openAddSkuModal = () => {
    setEditingSku(null);
    setSkuForm({
      sku: '',
      name: '',
      brand: 'Milky Mist',
      category: 'Dairy & Cheese',
      pack_size: '1 kg',
      hsn_code: '',
      selling_price: '',
      price_unit: '',
      stock_quantity: '',
      description: '',
      in_stock: true,
      is_commercial_focus: true,
    });
    setShowSkuModal(true);
  };

  const openEditSkuModal = (sku: CatalogSKU) => {
    setEditingSku(sku);
    setSkuForm({
      sku: sku.sku,
      name: sku.name,
      brand: sku.brand,
      category: sku.category,
      pack_size: sku.pack_size,
      hsn_code: sku.hsn_code || '',
      selling_price: sku.selling_price != null ? String(sku.selling_price) : '',
      price_unit: sku.price_unit || '',
      stock_quantity: sku.stock_quantity != null ? String(sku.stock_quantity) : '',
      description: sku.description || '',
      in_stock: sku.in_stock,
      is_commercial_focus: sku.is_commercial_focus,
    });
    setShowSkuModal(true);
  };

  const handleSaveSku = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSku(true);
    try {
      const payload: Partial<CatalogSKU> = {
        sku: skuForm.sku.trim(),
        name: skuForm.name.trim(),
        brand: skuForm.brand.trim(),
        category: skuForm.category.trim(),
        pack_size: skuForm.pack_size.trim(),
        hsn_code: skuForm.hsn_code.trim() || undefined,
        selling_price: skuForm.selling_price !== '' ? Number(skuForm.selling_price) : null,
        price_unit: skuForm.price_unit.trim() || undefined,
        stock_quantity: skuForm.stock_quantity !== '' ? Number(skuForm.stock_quantity) : null,
        description: skuForm.description.trim() || undefined,
        in_stock: skuForm.in_stock,
        is_commercial_focus: skuForm.is_commercial_focus,
      };
      if (editingSku) {
        const updated = await api.updateSku(editingSku.id, payload);
        setSkus((prev) => prev.map((s) => (s.id === editingSku.id ? updated : s)));
        invalidateCatalogCache();
        setNotice({ text: `Updated SKU ${updated.sku}.`, tone: 'success' });
      } else {
        const created = await api.addSku(payload);
        setSkus((prev) => [created, ...prev]);
        invalidateCatalogCache();
        setNotice({ text: `Added new SKU ${created.sku} to Neon Postgres!`, tone: 'success' });
      }
      setShowSkuModal(false);
      onStatsChange?.();
    } catch (err: any) {
      setNotice({ text: err?.message || 'Failed to save SKU', tone: 'error' });
    } finally {
      setSavingSku(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || offlineReadonly) return;
    setSavingProfile(true);
    try {
      const updated = await api.updateProfile(profile);
      setProfile(updated);
      setNotice({ text: 'Depot profile & NAP details updated in Neon Postgres.', tone: 'success' });
      onStatsChange?.();
    } catch (err: any) {
      setNotice({ text: err?.message || 'Failed to update profile', tone: 'error' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddArea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAreaName.trim() || offlineReadonly) return;
    try {
      const created = await api.addServiceArea({
        area_name: newAreaName.trim(),
        delivery_frequency: newAreaFreq,
        notes: newAreaNotes.trim() || undefined,
      });
      setAreas((prev) => [...prev, created]);
      setNewAreaName('');
      setNewAreaNotes('');
      setNotice({ text: `Added service area "${created.area_name}".`, tone: 'success' });
    } catch (err: any) {
      setNotice({ text: err?.message || 'Failed to add service area', tone: 'error' });
    }
  };

  const handleUploadMedia = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      const title = file.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' ');
      setUploadingMedia(true);
      try {
        await api.createMediaAsset({
          title,
          filename: file.name,
          file_path: dataUrl,
          category: uploadCategory,
          sku: uploadSku || undefined,
          caption: 'Uploaded genuine depot photo stored in Neon Postgres.',
        });
        const fresh = await api.listMediaAssets();
        setCloudMedia(fresh);
        setNotice({ text: `Uploaded "${title}" cleanly to cloud media vault.`, tone: 'success' });
      } catch (err: any) {
        setNotice({ text: err?.message || 'Image upload failed', tone: 'error' });
      } finally {
        setUploadingMedia(false);
        e.target.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  const allMediaItems = useMemo(() => {
    const cloud = (cloudMedia || []).map((a) => ({
      key: `cloud-${a.id}`,
      cloudId: a.id,
      title: a.title,
      category: a.category || 'Cold Storage',
      filename: a.filename,
      imageUrl: a.file_path,
      caption: a.caption || '',
      sku: a.sku || '',
      isCloud: true,
    }));
    const staticMapped = STATIC_MEDIA.map((s) => ({ ...s, cloudId: null as number | null, sku: '', isCloud: false }));
    const merged = [...cloud, ...staticMapped];
    if (mediaCategory === 'ALL') return merged;
    return merged.filter((m) => m.category === mediaCategory);
  }, [cloudMedia, mediaCategory]);

  if (loading || !profile) {
    return (
      <div className="p-12 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
        <RefreshCw className="w-5 h-5 animate-spin text-amber-400" />
        <span>Loading 100-SKU Catalogue &amp; Depot Operations...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#0f172a] border border-slate-800 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-400" />
            <span>100-SKU Wholesale Catalogue, Depot Profile &amp; Media</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Single database source of truth for storefront stock status, optional wholesale trade rates, verified NAP corridors, and authentic depot photos.
          </p>
        </div>
        <button onClick={loadAll} className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5">
          <RefreshCw className="w-3.5 h-3.5 text-amber-400" /> Sync Catalog
        </button>
      </div>

      <NoticeBanner notice={notice} onDismiss={() => setNotice(null)} />

      {/* Subtabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSubTab('catalogue')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
            subTab === 'catalogue' ? 'bg-amber-500 text-slate-950' : 'bg-[#0f172a] text-slate-300 border border-slate-800'
          }`}
        >
          <Layers className="w-3.5 h-3.5" /> Wholesale Catalogue ({skus.length} SKUs)
        </button>
        <button
          onClick={() => setSubTab('profile')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
            subTab === 'profile' ? 'bg-amber-500 text-slate-950' : 'bg-[#0f172a] text-slate-300 border border-slate-800'
          }`}
        >
          <Globe className="w-3.5 h-3.5" /> Depot Profile &amp; Areas ({areas.length})
        </button>
        <button
          onClick={() => setSubTab('media')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
            subTab === 'media' ? 'bg-amber-500 text-slate-950' : 'bg-[#0f172a] text-slate-300 border border-slate-800'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" /> Depot Media Library ({allMediaItems.length})
        </button>
      </div>

      {/* ==================== TAB 1: 100-SKU WHOLESALE CATALOGUE ==================== */}
      {subTab === 'catalogue' && (
        <div className="space-y-4">
          <div className="bg-[#0f172a] border border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                <input
                  value={skuSearch}
                  onChange={(e) => setSkuSearch(e.target.value)}
                  placeholder="Search SKU code, product name, or brand..."
                  className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white"
                />
              </div>
              <select
                value={skuCategory}
                onChange={(e) => setSkuCategory(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white"
              >
                {skuCategories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <label className="flex items-center gap-1.5 text-slate-300 px-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyOutOfStock}
                  onChange={(e) => setOnlyOutOfStock(e.target.checked)}
                />
                <span>Out of Stock only</span>
              </label>
            </div>
            <button
              onClick={openAddSkuModal}
              disabled={offlineReadonly}
              className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center gap-1.5 disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" /> Add SKU
            </button>
          </div>

          <div className="bg-[#0f172a] border border-slate-800 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#070b14] text-slate-400 border-b border-slate-800 text-[10px] uppercase">
                <tr>
                  <th className="p-3">SKU</th>
                  <th className="p-3">Product &amp; Brand</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Pack</th>
                  <th className="p-3">Trade Rate (Internal)</th>
                  <th className="p-3">Stock Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredSkus.map((sku) => (
                  <tr key={sku.id} className="hover:bg-slate-800/30">
                    <td className="p-3 font-mono font-bold text-amber-400">{sku.sku}</td>
                    <td className="p-3">
                      <div className="font-semibold text-white">{sku.name}</div>
                      <div className="text-[11px] text-slate-400">{sku.brand}{sku.hsn_code ? ` · HSN ${sku.hsn_code}` : ''}</div>
                    </td>
                    <td className="p-3 text-slate-300">{sku.category}</td>
                    <td className="p-3 font-mono text-slate-400">{sku.pack_size}</td>
                    <td className="p-3 font-mono text-cyan-300">
                      {sku.selling_price != null ? `₹${sku.selling_price}/${sku.price_unit || sku.pack_size}` : 'Confirm on Quote'}
                    </td>
                    <td className="p-3">
                      <StatusBadge status={sku.in_stock ? 'LIVE' : 'UNAVAILABLE'} label={sku.in_stock ? 'IN STOCK' : 'OUT OF STOCK'} />
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleToggleStock(sku)}
                          disabled={offlineReadonly}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold"
                        >
                          {sku.in_stock ? 'Set Out of Stock' : 'Set In Stock'}
                        </button>
                        <button
                          onClick={() => openEditSkuModal(sku)}
                          disabled={offlineReadonly}
                          className="p-1.5 rounded bg-slate-800 text-amber-300"
                          title="Edit SKU & optional wholesale rate"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteSkuTarget(sku)}
                          disabled={offlineReadonly}
                          className="p-1.5 rounded bg-rose-500/15 text-rose-300"
                          title="Delete SKU"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: DEPOT PROFILE & SERVICE AREAS ==================== */}
      {subTab === 'profile' && (
        <div className="space-y-6">
          <form onSubmit={handleSaveProfile} className="bg-[#0f172a] border border-slate-800 rounded-xl p-6 space-y-4 text-xs">
            <h2 className="text-sm font-bold text-amber-400 border-b border-slate-800 pb-2">Canonical Depot &amp; NAP Profile</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Business Name</label>
                <input value={profile.business_name} onChange={(e) => setProfile({ ...profile, business_name: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white" />
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Primary Category</label>
                <input value={profile.primary_category} onChange={(e) => setProfile({ ...profile, primary_category: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white" />
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Tagline</label>
                <input value={profile.tagline || ''} onChange={(e) => setProfile({ ...profile, tagline: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white" />
              </div>
              <div className="md:col-span-2">
                <label className="text-slate-300 font-semibold block mb-1">Physical Landmark Address</label>
                <input value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white" />
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">City / PIN</label>
                <div className="grid grid-cols-2 gap-2">
                  <input value={profile.city} onChange={(e) => setProfile({ ...profile, city: e.target.value })} className="px-2.5 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white" />
                  <input value={profile.pin_code} onChange={(e) => setProfile({ ...profile, pin_code: e.target.value })} className="px-2.5 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white font-mono" />
                </div>
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Primary Phone</label>
                <input value={profile.primary_phone} onChange={(e) => setProfile({ ...profile, primary_phone: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white font-mono" />
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">WhatsApp Number</label>
                <input value={profile.whatsapp_number} onChange={(e) => setProfile({ ...profile, whatsapp_number: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white font-mono" />
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Website URL</label>
                <input value={profile.website_url} onChange={(e) => setProfile({ ...profile, website_url: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white" />
              </div>
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Description ({profile.description?.length || 0}/750)</label>
              <textarea rows={3} value={profile.description || ''} onChange={(e) => setProfile({ ...profile, description: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white" />
            </div>
            <div className="flex justify-end">
              <button type="submit" disabled={savingProfile || offlineReadonly} className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 font-bold flex items-center gap-1.5">
                <Save className="w-3.5 h-3.5" />
                <span>{savingProfile ? 'Saving...' : 'Save Depot Profile'}</span>
              </button>
            </div>
          </form>

          <div className="bg-[#0f172a] border border-slate-800 rounded-xl p-6 space-y-4 text-xs">
            <h2 className="text-sm font-bold text-amber-400 flex items-center gap-2">
              <MapPin className="w-4 h-4" /> Delivery Routes &amp; Service Areas ({areas.length})
            </h2>
            <form onSubmit={handleAddArea} className="grid grid-cols-1 md:grid-cols-4 gap-2">
              <input required value={newAreaName} onChange={(e) => setNewAreaName(e.target.value)} placeholder="Town / Corridor *" className="px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white" />
              <input value={newAreaFreq} onChange={(e) => setNewAreaFreq(e.target.value)} placeholder="Delivery Frequency" className="px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white" />
              <input value={newAreaNotes} onChange={(e) => setNewAreaNotes(e.target.value)} placeholder="Route notes" className="px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white" />
              <button type="submit" disabled={offlineReadonly} className="px-3 py-2 rounded-lg bg-amber-500 text-slate-950 font-bold flex items-center justify-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Add Route
              </button>
            </form>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {areas.map((a) => (
                <div key={a.id} className="p-3 rounded-lg bg-[#070b14] border border-slate-800 flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-white">{a.area_name}</div>
                    <div className="text-[11px] text-slate-400">{a.delivery_frequency}</div>
                    {a.notes && <div className="text-[10px] text-slate-500 mt-0.5">{a.notes}</div>}
                  </div>
                  <button onClick={() => setDeleteAreaTarget(a)} disabled={offlineReadonly} className="p-1 rounded text-rose-300 hover:bg-rose-500/20">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: DEPOT MEDIA LIBRARY ==================== */}
      {subTab === 'media' && (
        <div className="space-y-4">
          <div className="bg-[#0f172a] border border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap gap-1.5">
              {MEDIA_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setMediaCategory(cat)}
                  className={`px-2.5 py-1.5 rounded-lg font-semibold ${
                    mediaCategory === cat ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-[#070b14] text-slate-300 border border-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-[#070b14] border border-slate-700 text-white"
              >
                {MEDIA_CATEGORIES.filter((c) => c !== 'ALL').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                value={uploadSku}
                onChange={(e) => setUploadSku(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-[#070b14] border border-slate-700 text-white max-w-[160px]"
              >
                <option value="">Link SKU (Optional)</option>
                {skus.map((s) => (
                  <option key={s.id} value={s.sku}>{s.sku}</option>
                ))}
              </select>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleUploadMedia} className="hidden" />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingMedia}
                className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center gap-1"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingMedia ? 'Uploading...' : 'Upload Depot Photo'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {allMediaItems.map((item) => (
              <div key={item.key} className="bg-[#0f172a] border border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between">
                <div className="h-40 bg-[#070b14] relative overflow-hidden">
                  <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/35 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> GENUINE
                  </span>
                </div>
                <div className="p-3.5 space-y-2 text-xs flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[10px] font-mono text-amber-400 uppercase">
                      {item.category}{item.sku ? ` · ${item.sku}` : ''}
                    </div>
                    <div className="font-bold text-white line-clamp-1 mt-0.5">{item.title}</div>
                    <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">{item.caption}</p>
                  </div>
                  <div className="flex items-center gap-1.5 pt-2 border-t border-slate-800">
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(item.imageUrl);
                        setCopiedKey(item.key);
                        setTimeout(() => setCopiedKey(null), 2000);
                      }}
                      className="flex-1 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold flex items-center justify-center gap-1"
                    >
                      {copiedKey === item.key ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedKey === item.key ? 'Copied' : 'Copy URL'}</span>
                    </button>
                    <button
                      onClick={() => setLightboxMedia({ title: item.title, imageUrl: item.imageUrl, caption: item.caption })}
                      className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300"
                      title="Open in-app preview"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    {item.isCloud && item.cloudId && (
                      <>
                        <button
                          onClick={() => {
                            setEditingMedia(item);
                            setMediaEditForm({ title: item.title, category: item.category, caption: item.caption, sku: item.sku || '' });
                          }}
                          className="p-1.5 rounded bg-slate-800 text-amber-300"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteMediaTarget(item)}
                          className="p-1.5 rounded bg-rose-500/15 text-rose-300"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== MODAL: ADD / EDIT SKU ==================== */}
      <ModalShell
        isOpen={showSkuModal}
        onClose={() => setShowSkuModal(false)}
        title={editingSku ? `Edit SKU: ${editingSku.sku}` : 'Add Wholesale SKU to Neon Catalog'}
      >
        <form onSubmit={handleSaveSku} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input required disabled={Boolean(editingSku)} value={skuForm.sku} onChange={(e) => setSkuForm({ ...skuForm, sku: e.target.value })} placeholder="SKU Code *" className="px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white font-mono disabled:opacity-60" />
            <input required value={skuForm.name} onChange={(e) => setSkuForm({ ...skuForm, name: e.target.value })} placeholder="Product Name *" className="px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white" />
            <input required value={skuForm.brand} onChange={(e) => setSkuForm({ ...skuForm, brand: e.target.value })} placeholder="Brand *" className="px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white" />
            <input required value={skuForm.category} onChange={(e) => setSkuForm({ ...skuForm, category: e.target.value })} placeholder="Category *" className="px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white" />
            <input required value={skuForm.pack_size} onChange={(e) => setSkuForm({ ...skuForm, pack_size: e.target.value })} placeholder="Pack Size *" className="px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white" />
            <input value={skuForm.hsn_code} onChange={(e) => setSkuForm({ ...skuForm, hsn_code: e.target.value })} placeholder="HSN Code (optional)" className="px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white font-mono" />
            <input type="number" step="0.01" value={skuForm.selling_price} onChange={(e) => setSkuForm({ ...skuForm, selling_price: e.target.value })} placeholder="Verified Trade Rate ₹ (optional)" className="px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white font-mono" />
            <input value={skuForm.price_unit} onChange={(e) => setSkuForm({ ...skuForm, price_unit: e.target.value })} placeholder="Rate Unit (e.g., per kg / case)" className="px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white" />
          </div>
          <textarea rows={2} value={skuForm.description} onChange={(e) => setSkuForm({ ...skuForm, description: e.target.value })} placeholder="Commercial kitchen description..." className="w-full px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white" />
          <div className="flex gap-4">
            <label className="flex items-center gap-1.5 text-slate-300">
              <input type="checkbox" checked={skuForm.in_stock} onChange={(e) => setSkuForm({ ...skuForm, in_stock: e.target.checked })} />
              <span>In Stock (-18°C Ready)</span>
            </label>
            <label className="flex items-center gap-1.5 text-slate-300">
              <input type="checkbox" checked={skuForm.is_commercial_focus} onChange={(e) => setSkuForm({ ...skuForm, is_commercial_focus: e.target.checked })} />
              <span>Featured Commercial SKU</span>
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowSkuModal(false)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300">Cancel</button>
            <button type="submit" disabled={savingSku} className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 font-bold">{savingSku ? 'Saving...' : 'Save SKU'}</button>
          </div>
        </form>
      </ModalShell>

      {/* ==================== MODAL: LIGHTBOX PREVIEW (SAFE FOR DATA URIS) ==================== */}
      <ModalShell
        isOpen={Boolean(lightboxMedia)}
        onClose={() => setLightboxMedia(null)}
        title={lightboxMedia?.title || 'Media Preview'}
        maxWidth="max-w-2xl"
      >
        {lightboxMedia && (
          <div className="space-y-3 text-xs">
            <img src={lightboxMedia.imageUrl} alt={lightboxMedia.title} className="w-full max-h-[65vh] object-contain rounded-xl bg-black" />
            {lightboxMedia.caption && <p className="text-slate-300">{lightboxMedia.caption}</p>}
          </div>
        )}
      </ModalShell>

      {/* ==================== MODAL: EDIT CLOUD MEDIA ==================== */}
      <ModalShell isOpen={Boolean(editingMedia)} onClose={() => setEditingMedia(null)} title="Edit Uploaded Media Metadata">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!editingMedia?.cloudId) return;
            await api.updateMediaAsset(editingMedia.cloudId, mediaEditForm);
            setEditingMedia(null);
            setCloudMedia(await api.listMediaAssets());
            setNotice({ text: 'Media metadata updated.', tone: 'success' });
          }}
          className="space-y-3 text-xs"
        >
          <input required value={mediaEditForm.title} onChange={(e) => setMediaEditForm({ ...mediaEditForm, title: e.target.value })} placeholder="Title" className="w-full px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white" />
          <div className="grid grid-cols-2 gap-3">
            <select value={mediaEditForm.category} onChange={(e) => setMediaEditForm({ ...mediaEditForm, category: e.target.value })} className="px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white">
              {MEDIA_CATEGORIES.filter((c) => c !== 'ALL').map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input value={mediaEditForm.sku} onChange={(e) => setMediaEditForm({ ...mediaEditForm, sku: e.target.value })} placeholder="Linked SKU (optional)" className="px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white font-mono" />
          </div>
          <textarea rows={2} value={mediaEditForm.caption} onChange={(e) => setMediaEditForm({ ...mediaEditForm, caption: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-[#070b14] border border-slate-700 text-white" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditingMedia(null)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 font-bold">Save</button>
          </div>
        </form>
      </ModalShell>

      <ConfirmDialog
        isOpen={Boolean(deleteSkuTarget)}
        title="Delete Catalog SKU"
        message={`Delete ${deleteSkuTarget?.sku} (${deleteSkuTarget?.name}) from Neon Postgres catalog?`}
        confirmLabel="Delete SKU"
        onCancel={() => setDeleteSkuTarget(null)}
        onConfirm={async () => {
          if (!deleteSkuTarget) return;
          await api.deleteSku(deleteSkuTarget.id);
          setSkus((prev) => prev.filter((s) => s.id !== deleteSkuTarget.id));
          invalidateCatalogCache();
          setDeleteSkuTarget(null);
          onStatsChange?.();
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteAreaTarget)}
        title="Remove Service Area"
        message={`Remove delivery corridor "${deleteAreaTarget?.area_name}"?`}
        confirmLabel="Remove"
        onCancel={() => setDeleteAreaTarget(null)}
        onConfirm={async () => {
          if (!deleteAreaTarget) return;
          await api.deleteServiceArea(deleteAreaTarget.id);
          setAreas((prev) => prev.filter((a) => a.id !== deleteAreaTarget.id));
          setDeleteAreaTarget(null);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteMediaTarget)}
        title="Delete Uploaded Photo"
        message={`Delete "${deleteMediaTarget?.title}" permanently from Neon Postgres Media Library?`}
        confirmLabel="Delete Photo"
        onCancel={() => setDeleteMediaTarget(null)}
        onConfirm={async () => {
          if (!deleteMediaTarget?.cloudId) return;
          await api.deleteMediaAsset(deleteMediaTarget.cloudId);
          setCloudMedia((prev) => prev.filter((m) => m.id !== deleteMediaTarget.cloudId));
          setDeleteMediaTarget(null);
        }}
      />
    </div>
  );
};
