import React, { useMemo, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatRp } from '../data/seed';
import { PaymentSelector } from '../components/PaymentSelector';
import { ResilientImage } from '../components/ResilientImage';
import { Shell } from '../components/Shell';
import type { PaymentSelection } from '../types';

const STORE_CATEGORIES = [
  'all',
  'Seragam PDH/PDL',
  'Pakaian/Taktikal',
  'Peralatan SAR/Rescue',
  'Camping/Logistik',
] as const;

const SHIPPING_OPTIONS = [
  { value: 0, label: 'Ambil di Sekretariat (Rp 0)' },
  { value: 25000, label: 'Kurir Reguler Jabodetabek (Rp 25.000)' },
  { value: 45000, label: 'Kargo Luar Kota (Rp 45.000)' },
];

export const TokoSarView: React.FC = () => {
  const {
    products,
    cart,
    cartCount,
    isMemberMode,
    setMemberMode,
    addToCart,
    updateCartQty,
    submitOrder,
    recordPaymentTransaction,
    currentUser,
  } = useApp();

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [shippingCost, setShippingCost] = useState(0);
  const [paymentSelection, setPaymentSelection] =
    useState<PaymentSelection | null>(null);
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);
  const [lastPaymentInfo, setLastPaymentInfo] = useState<{
    id: string;
    channel: string;
    ref: string;
    status: string;
  } | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catMatch =
        activeCategory === 'all' || p.category === activeCategory;
      const textMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [products, activeCategory, searchQuery]);

  const { subtotal, publicTotal, savings, total } = useMemo(() => {
    let sub = 0;
    let pub = 0;
    for (const item of cart) {
      const p = products.find((prod) => prod.id === item.id);
      if (!p) continue;
      sub += (isMemberMode ? p.priceMember : p.pricePublic) * item.qty;
      pub += p.pricePublic * item.qty;
    }
    const sav = isMemberMode ? pub - sub : 0;
    return {
      subtotal: sub,
      publicTotal: pub,
      savings: sav,
      total: sub + shippingCost,
    };
  }, [cart, products, isMemberMode, shippingCost]);

  const handleAddToCart = (productId: string) => {
    setLastOrderId(null);
    addToCart(productId);
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    const customerLabel = currentUser
      ? `${currentUser.name} (${currentUser.role})`
      : isMemberMode
        ? 'Ahmad Fauzan (Anggota)'
        : 'Tamu Umum';
    const shippingLabel =
      SHIPPING_OPTIONS.find((s) => s.value === shippingCost)?.label ||
      'Ambil di Sekretariat';
    const finalTotal = paymentSelection?.totalAmount || total;
    const id = submitOrder(customerLabel, finalTotal, shippingLabel);
    if (paymentSelection) {
      const tx = recordPaymentTransaction({
        service: 'TOKO_SAR',
        serviceRefId: id,
        title: `Pesanan Toko SAR ${id}`,
        payerName: customerLabel,
        method: paymentSelection.method,
        channelLabel: paymentSelection.channelLabel,
        referenceCode: paymentSelection.referenceCode,
        amount: total,
        uniqueCode: paymentSelection.uniqueCode,
        totalAmount: finalTotal,
        proofFileName: paymentSelection.proofFileName,
        status: paymentSelection.status,
        verifiedBy:
          paymentSelection.status === 'BERHASIL'
            ? 'Gateway (Otomatis)'
            : undefined,
      });
      setLastPaymentInfo({
        id: tx.id,
        channel: tx.channelLabel,
        ref: tx.referenceCode,
        status: tx.status,
      });
    }
    setLastOrderId(id);
  };

  return (
    <Shell onStoreMemberLogin={() => setMemberMode(true)}>
      {/* Band 1: Store Header & Member Pricing Switcher (Charcoal Polarity) */}
      <section className="bg-charcoal text-on-charcoal border-b border-charcoal-muted">
        <div className="max-w-[1280px] mx-auto px-gutter-lg py-gutter-xl">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
            <div className="max-w-2xl flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-primary-container uppercase">
                UNIT USAHA KSU · PERLENGKAPAN LAPANGAN
              </span>
              <h1 className="font-headline text-headline-lg text-on-charcoal">
                Toko Perlengkapan SAR &amp; Taktikal
              </h1>
              <p className="font-body text-body-lg text-outline text-pretty">
                Belanja seragam resmi, perlengkapan rescue, dan logistik
                lapangan. Anggota Relawan KSU mendapat harga khusus otomatis dan
                nilai transaksi tercatat ke perhitungan SHU.
              </p>
            </div>

            {/* Interactive Price Mode Toggle */}
            <div className="bg-charcoal-muted border border-charcoal-muted p-gutter-md rounded-sm flex flex-col gap-gutter-xs shrink-0">
              <span className="font-label text-label-sm text-outline uppercase">
                MODE HARGA TAMPILAN
              </span>
              <div
                className="flex flex-wrap items-center gap-gutter-xs"
                role="group"
                aria-label="Pilih mode harga"
              >
                <button
                  type="button"
                  onClick={() => setMemberMode(false)}
                  className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-sm uppercase border whitespace-nowrap shrink-0 ${
                    !isMemberMode
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-outline text-on-charcoal bg-charcoal hover:bg-charcoal-muted'
                  }`}
                >
                  Tamu Umum
                </button>
                <button
                  type="button"
                  onClick={() => setMemberMode(true)}
                  className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-sm uppercase border whitespace-nowrap shrink-0 ${
                    isMemberMode
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-outline text-on-charcoal bg-charcoal hover:bg-charcoal-muted'
                  }`}
                >
                  Anggota Relawan (Diskon)
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Catalog Filter + Product Grid + Cart/Checkout Panel (Paper Polarity) */}
      <section id="katalog" className="bg-paper text-on-paper">
        <div className="max-w-[1280px] mx-auto px-gutter-lg py-gutter-xl">
          {/* Category Filter & Search Rail */}
          <div className="bg-surface border border-outline rounded-sm p-gutter-md mb-gutter-xl flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
            <div
              className="flex flex-wrap items-center gap-gutter-xs"
              role="group"
              aria-label="Filter kategori produk"
            >
              {STORE_CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-sm uppercase border whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-charcoal text-on-charcoal border-charcoal'
                        : 'bg-surface text-on-surface border-outline hover:border-charcoal'
                    }`}
                  >
                    {cat === 'all' ? 'Semua' : cat}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari seragam, helm, tenda..."
                aria-label="Cari produk SAR"
                className="w-full border border-outline rounded-sm px-gutter-md py-gutter-xs font-body text-body-md bg-paper focus:border-primary"
              />
            </div>
          </div>

          {/* 12-Col Split: 8 Cols Product Grid + 4 Cols Cart & Checkout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            {/* Left 8 Cols: Product Catalog */}
            <div className="lg:col-span-8">
              {filteredProducts.length === 0 ? (
                <div className="bg-surface border border-outline rounded-sm p-gutter-xl text-center">
                  <p className="font-body text-body-md text-on-surface-variant">
                    Tidak ada produk yang cocok dengan pencarian Anda.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg items-stretch">
                  {filteredProducts.map((p) => (
                    <article
                      key={p.id}
                      className="h-full bg-surface text-on-surface border border-outline rounded-sm overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="aspect-square bg-paper border-b border-outline overflow-hidden">
                          <ResilientImage
                            src={p.image}
                            alt={p.name}
                            className="w-full h-full object-cover"
                            fallbackLabel={p.name}
                            variant="product"
                          />
                        </div>
                        <div className="p-gutter-lg flex flex-col gap-gutter-xs">
                          <div className="flex items-center justify-between gap-gutter-xs">
                            <span className="font-label text-label-sm text-primary uppercase">
                              {p.category}
                            </span>
                            <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                              Stok: {p.stock}
                            </span>
                          </div>
                          <h3 className="font-headline text-title-lg text-on-surface">
                            {p.name}
                          </h3>
                          <p className="font-body text-body-md text-on-surface-variant text-pretty">
                            {p.desc}
                          </p>
                        </div>
                      </div>
                      <footer className="p-gutter-lg pt-gutter-md border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
                        {isMemberMode ? (
                          <div className="flex flex-col">
                            <span className="font-label text-label-sm text-on-surface-variant line-through tabular-nums">
                              {formatRp(p.pricePublic)} (Umum)
                            </span>
                            <span className="font-headline text-title-lg text-primary tabular-nums">
                              {formatRp(p.priceMember)}
                            </span>
                          </div>
                        ) : (
                          <div className="flex flex-col">
                            <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                              Anggota: {formatRp(p.priceMember)}
                            </span>
                            <span className="font-headline text-title-lg text-on-surface tabular-nums">
                              {formatRp(p.pricePublic)}
                            </span>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => handleAddToCart(p.id)}
                          className="inline-flex items-center justify-center bg-primary text-on-primary px-gutter-md py-gutter-sm min-h-10 rounded-sm font-body text-label-lg hover:bg-charcoal hover:text-on-charcoal whitespace-nowrap shrink-0"
                        >
                          + Keranjang
                        </button>
                      </footer>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* Right 4 Cols: Cart & Checkout Panel */}
            <aside
              id="keranjang-panel"
              className="lg:col-span-4 lg:sticky lg:top-24 bg-surface border border-charcoal rounded-sm flex flex-col"
            >
              <header className="p-gutter-lg border-b border-outline bg-charcoal text-on-charcoal flex items-center justify-between">
                <div>
                  <span className="font-label text-label-sm text-primary-container uppercase block">
                    RINGKASAN BELANJA
                  </span>
                  <h2 className="font-headline text-title-lg text-on-charcoal mt-gutter-xs">
                    Keranjang Pesanan
                  </h2>
                </div>
                <span className="inline-flex items-center justify-center min-w-[28px] h-7 px-gutter-sm bg-primary text-on-primary rounded-sm font-label text-label-sm tabular-nums">
                  {cartCount}
                </span>
              </header>

              {/* Cart Items List */}
              <div className="divide-y divide-outline-variant max-h-[360px] overflow-y-auto">
                {cart.length === 0 ? (
                  <div className="p-gutter-lg text-center font-body text-body-md text-on-surface-variant">
                    Keranjang belanja masih kosong. Pilih perlengkapan SAR dari
                    katalog.
                  </div>
                ) : (
                  cart.map((item) => {
                    const p = products.find((prod) => prod.id === item.id);
                    if (!p) return null;
                    const unitPrice = isMemberMode
                      ? p.priceMember
                      : p.pricePublic;
                    return (
                      <div
                        key={item.id}
                        className="p-gutter-md flex items-start justify-between gap-gutter-sm"
                      >
                        <div className="flex flex-col gap-gutter-xs min-w-0">
                          <span className="font-headline text-title-md text-on-surface">
                            {p.name}
                          </span>
                          <span className="font-label text-label-sm text-primary tabular-nums">
                            {formatRp(unitPrice)}
                          </span>
                        </div>
                        <div className="flex items-center gap-gutter-xs shrink-0">
                          <button
                            type="button"
                            onClick={() => updateCartQty(p.id, -1)}
                            aria-label={`Kurangi jumlah ${p.name}`}
                            className="inline-flex items-center justify-center w-8 h-8 border border-outline bg-paper text-on-surface rounded-sm hover:border-charcoal"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-6 text-center font-label text-label-md tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(p.id, 1)}
                            aria-label={`Tambah jumlah ${p.name}`}
                            className="inline-flex items-center justify-center w-8 h-8 border border-outline bg-paper text-on-surface rounded-sm hover:border-charcoal"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Cost Summary & Checkout Form */}
              <form
                onSubmit={handleCheckout}
                className="p-gutter-lg border-t border-outline bg-paper flex flex-col gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="shippingMethod"
                    className="font-label text-label-sm text-on-surface-variant uppercase"
                  >
                    Metode Pengiriman
                  </label>
                  <select
                    id="shippingMethod"
                    value={shippingCost}
                    onChange={(e) => setShippingCost(Number(e.target.value))}
                    className="w-full border border-outline rounded-sm px-gutter-md py-gutter-xs font-body text-body-md bg-surface focus:border-primary"
                  >
                    {SHIPPING_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="border-t border-b border-outline py-gutter-sm flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between font-body text-body-md text-on-surface-variant">
                    <span>Subtotal Produk</span>
                    <span className="font-label tabular-nums text-on-surface">
                      {formatRp(subtotal)}
                    </span>
                  </div>
                  {isMemberMode && savings > 0 && (
                    <div className="flex items-center justify-between font-body text-body-md text-on-success-container">
                      <span>Hemat Harga Anggota</span>
                      <span className="font-label tabular-nums">
                        -{formatRp(savings)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between font-body text-body-md text-on-surface-variant">
                    <span>Ongkos Kirim</span>
                    <span className="font-label tabular-nums text-on-surface">
                      {formatRp(shippingCost)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-gutter-xs border-t border-outline-variant">
                    <span className="font-headline text-title-md text-on-surface">
                      Total Bayar
                    </span>
                    <span className="font-headline text-title-lg text-primary tabular-nums">
                      {formatRp(total)}
                    </span>
                  </div>
                  {publicTotal > 0 && isMemberMode && (
                    <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                      Harga normal tamu: {formatRp(publicTotal)}
                    </span>
                  )}
                </div>

                <PaymentSelector
                  amount={total}
                  service="TOKO_SAR"
                  referenceHint={currentUser?.id || 'TOKO'}
                  compact
                  onChange={setPaymentSelection}
                />

                {lastOrderId && (
                  <div className="bg-success-container text-on-success-container p-gutter-md rounded-sm font-body text-body-md flex flex-col gap-1">
                    <span>
                      Pesanan <strong>{lastOrderId}</strong> tercatat!
                    </span>
                    {lastPaymentInfo && (
                      <span className="font-label text-[11px] uppercase tabular-nums">
                        {lastPaymentInfo.channel} · Ref: {lastPaymentInfo.ref} ·{' '}
                        {lastPaymentInfo.status.replace('_', ' ')}
                      </span>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={cart.length === 0}
                  className="w-full inline-flex items-center justify-center bg-primary text-on-primary px-gutter-lg py-gutter-sm min-h-[44px] rounded-sm font-body text-label-lg hover:bg-charcoal hover:text-on-charcoal disabled:opacity-40 disabled:pointer-events-none"
                >
                  Buat Pesanan Sekarang
                </button>
              </form>
            </aside>
          </div>
        </div>
      </section>
    </Shell>
  );
};
