import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Download,
  Edit3,
  Eye,
  Minus,
  Package,
  Plus,
  ReceiptText,
  Search,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { ASSET_IMAGES } from '../data/seedData';
import {
  ContactInquiry,
  Customer,
  CustomerStatus,
  CustomerTier,
  MetalFinish,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  TimeframeRange,
} from '../types/store';
import {
  computeAnalytics,
  filterCustomers,
  formatCurrency,
  GATEWAY_LABELS,
  generateOrdersCsv,
} from '../utils/commerce';
import { AnalyticsCharts } from './AnalyticsCharts';

type DashboardTab = 'analytics' | 'users' | 'orders' | 'inventory';

interface DashboardViewProps {
  products: Product[];
  customers: Customer[];
  orders: Order[];
  inquiries: ContactInquiry[];
  onAddCustomer: (customer: Omit<Customer, 'id' | 'joinedAt' | 'totalSpent' | 'ordersCount'>) => void;
  onUpdateCustomer: (id: string, updates: Partial<Customer>) => void;
  onDeleteCustomer: (id: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onAdjustStock: (productId: string, delta: number) => void;
  onAddProduct: (product: Omit<Product, 'id' | 'rating' | 'reviewsCount' | 'featured' | 'trending'>) => void;
  onTrackOrder: (orderId: string) => void;
  onReturnToStore: () => void;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Processing',
  'Insured Transit',
  'Delivered',
  'Cancelled',
];

const CUSTOMER_TIERS: Array<CustomerTier | 'All'> = [
  'All',
  'Private Client',
  'Collector',
  'Member',
];

const CATEGORY_OPTIONS: ProductCategory[] = [
  'Ring Collection',
  'Ear Rings',
  'Diamond',
  'Necklace',
  'Bangles Collection',
];

export function DashboardView({
  products,
  customers,
  orders,
  inquiries,
  onAddCustomer,
  onUpdateCustomer,
  onDeleteCustomer,
  onUpdateOrderStatus,
  onAdjustStock,
  onAddProduct,
  onTrackOrder,
  onReturnToStore,
}: DashboardViewProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('analytics');
  const [timeframe, setTimeframe] = useState<TimeframeRange>('12M');

  // User management state
  const [customerSearch, setCustomerSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<CustomerTier | 'All'>('All');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Customer form fields
  const [cName, setCName] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cCity, setCCity] = useState('');
  const [cTier, setCTier] = useState<CustomerTier>('Collector');
  const [cStatus, setCStatus] = useState<CustomerStatus>('Active');
  const [cMetal, setCMetal] = useState<MetalFinish>('Platinum');
  const [cNotes, setCNotes] = useState('');
  const [cFormError, setCFormError] = useState('');

  // Inventory add product modal state
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [pName, setPName] = useState('');
  const [pSku, setPSku] = useState('');
  const [pCategory, setPCategory] = useState<ProductCategory>('Ring Collection');
  const [pMetal, setPMetal] = useState<MetalFinish>('Platinum');
  const [pPrice, setPPrice] = useState('');
  const [pCarat, setPCarat] = useState('1.50 ct');
  const [pStock, setPStock] = useState('5');
  const [pError, setPError] = useState('');

  const analytics = useMemo(
    () => computeAnalytics(orders, customers, timeframe),
    [orders, customers, timeframe],
  );

  const visibleCustomers = useMemo(
    () => filterCustomers(customers, customerSearch, tierFilter),
    [customers, customerSearch, tierFilter],
  );

  const openCreateCustomerModal = () => {
    setEditingCustomer(null);
    setCName('');
    setCEmail('');
    setCPhone('');
    setCCity('');
    setCTier('Collector');
    setCStatus('Active');
    setCMetal('Platinum');
    setCNotes('');
    setCFormError('');
    setShowAddCustomer(true);
  };

  const openEditCustomerModal = (customer: Customer) => {
    setEditingCustomer(customer);
    setCName(customer.name);
    setCEmail(customer.email);
    setCPhone(customer.phone);
    setCCity(customer.city);
    setCTier(customer.tier);
    setCStatus(customer.status);
    setCMetal(customer.preferredMetal);
    setCNotes(customer.notes);
    setCFormError('');
    setShowAddCustomer(true);
  };

  const handleCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cEmail.trim()) || !cCity.trim()) {
      setCFormError('Enter a valid client name, email address, and city.');
      return;
    }
    setCFormError('');

    if (editingCustomer) {
      onUpdateCustomer(editingCustomer.id, {
        name: cName.trim(),
        email: cEmail.trim(),
        phone: cPhone.trim() || '+91 98201 55100',
        city: cCity.trim(),
        tier: cTier,
        status: cStatus,
        preferredMetal: cMetal,
        notes: cNotes.trim(),
      });
    } else {
      onAddCustomer({
        name: cName.trim(),
        email: cEmail.trim(),
        phone: cPhone.trim() || '+91 98201 55100',
        city: cCity.trim(),
        tier: cTier,
        status: cStatus,
        preferredMetal: cMetal,
        notes: cNotes.trim() || 'Added via executive dashboard.',
      });
    }
    setShowAddCustomer(false);
    setEditingCustomer(null);
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(pPrice);
    const numericStock = Number(pStock);
    if (!pName.trim() || !pSku.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      setPError('Provide a piece title, SKU, and valid INR price.');
      return;
    }
    setPError('');

    const imageByCategory: Record<ProductCategory, string> = {
      'Ring Collection': ASSET_IMAGES.solitaireRing,
      'Ear Rings': ASSET_IMAGES.chandelierEarrings,
      Diamond: ASSET_IMAGES.heroFloralRings,
      Necklace: ASSET_IMAGES.diamondBangles,
      'Bangles Collection': ASSET_IMAGES.diamondBangles,
    };

    const bannerByCategory: Record<ProductCategory, string> = {
      'Ring Collection': 'RING COLLECTION',
      'Ear Rings': 'EAR RING',
      Diamond: 'DIAMOND',
      Necklace: 'NECKLACE',
      'Bangles Collection': 'BANGLES COLLECTION',
    };

    onAddProduct({
      sku: pSku.trim().toUpperCase(),
      name: pName.trim(),
      category: pCategory,
      bannerLabel: bannerByCategory[pCategory],
      price: Math.round(numericPrice),
      metal: pMetal,
      caratWeight: pCarat.trim() || '1.25 ct',
      clarity: 'VVS1',
      colorGrade: 'D',
      certification: `GIA #${Math.floor(5000000 + Math.random() * 4000000)}`,
      stock: Number.isFinite(numericStock) && numericStock >= 0 ? Math.floor(numericStock) : 3,
      image: imageByCategory[pCategory],
      sizes: pCategory === 'Ring Collection' || pCategory === 'Diamond' ? ['5', '6', '7', '8'] : ['One Size'],
      description: `Atelier creation in ${pMetal} featuring GIA-certified natural diamonds (${pCarat.trim() || '1.25 ct'}).`,
    });

    setShowAddProduct(false);
    setPName('');
    setPSku('');
    setPPrice('');
  };

  const handleExportCsv = () => {
    const csv = generateOrdersCsv(orders);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solid-jewellery-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const navTabs: Array<{
    id: DashboardTab;
    label: string;
    count?: number;
    Icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'analytics', label: 'Analytics Overview', Icon: BarChart3 },
    { id: 'users', label: 'User Data', count: customers.length, Icon: Users },
    { id: 'orders', label: 'Orders & Payments', count: orders.length, Icon: ReceiptText },
    { id: 'inventory', label: 'Catalog Inventory', count: products.length, Icon: Package },
  ];

  const statusTone = (status: OrderStatus): string => {
    switch (status) {
      case 'Delivered':
        return 'text-emerald-700';
      case 'Insured Transit':
        return 'text-[#9A5E3B]';
      case 'Processing':
        return 'text-amber-700';
      case 'Cancelled':
        return 'text-red-700';
    }
  };

  return (
    <div className="bg-[#F8F7F6] min-h-[82vh]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8">
        {/* Top Workspace Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
          <div>
            <p className="text-xs font-medium text-neutral-500">
              Solid Jewellery / Executive Workspace
            </p>
            <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-neutral-950">
              Client Management &amp; Store Analytics
            </h1>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-neutral-300 bg-white text-neutral-800 hover:border-black transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export Orders CSV</span>
            </button>
            <button
              type="button"
              onClick={onReturnToStore}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-black text-white hover:bg-neutral-800 transition-colors whitespace-nowrap"
            >
              View Storefront
            </button>
          </div>
        </div>

        {/* Responsive Shell: Sidebar (desktop) + Horizontal Tabs (mobile) */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-3">
            <nav
              aria-label="Dashboard sections"
              className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0 bg-white border border-neutral-200/85 p-2"
            >
              {navTabs.map(({ id, label, count, Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-md text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-black text-white'
                        : 'text-neutral-700 hover:bg-[#FCE7DC]/60 hover:text-neutral-950'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </span>
                    {count !== undefined && (
                      <span
                        className={`font-mono tabular-nums text-[11px] ${
                          active ? 'text-[#FBD6C0]' : 'text-neutral-400'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Concierge Inquiries Summary Card (desktop sidebar) */}
            <div className="hidden lg:block mt-4 p-4 bg-white border border-neutral-200/85">
              <p className="text-xs font-semibold text-neutral-900">
                Private Concierge Queue
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                {inquiries.length === 0
                  ? 'No new consultation requests yet.'
                  : `${inquiries.length} consultation request${inquiries.length === 1 ? '' : 's'} received.`}
              </p>
              {inquiries.slice(0, 2).map((inq) => (
                <div
                  key={inq.id}
                  className="mt-3 pt-3 border-t border-neutral-100 text-xs"
                >
                  <p className="font-medium text-neutral-900 truncate">{inq.name}</p>
                  <p className="text-neutral-500 truncate">{inq.interest}</p>
                </div>
              ))}
            </div>
          </aside>

          {/* Main Tab Content Viewport with Seamless Transitions */}
          <div className="lg:col-span-9 min-w-0">
            {activeTab === 'analytics' && (
              <div key="tab-analytics" className="animate-view-enter">
                <AnalyticsCharts
                  analytics={analytics}
                  timeframe={timeframe}
                  onTimeframeChange={setTimeframe}
                />
              </div>
            )}

            {activeTab === 'users' && (
              <div
                key="tab-users"
                className="animate-view-enter bg-white border border-neutral-200/85"
              >
                  {/* Controls Bar */}
                  <div className="p-5 border-b border-neutral-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-base font-semibold text-neutral-950">
                        Client Directory &amp; User Data
                      </h2>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Manage private clients, tier privileges, preferred metals, and purchase history.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openCreateCustomerModal}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-black text-white text-xs font-medium hover:bg-neutral-800 transition-colors whitespace-nowrap self-start sm:self-auto"
                    >
                      <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add Client</span>
                    </button>
                  </div>

                  {/* Filter Row */}
                  <div className="px-5 py-3.5 border-b border-neutral-100 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#FAF9F8]">
                    <div className="relative flex-1 max-w-sm">
                      <Search
                        className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <label htmlFor="dashboard-client-search" className="sr-only">
                        Search clients
                      </label>
                      <input
                        id="dashboard-client-search"
                        type="search"
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                        placeholder="Search name, email, or city..."
                        className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-neutral-200 rounded-lg focus:border-black"
                      />
                    </div>

                    <div className="flex items-center gap-1 p-1 bg-neutral-200/60 rounded-lg overflow-x-auto">
                      {CUSTOMER_TIERS.map((tier) => (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => setTierFilter(tier)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                            tierFilter === tier
                              ? 'bg-white text-neutral-950 shadow-sm'
                              : 'text-neutral-600 hover:text-neutral-950'
                          }`}
                        >
                          {tier}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Responsive Table */}
                  {visibleCustomers.length === 0 ? (
                    <div className="py-16 text-center px-6">
                      <p className="text-sm font-medium text-neutral-900">
                        No client records match your search
                      </p>
                      <p className="mt-1 text-xs text-neutral-500">
                        Clear the filter or add a new client record to populate the directory.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomerSearch('');
                          setTierFilter('All');
                        }}
                        className="mt-4 px-4 py-2 text-xs font-medium rounded-lg border border-neutral-300 text-neutral-800 hover:border-black"
                      >
                        Clear Filters
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-neutral-200 text-[11px] uppercase tracking-wider text-neutral-500 bg-white">
                            <th className="py-3 px-5 font-semibold">Client</th>
                            <th className="py-3 px-4 font-semibold">Tier &amp; Status</th>
                            <th className="py-3 px-4 font-semibold">Location</th>
                            <th className="py-3 px-4 font-semibold text-right">Orders</th>
                            <th className="py-3 px-4 font-semibold text-right">Lifetime Spend</th>
                            <th className="py-3 px-5 font-semibold text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100 text-sm">
                          {visibleCustomers.map((client) => (
                            <tr
                              key={client.id}
                              className="hover:bg-[#FFF9F6] transition-colors"
                            >
                              <td className="py-3.5 px-5">
                                <p className="font-semibold text-neutral-950">{client.name}</p>
                                <p className="text-xs text-neutral-500">{client.email}</p>
                              </td>
                              <td className="py-3.5 px-4 text-xs">
                                <p className="font-medium text-neutral-900">{client.tier}</p>
                                <p
                                  className={`mt-0.5 ${
                                    client.status === 'Active'
                                      ? 'text-emerald-700'
                                      : client.status === 'VIP Invited'
                                        ? 'text-[#9A5E3B]'
                                        : 'text-neutral-500'
                                  }`}
                                >
                                  {client.status} · {client.preferredMetal}
                                </p>
                              </td>
                              <td className="py-3.5 px-4 text-xs text-neutral-600">
                                {client.city}
                              </td>
                              <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-neutral-800">
                                {client.ordersCount}
                              </td>
                              <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs font-semibold text-neutral-950">
                                {formatCurrency(client.totalSpent)}
                              </td>
                              <td className="py-3.5 px-5 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedCustomer(client)}
                                    aria-label={`View profile for ${client.name}`}
                                    className="p-1.5 rounded-md text-neutral-500 hover:text-black hover:bg-neutral-100 transition-colors"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openEditCustomerModal(client)}
                                    aria-label={`Edit ${client.name}`}
                                    className="p-1.5 rounded-md text-neutral-500 hover:text-black hover:bg-neutral-100 transition-colors"
                                  >
                                    <Edit3 className="w-4 h-4" />
                                  </button>
                                  {confirmDeleteId === client.id ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onDeleteCustomer(client.id);
                                        setConfirmDeleteId(null);
                                        if (selectedCustomer?.id === client.id) {
                                          setSelectedCustomer(null);
                                        }
                                      }}
                                      className="px-2 py-1 text-[11px] font-semibold bg-red-600 text-white rounded hover:bg-red-700"
                                    >
                                      Confirm
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(client.id)}
                                      aria-label={`Delete ${client.name}`}
                                      className="p-1.5 rounded-md text-neutral-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
              </div>
            )}

            {activeTab === 'orders' && (
              <div
                key="tab-orders"
                className="animate-view-enter bg-white border border-neutral-200/85"
              >
                  <div className="p-5 border-b border-neutral-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-neutral-950">
                        Orders &amp; Payment Gateway Ledger
                      </h2>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Real-time checkout transactions with insured dispatch status controls.
                      </p>
                    </div>
                    <span className="font-mono tabular-nums text-xs text-neutral-500">
                      {orders.length} total records
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-neutral-200 text-[11px] uppercase tracking-wider text-neutral-500">
                          <th className="py-3 px-5 font-semibold">Order ID</th>
                          <th className="py-3 px-4 font-semibold">Client &amp; Pieces</th>
                          <th className="py-3 px-4 font-semibold">Gateway</th>
                          <th className="py-3 px-4 font-semibold text-right">Amount</th>
                          <th className="py-3 px-5 font-semibold text-right">Fulfillment Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 text-sm">
                        {orders.map((order) => (
                          <tr key={order.id} className="hover:bg-[#FFF9F6] transition-colors">
                            <td className="py-3.5 px-5 whitespace-nowrap">
                              <p className="font-mono text-xs font-semibold text-neutral-950">
                                {order.id}
                              </p>
                              <p className="font-mono text-[11px] text-neutral-500 mt-0.5">
                                {order.createdAt.slice(0, 10)}
                              </p>
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="text-xs font-semibold text-neutral-950">
                                {order.customerName}
                              </p>
                              <p className="text-xs text-neutral-500 line-clamp-1">
                                {order.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 text-xs">
                              <p className="font-medium text-neutral-900">
                                {GATEWAY_LABELS[order.paymentGateway]}
                              </p>
                              <p className="font-mono text-[11px] text-neutral-500">
                                {order.paymentReference}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs font-semibold text-neutral-950 whitespace-nowrap">
                              {formatCurrency(order.total)}
                            </td>
                            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => onTrackOrder(order.id)}
                                  className="px-2.5 py-1.5 text-[11px] font-semibold rounded-md border border-neutral-300 text-neutral-800 hover:bg-black hover:text-white hover:border-black transition-colors"
                                >
                                  Track
                                </button>
                                <label htmlFor={`status-${order.id}`} className="sr-only">
                                  Update status for order {order.id}
                                </label>
                                <select
                                  id={`status-${order.id}`}
                                  value={order.status}
                                  onChange={(e) =>
                                    onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                                  }
                                  className={`text-xs font-medium py-1.5 px-2.5 border border-neutral-200 rounded-md bg-white ${statusTone(
                                    order.status,
                                  )}`}
                                >
                                  {ORDER_STATUSES.map((st) => (
                                    <option key={st} value={st} className="text-neutral-900">
                                      {st}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
              </div>
            )}

            {activeTab === 'inventory' && (
              <div
                key="tab-inventory"
                className="animate-view-enter bg-white border border-neutral-200/85"
              >
                  <div className="p-5 border-b border-neutral-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-neutral-950">
                        Vault Inventory &amp; Store Gallery Catalog
                      </h2>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Stock edits and new creations sync immediately with the live Store Gallery.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPError('');
                        setShowAddProduct(true);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-black text-white text-xs font-medium hover:bg-neutral-800 transition-colors whitespace-nowrap self-start sm:self-auto"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add Piece</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-neutral-200 text-[11px] uppercase tracking-wider text-neutral-500">
                          <th className="py-3 px-5 font-semibold">Piece</th>
                          <th className="py-3 px-4 font-semibold">Category &amp; Metal</th>
                          <th className="py-3 px-4 font-semibold text-right">Price</th>
                          <th className="py-3 px-5 font-semibold text-right">Vault Stock</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 text-sm">
                        {products.map((prod) => (
                          <tr key={prod.id} className="hover:bg-[#FFF9F6] transition-colors">
                            <td className="py-3 px-5">
                              <div className="flex items-center gap-3">
                                <img
                                  src={prod.image}
                                  alt={prod.name}
                                  referrerPolicy="no-referrer"
                                  className="w-11 h-11 object-cover bg-[#F7F7F7] border border-neutral-200 shrink-0"
                                />
                                <div>
                                  <p className="text-xs font-semibold text-neutral-950">
                                    {prod.name}
                                  </p>
                                  <p className="font-mono text-[11px] text-neutral-500">
                                    {prod.sku} · {prod.caratWeight}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-xs text-neutral-600">
                              <p className="font-medium text-neutral-900">{prod.category}</p>
                              <p>{prod.metal}</p>
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums text-xs font-semibold text-neutral-950">
                              {formatCurrency(prod.price)}
                            </td>
                            <td className="py-3 px-5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center border border-neutral-200 rounded-md bg-white">
                                <button
                                  type="button"
                                  onClick={() => onAdjustStock(prod.id, -1)}
                                  aria-label={`Decrease stock for ${prod.name}`}
                                  className="w-7 h-7 flex items-center justify-center text-neutral-600 hover:bg-neutral-100"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-9 text-center font-mono tabular-nums text-xs font-semibold">
                                  {prod.stock}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onAdjustStock(prod.id, 1)}
                                  aria-label={`Increase stock for ${prod.name}`}
                                  className="w-7 h-7 flex items-center justify-center text-neutral-600 hover:bg-neutral-100"
                                >
                                  <Plus className="w-3.5 h-3.5" />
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
          </div>
        </div>
      </div>

      {/* Client Detail Drawer */}
      {selectedCustomer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Client profile: ${selectedCustomer.name}`}
          className="backdrop-fade-enter fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-md"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="drawer-panel-enter w-full max-w-md h-full bg-white/95 backdrop-blur-2xl shadow-2xl border-l border-white/60 p-6 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-neutral-200">
              <div>
                <p className="text-xs font-medium text-[#9A5E3B]">{selectedCustomer.tier}</p>
                <h2 className="mt-1 font-serif text-2xl text-neutral-950">
                  {selectedCustomer.name}
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">{selectedCustomer.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                aria-label="Close client profile"
                className="w-9 h-9 rounded-full border border-neutral-200 flex items-center justify-center text-neutral-700 hover:bg-black hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 bg-[#FAF7F5] border border-neutral-200/70">
                <dt className="text-neutral-500">Lifetime Spend</dt>
                <dd className="mt-1 font-mono tabular-nums text-lg font-semibold text-neutral-950">
                  {formatCurrency(selectedCustomer.totalSpent)}
                </dd>
              </div>
              <div className="p-3.5 bg-[#FAF7F5] border border-neutral-200/70">
                <dt className="text-neutral-500">Orders Placed</dt>
                <dd className="mt-1 font-mono tabular-nums text-lg font-semibold text-neutral-950">
                  {selectedCustomer.ordersCount}
                </dd>
              </div>
            </dl>

            <div className="mt-5 space-y-2.5 text-xs text-neutral-700">
              <p>
                <span className="text-neutral-500">Location:</span> {selectedCustomer.city}
              </p>
              <p>
                <span className="text-neutral-500">Phone:</span> {selectedCustomer.phone}
              </p>
              <p>
                <span className="text-neutral-500">Preferred Metal:</span>{' '}
                {selectedCustomer.preferredMetal}
              </p>
              <p>
                <span className="text-neutral-500">Client Since:</span>{' '}
                <span className="font-mono">{selectedCustomer.joinedAt}</span>
              </p>
              <div className="pt-3 border-t border-neutral-200">
                <p className="text-neutral-500 mb-1">Concierge Notes</p>
                <p className="leading-relaxed text-neutral-800">{selectedCustomer.notes}</p>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-neutral-200">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3">
                Associated Orders
              </h3>
              <div className="space-y-2.5">
                {orders
                  .filter(
                    (o) =>
                      o.customerId === selectedCustomer.id ||
                      o.customerEmail.toLowerCase() === selectedCustomer.email.toLowerCase(),
                  )
                  .map((order) => (
                    <div
                      key={order.id}
                      className="p-3 border border-neutral-200 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-mono font-semibold text-neutral-950">{order.id}</p>
                        <p className="text-neutral-500">{order.status}</p>
                      </div>
                      <span className="font-mono tabular-nums font-semibold text-neutral-950">
                        {formatCurrency(order.total)}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Client Modal */}
      {showAddCustomer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="client-form-title"
          className="backdrop-fade-enter fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-md"
          onClick={() => setShowAddCustomer(false)}
        >
          <div
            className="modal-panel-enter w-full max-w-md bg-white/95 backdrop-blur-2xl border border-white/60 shadow-2xl p-6 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 id="client-form-title" className="font-serif text-xl text-neutral-950">
                {editingCustomer ? 'Edit Client Record' : 'Add New Client'}
              </h2>
              <button
                type="button"
                onClick={() => setShowAddCustomer(false)}
                aria-label="Close client form"
                className="w-8 h-8 rounded-full border border-neutral-200 flex items-center justify-center text-neutral-600 hover:bg-black hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCustomerSubmit} noValidate className="space-y-3.5">
              <div>
                <label htmlFor="cf-name" className="block text-xs font-medium text-neutral-700 mb-1">
                  Full Name
                </label>
                <input
                  id="cf-name"
                  type="text"
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  placeholder="Victoria Sterling"
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg focus:border-black"
                />
              </div>

              <div>
                <label htmlFor="cf-email" className="block text-xs font-medium text-neutral-700 mb-1">
                  Email Address
                </label>
                <input
                  id="cf-email"
                  type="email"
                  value={cEmail}
                  onChange={(e) => setCEmail(e.target.value)}
                  placeholder="victoria@sterling.co"
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg focus:border-black"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cf-city" className="block text-xs font-medium text-neutral-700 mb-1">
                    City
                  </label>
                  <input
                    id="cf-city"
                    type="text"
                    value={cCity}
                    onChange={(e) => setCCity(e.target.value)}
                    placeholder="Mumbai, MH"
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg focus:border-black"
                  />
                </div>
                <div>
                  <label htmlFor="cf-phone" className="block text-xs font-medium text-neutral-700 mb-1">
                    Phone
                  </label>
                  <input
                    id="cf-phone"
                    type="text"
                    value={cPhone}
                    onChange={(e) => setCPhone(e.target.value)}
                    placeholder="+91 98201 55112"
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg focus:border-black"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cf-tier" className="block text-xs font-medium text-neutral-700 mb-1">
                    Client Tier
                  </label>
                  <select
                    id="cf-tier"
                    value={cTier}
                    onChange={(e) => setCTier(e.target.value as CustomerTier)}
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white focus:border-black"
                  >
                    <option value="Private Client">Private Client</option>
                    <option value="Collector">Collector</option>
                    <option value="Member">Member</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="cf-metal" className="block text-xs font-medium text-neutral-700 mb-1">
                    Preferred Metal
                  </label>
                  <select
                    id="cf-metal"
                    value={cMetal}
                    onChange={(e) => setCMetal(e.target.value as MetalFinish)}
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white focus:border-black"
                  >
                    <option value="Platinum">Platinum</option>
                    <option value="18K Yellow Gold">18K Yellow Gold</option>
                    <option value="18K Rose Gold">18K Rose Gold</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="cf-notes" className="block text-xs font-medium text-neutral-700 mb-1">
                  Salon Notes
                </label>
                <textarea
                  id="cf-notes"
                  rows={2}
                  value={cNotes}
                  onChange={(e) => setCNotes(e.target.value)}
                  placeholder="Preferences, ring sizes, or bespoke requests..."
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg focus:border-black resize-none"
                />
              </div>

              {cFormError && (
                <p role="alert" className="text-xs text-red-600">{cFormError}</p>
              )}

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddCustomer(false)}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-neutral-300 text-neutral-700 hover:border-black"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-medium rounded-lg bg-black text-white hover:bg-neutral-800"
                >
                  {editingCustomer ? 'Save Changes' : 'Save Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Jewelry Piece Modal */}
      {showAddProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-form-title"
          className="backdrop-fade-enter fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-md"
          onClick={() => setShowAddProduct(false)}
        >
          <div
            className="modal-panel-enter w-full max-w-md bg-white/95 backdrop-blur-2xl border border-white/60 shadow-2xl p-6 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 id="product-form-title" className="font-serif text-xl text-neutral-950">
                Add Creation to Gallery
              </h2>
              <button
                type="button"
                onClick={() => setShowAddProduct(false)}
                aria-label="Close add piece form"
                className="w-8 h-8 rounded-full border border-neutral-200 flex items-center justify-center text-neutral-600 hover:bg-black hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleProductSubmit} noValidate className="space-y-3.5">
              <div>
                <label htmlFor="pf-name" className="block text-xs font-medium text-neutral-700 mb-1">
                  Piece Name
                </label>
                <input
                  id="pf-name"
                  type="text"
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="Solstice Emerald-Cut Diamond Ring"
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg focus:border-black"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pf-sku" className="block text-xs font-medium text-neutral-700 mb-1">
                    SKU
                  </label>
                  <input
                    id="pf-sku"
                    type="text"
                    value={pSku}
                    onChange={(e) => setPSku(e.target.value)}
                    placeholder="SJ-RNG-129"
                    className="w-full px-3 py-2 text-sm font-mono border border-neutral-300 rounded-lg focus:border-black"
                  />
                </div>
                <div>
                  <label htmlFor="pf-price" className="block text-xs font-medium text-neutral-700 mb-1">
                    Price (INR ₹)
                  </label>
                  <input
                    id="pf-price"
                    type="number"
                    min="1000"
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    placeholder="425000"
                    className="w-full px-3 py-2 text-sm font-mono border border-neutral-300 rounded-lg focus:border-black"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pf-cat" className="block text-xs font-medium text-neutral-700 mb-1">
                    Category
                  </label>
                  <select
                    id="pf-cat"
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value as ProductCategory)}
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white focus:border-black"
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="pf-metal" className="block text-xs font-medium text-neutral-700 mb-1">
                    Metal Finish
                  </label>
                  <select
                    id="pf-metal"
                    value={pMetal}
                    onChange={(e) => setPMetal(e.target.value as MetalFinish)}
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white focus:border-black"
                  >
                    <option value="Platinum">Platinum</option>
                    <option value="18K Yellow Gold">18K Yellow Gold</option>
                    <option value="18K Rose Gold">18K Rose Gold</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pf-carat" className="block text-xs font-medium text-neutral-700 mb-1">
                    Carat Weight
                  </label>
                  <input
                    id="pf-carat"
                    type="text"
                    value={pCarat}
                    onChange={(e) => setPCarat(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg focus:border-black"
                  />
                </div>
                <div>
                  <label htmlFor="pf-stock" className="block text-xs font-medium text-neutral-700 mb-1">
                    Initial Vault Stock
                  </label>
                  <input
                    id="pf-stock"
                    type="number"
                    min="0"
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-neutral-300 rounded-lg focus:border-black"
                  />
                </div>
              </div>

              {pError && (
                <p role="alert" className="text-xs text-red-600">{pError}</p>
              )}

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddProduct(false)}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-neutral-300 text-neutral-700 hover:border-black"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-medium rounded-lg bg-black text-white hover:bg-neutral-800"
                >
                  Publish to Gallery
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
