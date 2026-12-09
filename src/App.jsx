import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowDownLeft, ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, Bell, Boxes, Building2,
  Check, CheckCheck, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, Command, Eye, EyeOff, FileText,
  Filter, Gauge, Inbox, LayoutDashboard, LogOut, Menu, MoreHorizontal, Package, Plus, Search,
  Send, Settings2, ShieldCheck, Sparkles, Tags, Trash2, Users, X, XCircle,
} from './icons.jsx';
import { ApiError, endpoints } from './api.js';

const NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, group: 'Workspace' },
  { id: 'process', label: 'Process an order', icon: Sparkles, group: 'Workspace' },
  { id: 'orders', label: 'Orders', icon: Inbox, group: 'Workspace' },
  { id: 'approvals', label: 'Approvals', icon: ShieldCheck, group: 'Workspace' },
  { id: 'products', label: 'Catalogue', icon: Package, group: 'Business' },
  { id: 'customers', label: 'Customers', icon: Users, group: 'Business' },
];
const BUSINESS_CATEGORIES = [
  'Grocery & Staples', 'Fruits & Vegetables', 'Dairy & Bakery', 'Beverages',
  'Personal Care', 'Household & Cleaning', 'Electronics & Accessories',
  'Stationery & Office Supplies', 'Clothing & Fashion', 'Hardware & Construction',
  'Pharmacy & General Wellness', 'Restaurant & Food Supplies', 'Other',
];
const PRODUCT_UNITS = ['kg', 'g', 'litre', 'ml', 'piece', 'unit', 'packet', 'box', 'bottle', 'tin', 'dozen', 'bundle'];
const initialSession = () => { try { return JSON.parse(localStorage.getItem('vf_session') || 'null'); } catch { return null; } };
const money = (value) => value == null || value === '' ? '—' : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(value));
const dateTime = (value) => value ? new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(value)) : '—';
const statusLabel = (value = '') => value.toLowerCase().replaceAll('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const errorText = (error) => error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';

function Logo({ small = false, onClick }) {
  const inner = <>
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#131313"/>
      <path d="M16 17 32 47" stroke="#fcfcfd" strokeWidth="10" strokeLinecap="round" fill="none"/>
      <path d="M48 17 32 47" stroke="#ffc61a" strokeWidth="10" strokeLinecap="round" fill="none"/>
    </svg>
    <span>VyapaarFlow</span>
  </>;
  const cls = `brand brand-link ${small ? 'brand-small' : ''}`;
  return onClick
    ? <button type="button" className={cls} aria-label="VyapaarFlow home" onClick={onClick}>{inner}</button>
    : <a href="/" className={cls} aria-label="VyapaarFlow home">{inner}</a>;
}

function Button({ children, variant = 'subtle', icon: Icon, className = '', ...props }) {
  return <button className={`button button-${variant} ${className}`} {...props}>{Icon && <Icon size={16} strokeWidth={1.8} />}{children}</button>;
}

function Status({ value }) {
  const key = (value || 'received').toLowerCase();
  const icon = key === 'approved' ? <Check size={12} /> : key === 'rejected' ? <X size={12} /> : <span className="status-dot" />;
  return <span className={`status status-${key}`}>{icon}{statusLabel(value)}</span>;
}

function EmptyState({ icon: Icon = Inbox, title, detail, action }) {
  return <div className="empty-state"><span className="empty-icon"><Icon size={19} /></span><h3>{title}</h3><p>{detail}</p>{action}</div>;
}

function Login({ onLogin }) {
  const [username, setUsername] = useState(''); const [password, setPassword] = useState('');
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [mode, setMode] = useState('login');
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [showPassword, setShowPassword] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      if (mode === 'register') {
        await endpoints.register({ name: name.trim(), username: username.trim(), email: email.trim(), password });
      }
      const data = await endpoints.login(username.trim(), password);
      onLogin({ ...data, username: username.trim() });
    } catch (err) { setError(errorText(err)); } finally { setBusy(false); }
  }
  return <main className="auth-shell">
    <section className="auth-story">
      <Logo />
      <div><h1>Every order. Understood.</h1><p className="story-copy">Paste a customer’s message. See the order inside it. Approve it yourself.</p></div>
      <OrderArt />
    </section>
    <section className="auth-center"><form onSubmit={submit} className="auth-form">
      <h2>{mode === 'register' ? 'Create your account' : 'Sign in'}</h2><p className="auth-copy">{mode === 'register' ? 'Start your workspace with a few details.' : 'Use the account set up for your business.'}</p>
      {mode === 'register' && <>
        <label>Your name<input autoComplete="name" required maxLength={150} value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label>Email<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      </>}
      <label>Username<input autoComplete="username" required maxLength={150} value={username} onChange={(e) => setUsername(e.target.value)} /></label>
      <label>Password<span className="auth-input-wrap"><input type={showPassword ? 'text' : 'password'} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} required value={password} onChange={(e) => setPassword(e.target.value)} /><button type="button" className="password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword((v) => !v)}>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button></span>{mode === 'register' && <small className="field-hint">Use a password that meets your workspace security rules.</small>}</label>
      {error && <div className="inline-error" role="alert"><XCircle size={16} />{error}</div>}
      <Button variant="primary" className="auth-submit" disabled={busy}>{busy ? <><span className="spinner" /> {mode === 'register' ? 'Creating account…' : 'Signing in…'}</> : mode === 'register' ? 'Create account' : 'Sign in'}</Button>
      <p className="auth-support">{mode === 'register' ? 'Your business is created separately after sign in.' : 'New to VyapaarFlow?'} <button type="button" className="auth-mode-toggle" onClick={() => { setMode(mode === 'register' ? 'login' : 'register'); setError(''); }}>{mode === 'register' ? 'Back to sign in' : 'Create an account'}</button></p>
    </form></section>
  </main>;
}

function OrderArt() {
  return <svg className="order-art" viewBox="0 0 460 250" role="img" aria-label="A customer message becoming a structured order">
    <rect x="1" y="1" width="458" height="248" rx="12" fill="#fff" stroke="#d6d5d2"/>
    <circle cx="20" cy="20" r="4" fill="#d6d5d2"/><circle cx="34" cy="20" r="4" fill="#d6d5d2"/><circle cx="48" cy="20" r="4" fill="#d6d5d2"/>
    <rect x="1" y="38" width="458" height="1" fill="#d6d5d2"/>
    <rect x="22" y="58" width="190" height="70" rx="10" fill="#ecebe8"/>
    <text x="36" y="84" fontSize="14" fill="#000">Bhai, 20 kg basmati rice</text><text x="36" y="106" fontSize="14" fill="#000">and 5 oil tins bhej dena.</text>
    <path d="M222 93h26m-8-7 8 7-8 7" stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    <rect x="262" y="52" width="178" height="82" rx="10" fill="#fff" stroke="#d6d5d2"/>
    <rect x="276" y="64" width="22" height="22" rx="5" fill="#ffc61a"/><path d="M281 76c3-6 8-6 12 0" stroke="#5b4300" strokeWidth="2" fill="none"/>
    <text x="306" y="80" fontSize="13" fill="#000">Basmati rice</text><text x="394" y="80" fontSize="13" fill="#000">20 kg</text>
    <rect x="276" y="98" width="22" height="22" rx="5" fill="#ffc61a"/><rect x="282" y="103" width="10" height="13" rx="2" fill="#5b4300"/>
    <text x="306" y="114" fontSize="13" fill="#000">Cooking oil</text><text x="394" y="114" fontSize="13" fill="#000">5 tins</text>
    <rect x="22" y="152" width="418" height="76" rx="10" fill="#f5f4f0"/>
    <text x="38" y="180" fontSize="15" fontWeight="600" fill="#000">Order ready to review</text>
    <text x="38" y="202" fontSize="13" fill="#373737">2 items found · you approve or reject</text>
    <rect x="334" y="170" width="92" height="38" rx="8" fill="#131313"/><text x="352" y="194" fontSize="13" fill="#fcfcfd">Approve</text>
  </svg>;
}

function ProductArt({ name = '' }) {
  const kind = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 3;
  return <span className="product-art" aria-hidden="true"><svg viewBox="0 0 40 40">{kind === 0 ? <><path d="M10 14c0-4 20-4 20 0l3 18c0 3-26 3-26 0Z" fill="#5b4300"/><path d="M12 15c0-3 16-3 16 0l2 15c0 2-20 2-20 0Z" fill="#ffc61a"/></> : kind === 1 ? <><rect x="11" y="9" width="18" height="24" rx="3" fill="#5b4300"/><rect x="13" y="12" width="14" height="18" rx="2" fill="#ffc61a"/><rect x="16" y="5" width="8" height="5" rx="1" fill="#5b4300"/></> : <><rect x="8" y="14" width="24" height="18" rx="2" fill="#5b4300"/><rect x="10" y="16" width="20" height="14" rx="1" fill="#ffc61a"/><path d="M8 14l4-5h16l4 5" fill="#5b4300"/></>}</svg></span>;
}

function App() {
  const [session, setSession] = useState(initialSession);
  const [data, setData] = useState({ businesses: [], products: [], customers: [], orders: [] });
  const [loading, setLoading] = useState(Boolean(initialSession()?.access));
  const [loadError, setLoadError] = useState('');
  const [active, setActive] = useState('overview');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [businessId, setBusinessId] = useState('');
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const token = session?.access;

  const refresh = useCallback(async () => {
    const [businesses, products, customers, orders] = await Promise.all([
      endpoints.businesses(token), endpoints.products(token), endpoints.customers(token), endpoints.orders(token),
    ]);
    setData({ businesses: businesses || [], products: products || [], customers: customers || [], orders: orders || [] });
    setBusinessId((current) => (businesses || []).some((business) => String(business.id) === String(current)) ? current : String(businesses?.[0]?.id || ''));
  }, [token]);

  useEffect(() => {
    if (!token) return;
    setLoading(true); setLoadError('');
    refresh().catch((error) => { setLoadError(errorText(error)); if (error?.status === 401) signOut(); }).finally(() => setLoading(false));
  }, [token, refresh]);

  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 3600); return () => clearTimeout(id); }, [toast]);
  const notify = (message, type = 'success') => setToast({ message, type });
  function signIn(tokens) { const next = { access: tokens.access, refresh: tokens.refresh, username: tokens.username }; localStorage.setItem('vf_session', JSON.stringify(next)); setSession(next); }
  function signOut() { localStorage.removeItem('vf_session'); setSession(null); setData({ businesses: [], products: [], customers: [], orders: [] }); }
  function navigate(id) { setActive(id); setSelectedOrder(null); setMobileNav(false); }

  const currentBusiness = data.businesses.find((item) => String(item.id) === String(businessId));
  const businessName = (id) => data.businesses.find((item) => String(item.id) === String(id))?.name || 'Business';
  const customerName = (id) => data.customers.find((item) => String(item.id) === String(id))?.name || 'Unlinked customer';
  const productName = (id) => data.products.find((item) => String(item.id) === String(id))?.name;
  const pending = data.orders.filter((order) => ['PENDING_APPROVAL', 'NEEDS_CLARIFICATION'].includes(order.status));

  async function perform(label, action, then = () => {}) {
    setBusyId(label);
    try { const result = await action(); await refresh(); then(result); return result; }
    catch (error) { notify(errorText(error), 'error'); return null; }
    finally { setBusyId(null); }
  }

  if (!session?.access) return <Login onLogin={signIn} />;

  const userLabel = session.username || 'Account';
  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <div className="sidebar-top"><Logo onClick={signOut} /><button className="icon-button sidebar-close" aria-label="Close navigation" onClick={() => setMobileNav(false)}><X size={18} /></button></div>
      <label className="workspace-switcher" aria-label="Select business workspace"><div className="workspace-avatar">{currentBusiness?.name?.slice(0, 1)?.toUpperCase() || <Building2 size={16} />}</div><div className="workspace-meta"><strong>{currentBusiness?.name || 'Your workspace'}</strong><small>{data.businesses.length ? 'Business workspace' : 'Set up your workspace'}</small></div>{data.businesses.length > 1 ? <><select value={businessId} onChange={(e) => setBusinessId(e.target.value)} aria-label="Switch business workspace">{data.businesses.map((business) => <option key={business.id} value={business.id}>{business.name}</option>)}</select><ChevronDown size={15} className="switch-chevron" /></> : <ChevronDown size={15} className="switch-chevron" />}</label>
      <nav className="side-nav" aria-label="Main navigation">
        {['Workspace', 'Business'].map((group) => <div className="nav-group" key={group}><div className="nav-caption">{group}</div>{NAV.filter((item) => item.group === group).map((item) => { const Icon = item.icon; return <button key={item.id} className={`nav-link ${active === item.id && (item.id === 'orders' || !selectedOrder) ? 'active' : ''}`} onClick={() => navigate(item.id)}><Icon size={17} strokeWidth={1.75} /><span>{item.label}</span>{item.id === 'approvals' && pending.length > 0 && <em>{pending.length}</em>}</button>; })}</div>)}
      </nav>
      <div className="sidebar-bottom"><button className="account-row" onClick={signOut}><div className="account-avatar">{userLabel.slice(0, 1).toUpperCase()}</div><div className="account-meta"><strong>{userLabel}</strong><span>Sign out</span></div><LogOut size={15} /></button></div>
    </aside>
    {mobileNav && <button aria-label="Close navigation overlay" className="sidebar-scrim" onClick={() => setMobileNav(false)} />}
    <div className="main-column">
      <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileNav(true)}><Menu size={19} /></button><div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{selectedOrder ? `Order #${selectedOrder}` : NAV.find((item) => item.id === active)?.label}</strong></div></div><div className="topbar-right"><div className="top-avatar">{userLabel.slice(0, 1).toUpperCase()}</div></div></header>
      <main className="content-area">
        {loading ? <LoadingScreen /> : loadError ? <ConnectionError message={loadError} retry={() => { setLoading(true); refresh().catch((e) => setLoadError(errorText(e))).finally(() => setLoading(false)); }} onSignOut={signOut} /> : !data.businesses.length ? <BusinessSetup onCreate={async (details) => { const created = await perform('business', () => endpoints.createBusiness(token, { ...details, name: details.name.trim() }), () => notify('Workspace created')); if (created) { setBusinessId(String(created.id)); } return created; }} busy={busyId === 'business'} /> : <>
          {active === 'overview' && <Overview data={data} businessId={businessId} businessName={businessName} onNavigate={navigate} onSelectOrder={(id) => setSelectedOrder(id)} />}
          {active === 'process' && <ProcessPage businesses={data.businesses} businessId={businessId} setBusinessId={setBusinessId} token={token} onProcessed={(id) => { refresh().then(() => notify(`Order #${id} created and ready for review`)).catch((error) => notify(errorText(error), 'error')); }} onOpenOrder={(id) => { navigate('orders'); setSelectedOrder(id); }} />}
          {active === 'orders' && (selectedOrder ? <OrderDetail order={data.orders.find((item) => item.id === selectedOrder)} data={data} businessName={businessName} customerName={customerName} productName={productName} onBack={() => setSelectedOrder(null)} onAction={async (order, status) => { const result = await perform(`order-${order.id}`, () => endpoints.updateOrder(token, order.id, { status }), () => notify(`Order #${order.id} ${status.toLowerCase()}`)); if (result) setSelectedOrder(order.id); }} busyId={busyId} /> : <OrdersPage orders={data.orders} businesses={data.businesses} customers={data.customers} querySetter={setSelectedOrder} onProcess={() => navigate('process')} />)}
          {active === 'approvals' && <ApprovalsPage orders={pending} businesses={data.businesses} customers={data.customers} onSelect={(id) => { setActive('orders'); setSelectedOrder(id); }} onProcess={() => navigate('process')} />}
          {active === 'products' && <ProductsPage products={data.products} businesses={data.businesses} businessId={businessId} token={token} perform={perform} busyId={busyId} setModal={setModal} notify={notify} />}
          {active === 'customers' && <CustomersPage customers={data.customers} businesses={data.businesses} businessId={businessId} token={token} perform={perform} busyId={busyId} modal={modal} setModal={setModal} notify={notify} />}
        </>}
      </main>
    </div>
    {toast && <div role="status" className={`toast toast-${toast.type}`}><span>{toast.type === 'success' ? <CheckCheck size={16} /> : toast.type === 'info' ? <Bell size={16} /> : <XCircle size={16} />}</span>{toast.message}<button aria-label="Dismiss notification" onClick={() => setToast(null)}><X size={14} /></button></div>}
    {modal && <EntityModal config={modal} onClose={() => setModal(null)} onSubmit={async (values) => { const saved = await modal.onSubmit(values); if (saved !== false) setModal(null); }} />}
  </div>;
}

function LoadingScreen() { return <div className="loading-screen"><span className="spinner spinner-large" /><p>Preparing your workspace…</p></div>; }
function ConnectionError({ message, retry, onSignOut }) { return <div className="error-page"><EmptyState icon={Activity} title="Workspace didn't load" detail={message} action={<div className="error-actions"><Button variant="primary" onClick={retry}>Try again</Button><Button onClick={onSignOut}>Sign out</Button></div>} /></div>; }
function BusinessSetup({ onCreate, busy }) {
  const [values, setValues] = useState({ name: '', category: '', contact_name: '', phone: '', email: '', address: '' });
  const [error, setError] = useState('');
  const update = (key) => (event) => setValues((current) => ({ ...current, [key]: event.target.value }));
  async function submit(event) {
    event.preventDefault(); setError('');
    const ok = await onCreate(values);
    if (!ok) setError('Workspace could not be created. Check the API connection and try again.');
  }
  return <div className="setup-wrap"><div className="setup-card setup-card-wide"><div className="setup-icon"><Building2 size={20} /></div><h1>Set up your business</h1><p>Add your business details to open your VyapaarFlow workspace.</p><form onSubmit={submit} className="setup-form">
    <label>Business name<input required maxLength={200} value={values.name} onChange={update('name')} placeholder="e.g. Kaveri Traders" /></label>
    <label>Business category<input list="business-category-options" required value={values.category} onChange={update('category')} placeholder="Choose or enter a category" /><datalist id="business-category-options">{BUSINESS_CATEGORIES.map((category) => <option key={category} value={category}/>)}</datalist></label>
    <label>Owner / contact name<input required maxLength={200} autoComplete="name" value={values.contact_name} onChange={update('contact_name')} /></label>
    <label>Phone number<input required type="tel" autoComplete="tel" value={values.phone} onChange={update('phone')} /></label>
    <label>Email<input required type="email" autoComplete="email" value={values.email} onChange={update('email')} /></label>
    <label className="setup-span">Business address<textarea required rows={3} autoComplete="street-address" value={values.address} onChange={update('address')} /></label>
    {error && <div className="inline-error setup-span"><XCircle size={15} />{error}</div>}
    <Button variant="primary" className="setup-span" disabled={busy}>{busy ? <><span className="spinner" /> Creating workspace…</> : <>Create workspace <ArrowRight size={16} /></>}</Button>
  </form></div></div>;
}

function PageHeading({ eyebrow, title, description, actions, back }) { return <div className="page-heading">{back && <button className="back-link" onClick={back}><ArrowLeft size={15} /> Back to orders</button>}<div className="heading-main"><div><h1>{title}</h1><p>{description}</p></div>{actions && <div className="heading-actions">{actions}</div>}</div></div>; }

function Overview({ data, businessId, businessName, onNavigate, onSelectOrder }) {
  const orders = data.orders.filter((order) => String(order.business) === String(businessId));
  const products = data.products.filter((product) => String(product.business) === String(businessId));
  const waiting = orders.filter((o) => ['PENDING_APPROVAL', 'NEEDS_CLARIFICATION'].includes(o.status)).length;
  const approved = orders.filter((o) => o.status === 'APPROVED').length;
  const today = orders.filter((o) => o.created_at && new Date(o.created_at).toDateString() === new Date().toDateString()).length;
  const recent = [...orders].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)).slice(0, 5);
  const days = Array.from({ length: 7 }, (_, index) => { const date = new Date(); date.setDate(date.getDate() - 6 + index); return { date, count: orders.filter((o) => o.created_at && new Date(o.created_at).toDateString() === date.toDateString()).length }; });
  const maximum = Math.max(1, ...days.map((d) => d.count));
  return <>
    <section className="hero-banner"><div className="hero-copy"><h1>{waiting ? `${waiting} order${waiting === 1 ? '' : 's'} waiting for you.` : 'You’re all caught up.'}</h1><p>{businessName(businessId)} · {today} order{today === 1 ? '' : 's'} received today.</p><div className="hero-actions"><Button variant="primary" onClick={() => onNavigate('process')}>Process an order</Button>{waiting > 0 && <Button onClick={() => onNavigate('approvals')}>Review orders</Button>}</div></div><OrderArt /></section>
    <div className="metric-grid"><Metric label="Orders today" value={today} icon={ArrowDownLeft} meta="Received today"/><Metric label="Awaiting review" value={waiting} icon={Clock3} meta="Needs your attention" tone="mint"/><Metric label="Approved orders" value={approved} icon={BadgeCheck} meta="All time"/><Metric label="Active products" value={products.length} icon={Boxes} meta="In your catalogue"/></div>
    <div className="dashboard-grid"><section className="panel chart-panel"><div className="panel-heading"><div><h2>Order activity</h2><p>Orders received in the last 7 days</p></div><span className="soft-tag"><span className="legend-dot"/> Orders</span></div>{orders.length ? <div className="chart-area"><div className="chart-guides"><span>{maximum}</span><span>{Math.ceil(maximum / 2)}</span><span>0</span></div><div className="bars">{days.map((day) => <div className="bar-col" key={day.date.toISOString()}><div className="bar-track"><div className={`bar ${day.count ? 'has-value' : ''}`} style={{ height: `${Math.max(4, day.count / maximum * 100)}%` }} title={`${day.count} orders`} /></div><span>{new Intl.DateTimeFormat('en', { weekday: 'short' }).format(day.date)}</span></div>)}</div></div> : <EmptyState icon={Activity} title="Your activity will appear here" detail="Process your first customer message to start building your order activity." action={<Button onClick={() => onNavigate('process')}>Process an order</Button>} />}</section>
      <section className="panel attention-panel"><div className="panel-heading"><div><h2>Needs your attention</h2><p>Orders waiting for a decision</p></div><button className="text-link" onClick={() => onNavigate('approvals')}>View queue <ArrowRight size={14}/></button></div>{orders.filter((o) => ['PENDING_APPROVAL', 'NEEDS_CLARIFICATION'].includes(o.status)).slice(0, 3).length ? orders.filter((o) => ['PENDING_APPROVAL', 'NEEDS_CLARIFICATION'].includes(o.status)).slice(0, 3).map((order) => <button className="attention-row" key={order.id} onClick={() => { onNavigate('orders'); onSelectOrder(order.id); }}><span className="order-mini-icon"><FileText size={15}/></span><span className="attention-copy"><strong>Order #{order.id}</strong><small>{dateTime(order.created_at)}</small></span><Status value={order.status}/><ChevronRight size={15}/></button>) : <EmptyState icon={CheckCheck} title="You’re all caught up" detail="Orders that need review will show up here."/>}</section>
      <section className="panel recent-panel"><div className="panel-heading"><div><h2>Recent orders</h2><p>Your latest customer requests</p></div><button className="text-link" onClick={() => onNavigate('orders')}>All orders <ArrowRight size={14}/></button></div><OrderTable orders={recent} customers={data.customers} onSelect={(id) => { onNavigate('orders'); onSelectOrder(id); }} compact /></section>
      <section className="panel quick-panel"><div className="panel-heading"><div><h2>Quick actions</h2><p>Keep the day moving</p></div><Command size={16} className="quiet-icon"/></div><button className="quick-action" onClick={() => onNavigate('process')}><span className="quick-icon mint"><Sparkles size={17}/></span><span><strong>Process a message</strong><small>Turn customer text into an order</small></span><ArrowUpRight size={15}/></button><button className="quick-action" onClick={() => onNavigate('products')}><span className="quick-icon"><Package size={17}/></span><span><strong>Update catalogue</strong><small>Manage your products and stock count</small></span><ArrowUpRight size={15}/></button></section></div>
  </>;
}

function Metric({ label, value, icon: Icon, meta, tone }) { return <div className="metric-card"><div className={`metric-icon ${tone || ''}`}><Icon size={17}/></div><span className="metric-label">{label}</span><div className="metric-value">{value}</div><div className="metric-meta">{meta}</div></div>; }

function OrderTable({ orders, customers, onSelect, compact = false }) {
  if (!orders.length) return <EmptyState icon={Inbox} title="No orders yet" detail="When orders are processed, you’ll find them here." />;
  const names = Object.fromEntries(customers.map((c) => [c.id, c.name]));
  return <div className="table-scroll"><table className={`data-table ${compact ? 'compact-table' : ''}`}><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Status</th><th>Received</th><th /></tr></thead><tbody>{orders.map((order) => { const count = order.items?.length || order.extracted_data?.items?.length || 0; return <tr key={order.id} onClick={() => onSelect(order.id)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onSelect(order.id)}><td><strong className="mono">#{order.id}</strong></td><td>{names[order.customer] || '—'}</td><td>{count ? `${count} item${count === 1 ? '' : 's'}` : '—'}</td><td><Status value={order.status}/></td><td className="muted-cell">{dateTime(order.created_at)}</td><td><ChevronRight size={15} className="row-arrow"/></td></tr>; })}</tbody></table></div>;
}

function OrdersPage({ orders, businesses, customers, querySetter, onProcess }) {
  const [query, setQuery] = useState(''); const [status, setStatus] = useState('all');
  useEffect(() => { const onShortcut = (event) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); document.querySelector('[aria-label="Search orders"]')?.focus(); } }; window.addEventListener('keydown', onShortcut); return () => window.removeEventListener('keydown', onShortcut); }, []);
  const businessIds = Object.fromEntries(businesses.map((b) => [b.id, b.name])); const customerIds = Object.fromEntries(customers.map((c) => [c.id, c.name]));
  const filtered = [...orders].filter((order) => (status === 'all' || order.status === status) && (`${order.id} ${order.original_message || ''} ${customerIds[order.customer] || ''}`).toLowerCase().includes(query.toLowerCase())).sort((a,b) => new Date(b.created_at||0)-new Date(a.created_at||0));
  return <><PageHeading eyebrow="ORDER MANAGEMENT" title="Orders" description="Every customer request, collected in one place." actions={<Button icon={Sparkles} variant="primary" onClick={onProcess}>Process an order</Button>} /><section className="panel list-panel"><div className="list-toolbar"><label className="search-field"><Search size={16}/><input aria-label="Search orders" placeholder="Search orders…" value={query} onChange={(e)=>setQuery(e.target.value)}/></label><label className="select-filter"><Filter size={14}/><select aria-label="Filter orders by status" value={status} onChange={(e)=>setStatus(e.target.value)}><option value="all">All statuses</option>{['PENDING_APPROVAL','NEEDS_CLARIFICATION','APPROVED','REJECTED','RECEIVED','PROCESSING'].map((s)=><option key={s} value={s}>{statusLabel(s)}</option>)}</select><ChevronDown size={14}/></label><span className="result-count">{filtered.length} order{filtered.length===1?'':'s'}</span></div>{filtered.length ? <OrdersExtendedTable orders={filtered} customers={customerIds} businesses={businessIds} onSelect={querySetter}/> : <EmptyState icon={Inbox} title={query||status!=='all'?'No matching orders':'No orders yet'} detail={query||status!=='all'?'Try changing your search or status filter.':'Process a customer message and the resulting order will appear here.'} action={!query&&status==='all'&&<Button variant="primary" onClick={onProcess}>Process an order</Button>}/>}</section></>;
}
function OrdersExtendedTable({ orders, customers, businesses, onSelect }) { return <div className="table-scroll"><table className="data-table"><thead><tr><th>Order</th><th>Business</th><th>Customer</th><th>Items</th><th>Status</th><th>Received</th><th/></tr></thead><tbody>{orders.map((o)=><tr key={o.id} tabIndex={0} onClick={()=>onSelect(o.id)} onKeyDown={(e)=>e.key==='Enter'&&onSelect(o.id)}><td><strong className="mono">#{o.id}</strong></td><td>{businesses[o.business]||'—'}</td><td>{customers[o.customer]||'—'}</td><td>{o.items?.length||o.extracted_data?.items?.length||'—'}</td><td><Status value={o.status}/></td><td className="muted-cell">{dateTime(o.created_at)}</td><td><ChevronRight size={15} className="row-arrow"/></td></tr>)}</tbody></table></div>; }

function ApprovalsPage({ orders, businesses, customers, onSelect, onProcess }) { return <><PageHeading eyebrow="REVIEW & APPROVAL" title="Approval queue" description="Review structured orders before they move forward." actions={<Button icon={Sparkles} variant="primary" onClick={onProcess}>Process a message</Button>} /><section className="panel list-panel"><div className="queue-summary"><div className="queue-count"><span className="queue-count-icon"><Clock3 size={17}/></span><div><strong>{orders.length}</strong><span>orders need review</span></div></div><div className="queue-note"><ShieldCheck size={15}/> You stay in control of every approval</div></div>{orders.length ? <OrdersExtendedTable orders={[...orders].sort((a,b)=>new Date(a.created_at||0)-new Date(b.created_at||0))} customers={Object.fromEntries(customers.map(c=>[c.id,c.name]))} businesses={Object.fromEntries(businesses.map(b=>[b.id,b.name]))} onSelect={onSelect}/> : <EmptyState icon={CheckCheck} title="The queue is clear" detail="New orders awaiting review will appear in this queue." action={<Button onClick={onProcess}>Process an order</Button>}/>}</section></>; }

function OrderDetail({ order, data, businessName, customerName, productName, onBack, onAction, busyId }) {
  if (!order) return <EmptyState icon={FileText} title="Order not found" detail="This order may have been removed or is no longer available." action={<Button onClick={onBack}>Back to orders</Button>}/>;
  const items = order.items || []; const extracted = order.extracted_data?.items || [];
  return <><PageHeading eyebrow="ORDER DETAILS" title={`Order #${order.id}`} description={`Received ${dateTime(order.created_at)} · ${businessName(order.business)}`} back={onBack} actions={<Status value={order.status}/>} /><div className="order-detail-grid"><div className="detail-main"><section className="panel detail-panel"><div className="panel-heading"><div><h2>Customer message</h2><p>Original request received as text</p></div><span className="soft-tag">{order.input_type||'TEXT'}</span></div><blockquote className="customer-quote">{order.original_message || 'No original message was saved for this order.'}</blockquote>{order.language && <div className="detail-footnote">Detected language: <strong>{order.language}</strong></div>}</section><section className="panel detail-panel"><div className="panel-heading"><div><h2>Order items</h2><p>Extracted and catalogue-linked items</p></div><span className="soft-tag">{items.length || extracted.length} items</span></div>{items.length ? <div className="detail-items">{items.map((item) => <div className="detail-item" key={item.id}><span className="detail-item-icon"><Package size={16}/></span><div className="detail-item-name"><strong>{item.extracted_product_name}</strong><small>{item.product ? `Matched · ${productName(item.product)||'Catalogue product'}` : 'Needs catalogue review'}</small></div><span className="detail-quantity">{item.quantity} {item.unit}</span>{item.unit_price != null && <strong className="detail-price">{money(item.unit_price * item.quantity)}</strong>}</div>)}</div> : extracted.length ? <div className="detail-items">{extracted.map((item,i)=><div className="detail-item" key={i}><span className="detail-item-icon"><Package size={16}/></span><div className="detail-item-name"><strong>{item.product}</strong><small>Extracted from message</small></div><span className="detail-quantity">{item.quantity} {item.unit}</span></div>)}</div> : <EmptyState icon={Package} title="No line items are available" detail="The API response did not include extracted items for this order."/>}</section></div><aside className="detail-aside"><section className="panel detail-panel"><div className="panel-heading"><div><h2>Order summary</h2><p>Current record details</p></div><FileText size={16} className="quiet-icon"/></div><div className="summary-row"><span>Status</span><Status value={order.status}/></div><div className="summary-row"><span>Business</span><strong>{businessName(order.business)}</strong></div><div className="summary-row"><span>Customer</span><strong>{customerName(order.customer)}</strong></div><div className="summary-row"><span>Received</span><strong>{dateTime(order.created_at)}</strong></div><div className="summary-row"><span>Input type</span><strong>{statusLabel(order.input_type||'TEXT')}</strong></div>{order.confidence_score != null && <div className="summary-row"><span>Extraction confidence</span><strong>{Math.round(order.confidence_score*100)}%</strong></div>}</section>{['PENDING_APPROVAL','NEEDS_CLARIFICATION'].includes(order.status) && <section className="panel review-actions"><div className="review-callout"><span><ShieldCheck size={16}/></span><div><strong>Ready for your review</strong><p>Check the extracted details before choosing an action.</p></div></div><Button variant="primary" className="full-button" disabled={busyId===`order-${order.id}`} onClick={()=>onAction(order,'APPROVED')}>{busyId===`order-${order.id}`?<><span className="spinner"/> Saving…</>:<><Check size={15}/> Approve order</>}</Button><Button variant="danger" className="full-button" disabled={busyId===`order-${order.id}`} onClick={()=>onAction(order,'REJECTED')}><X size={15}/> Reject order</Button></section>}{order.status==='APPROVED'&&<div className="detail-result approved"><CheckCheck size={16}/> Approved order. The decision is saved in the order record.</div>}{order.status==='REJECTED'&&<div className="detail-result rejected"><XCircle size={16}/> This order was rejected.</div>}</aside></div></>;
}

function ProcessPage({ businesses, businessId, setBusinessId, token, onProcessed, onOpenOrder }) {
  const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [done, setDone] = useState(null);
  async function submit(e) { e.preventDefault(); if (!businessId || !message.trim()) return; setBusy(true); setError(''); setDone(null); try { const result = await endpoints.process(token, message.trim(), Number(businessId)); setDone(result); onProcessed(result.order_id); } catch (err) { setError(errorText(err)); } finally { setBusy(false); } }
  return <><PageHeading eyebrow="AI ORDER PROCESSING" title="Process an order" description="Paste a customer order. VyapaarFlow extracts the details and prepares a record for your review." /><div className="process-grid"><section className="panel process-input"><div className="panel-heading"><div><h2>Customer message</h2><p>Paste the message as it arrived</p></div><span className="soft-tag"><FileText size={12}/> TEXT</span></div><form onSubmit={submit}><label className="form-label" htmlFor="business-select">Business workspace</label><div className="select-wrap"><Building2 size={16}/><select id="business-select" required value={businessId} onChange={(e)=>setBusinessId(e.target.value)}>{businesses.map((b)=><option key={b.id} value={b.id}>{b.name}</option>)}</select><ChevronDown size={15}/></div><label className="form-label message-label" htmlFor="order-message">Order message</label><textarea id="order-message" required maxLength={5000} rows={7} value={message} onChange={(e)=>setMessage(e.target.value)} placeholder="For example: Bhai, 20 kg basmati rice and 5 oil tins bhej dena."/><div className="textarea-meta"><span>English and Hindi text supported by the current extraction service</span><span>{message.length}/5000</span></div>{error && <div className="inline-error form-error"><XCircle size={15}/>{error}</div>}<Button variant="primary" className="process-button" type="submit" disabled={busy||!message.trim()}>{busy?<><span className="spinner"/> Processing message…</>:<>Extract items</>}</Button></form></section><aside className="process-side"><div className="process-explainer"><h2>What happens next</h2><p>The current AI workflow extracts product names, quantities and units, then attempts to match items to your catalogue.</p><div className="workflow-steps"><div className="workflow-step"><span>01</span><div><strong>Extract</strong><small>Identify items and quantities</small></div><Check size={14}/></div><div className="workflow-step"><span>02</span><div><strong>Match</strong><small>Link to your product catalogue</small></div><Check size={14}/></div><div className="workflow-step"><span>03</span><div><strong>Review</strong><small>You decide what gets approved</small></div><ShieldCheck size={14}/></div></div></div><div className="process-honesty"><ShieldCheck size={15}/><span>AI prepares the order. You remain in control of approval.</span></div></aside></div>{done&&<div className="process-success"><span className="success-icon"><CheckCheck size={17}/></span><div><strong>Order #{done.order_id} is ready for review</strong><p>The API created this order with status <Status value={done.status}/>. Open it from Orders to review details.</p></div><button className="text-link" onClick={()=>onOpenOrder(done.order_id)}>Open order <ArrowRight size={14}/></button></div>}</>;
}

function ProductsPage({ products, businesses, businessId, token, perform, busyId, setModal, notify }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [activeFilter, setActiveFilter] = useState('active');
  const [sort, setSort] = useState('name');
  const selected = products.filter((product) => String(product.business) === String(businessId));
  const categories = [...new Set(selected.map((product) => product.category).filter(Boolean))].sort();
  const filtered = selected
    .filter((product) => (category === 'all' || product.category === category))
    .filter((product) => (activeFilter === 'all' || (activeFilter === 'active' ? product.is_active !== false : product.is_active === false)))
    .filter((product) => `${product.name} ${product.sku || ''} ${product.category || ''}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => sort === 'stock' ? b.stock_quantity - a.stock_quantity : a.name.localeCompare(b.name));

  const modalFor = (product) => setModal({
    title: product ? 'Edit product' : 'Add product',
    description: product ? 'Update this catalogue record.' : 'Add a product to your business catalogue.',
    previewUrl: product?.image || '',
    values: product || { name: '', sku: '', category: '', description: '', price: '', stock_quantity: 0, unit: 'piece', is_active: true },
    fields: [
      { name: 'name', label: 'Product name', required: true },
      { name: 'sku', label: 'SKU', placeholder: 'Optional' },
      { name: 'category', label: 'Category', placeholder: 'Choose or enter a category', list: 'product-category-options' },
      { name: 'price', label: 'Selling price (INR)', type: 'number', required: true, step: '0.01', min: '0' },
      { name: 'stock_quantity', label: 'Available stock', type: 'number', required: true, min: '0', step: '1' },
      { name: 'unit', label: 'Unit of measurement', placeholder: 'e.g. kg, packet, piece', list: 'product-unit-options', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'image', label: 'Product image (optional)', type: 'file', accept: 'image/*' },
      { name: 'is_active', label: 'Active in catalogue', type: 'checkbox' },
    ],
    onSubmit: async (values) => {
      const body = new FormData();
      body.append('business', String(Number(businessId)));
      ['name', 'sku', 'category', 'description', 'price', 'stock_quantity', 'unit'].forEach((key) => body.append(key, String(values[key] ?? '')));
      body.append('is_active', String(Boolean(values.is_active)));
      if (values.image instanceof File) body.append('image', values.image);
      const result = product
        ? await perform(`product-${product.id}`, () => endpoints.updateProduct(token, product.id, body), () => notify('Product updated'))
        : await perform('create-product', () => endpoints.createProduct(token, body), () => notify('Product added to catalogue'));
      return Boolean(result);
    },
  });
  const remove = async (product) => {
    if (!window.confirm(`Remove ${product.name} from the catalogue?`)) return;
    await perform(`product-${product.id}`, () => endpoints.deleteProduct(token, product.id), () => notify('Product removed'));
  };

  return <>
    <PageHeading eyebrow="BUSINESS CATALOGUE" title="Products" description="Manage your products, prices, units and available stock." actions={<Button icon={Plus} variant="primary" onClick={() => modalFor(null)}>Add product</Button>} />
    <div className="metric-grid catalog-metrics"><Metric label="Catalogue products" value={selected.length} icon={Package} meta="In this workspace"/><Metric label="Tracked units" value={selected.reduce((sum, product) => sum + Number(product.stock_quantity || 0), 0).toLocaleString('en-IN')} icon={Boxes} meta="Stock quantity total"/><Metric label="SKU references" value={selected.filter((product) => product.sku).length} icon={Tags} meta="Products with a SKU"/></div>
    <section className="panel list-panel">
      <div className="list-toolbar">
        <label className="search-field"><Search size={16}/><input placeholder="Search name, SKU or category…" aria-label="Search products by name, SKU or category" value={query} onChange={(event) => setQuery(event.target.value)}/></label>
        <label className="select-filter"><Filter size={14}/><select aria-label="Filter products by category" value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{categories.map((value) => <option key={value} value={value}>{value}</option>)}</select><ChevronDown size={14}/></label>
        <label className="select-filter"><select aria-label="Filter products by activity" value={activeFilter} onChange={(event) => setActiveFilter(event.target.value)}><option value="active">Active products</option><option value="inactive">Inactive products</option><option value="all">All products</option></select><ChevronDown size={14}/></label>
        <label className="select-filter"><select aria-label="Sort product catalogue" value={sort} onChange={(event) => setSort(event.target.value)}><option value="name">Name</option><option value="stock">Stock quantity</option></select><ChevronDown size={14}/></label>
        <span className="result-count">{filtered.length} product{filtered.length === 1 ? '' : 's'}</span>
      </div>
      {filtered.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>Product</th><th>Category</th><th>SKU</th><th>Price</th><th>Stock</th><th>Status</th><th/><th/></tr></thead><tbody>{filtered.map((product) => <tr key={product.id}>
        <td><div className="product-cell">{product.image ? <span className="product-photo"><img src={product.image} alt=""/></span> : <ProductArt name={product.name}/>}<span><strong>{product.name}</strong><small>{product.description || product.unit || 'Catalogue product'}</small></span></div></td>
        <td>{product.category || '—'}</td><td className="mono muted-cell">{product.sku || '—'}</td><td>{money(product.price)}</td><td><span className="quantity-chip">{product.stock_quantity} {product.unit || ''}</span></td><td><span className={`catalog-status ${product.is_active === false ? 'inactive' : 'active'}`}>{product.is_active === false ? 'Inactive' : 'Active'}</span></td>
        <td><button className="inline-button" disabled={busyId === `product-${product.id}`} onClick={() => modalFor(product)}>Edit</button></td><td><button className="icon-button row-delete" aria-label={`Delete ${product.name}`} disabled={busyId === `product-${product.id}`} onClick={() => remove(product)}><Trash2 size={15}/></button></td>
      </tr>)}</tbody></table></div> : <EmptyState icon={Package} title={query || category !== 'all' || activeFilter !== 'active' ? 'No matching products' : 'Your catalogue is ready to grow'} detail={query || category !== 'all' || activeFilter !== 'active' ? 'Try changing your search or filters.' : 'Add the products your customers ask for. They can then be matched during order processing.'} action={!query && category === 'all' && activeFilter === 'active' && <Button variant="primary" onClick={() => modalFor(null)} icon={Plus}>Add first product</Button>}/>}
    </section>
  </>;
}

function CustomersPage({ customers, businesses, businessId, token, perform, busyId, setModal, notify }) {
  const [query,setQuery]=useState('');const [language,setLanguage]=useState('all');const selected=customers.filter(c=>String(c.business)===String(businessId));
  const languages=[...new Set(selected.map(c=>c.preferred_language).filter(Boolean))];const filtered=selected.filter(c=>(language==='all'||c.preferred_language===language)&&`${c.name} ${c.phone||''}`.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>a.name.localeCompare(b.name));
  const modalFor=(customer)=>setModal({title:customer?'Edit customer':'Add customer',description:customer?'Update customer details.':'Create a customer record for this business.',values:customer||{name:'',phone:'',preferred_language:'English',credit_limit:0,outstanding_balance:0},fields:[{name:'name',label:'Customer name',required:true},{name:'phone',label:'Phone number',placeholder:'Optional'},{name:'preferred_language',label:'Preferred language'},{name:'credit_limit',label:'Credit limit (INR)',type:'number',min:'0',step:'0.01'},{name:'outstanding_balance',label:'Outstanding balance (INR)',type:'number',min:'0',step:'0.01'}],onSubmit:async(v)=>{const body={...v,business:Number(businessId),credit_limit:Number(v.credit_limit||0),outstanding_balance:Number(v.outstanding_balance||0)};const result=customer?await perform(`customer-${customer.id}`,()=>endpoints.updateCustomer(token,customer.id,body),()=>notify('Customer updated')):await perform('create-customer',()=>endpoints.createCustomer(token,body),()=>notify('Customer added'));return Boolean(result);}});
  const remove=async(customer)=>{if(!window.confirm(`Remove ${customer.name} from this business?`))return;await perform(`customer-${customer.id}`,()=>endpoints.deleteCustomer(token,customer.id),()=>notify('Customer removed'));};
  return <><PageHeading eyebrow="CUSTOMER DIRECTORY" title="Customers" description="The people and businesses behind your orders." actions={<Button icon={Plus} variant="primary" onClick={()=>modalFor(null)}>Add customer</Button>}/><div className="customer-summary"><div className="customer-total"><span className="customer-total-icon"><Users size={18}/></span><div><strong>{selected.length}</strong><span>customers in {businesses.find(b=>String(b.id)===String(businessId))?.name||'this business'}</span></div></div><div className="customer-languages"><span>Languages</span><strong>{languages.length?languages.join(' · '):'Not specified'}</strong></div></div><section className="panel list-panel"><div className="list-toolbar"><label className="search-field"><Search size={16}/><input placeholder="Search customers…" aria-label="Search customers" value={query} onChange={e=>setQuery(e.target.value)}/></label><label className="select-filter"><Filter size={14}/><select aria-label="Filter customers by language" value={language} onChange={e=>setLanguage(e.target.value)}><option value="all">All languages</option>{languages.map(l=><option key={l}>{l}</option>)}</select><ChevronDown size={14}/></label><span className="result-count">{filtered.length} customer{filtered.length===1?'':'s'}</span></div>{filtered.length?<div className="table-scroll"><table className="data-table"><thead><tr><th>Customer</th><th>Phone</th><th>Language</th><th>Credit limit</th><th>Outstanding</th><th/><th/></tr></thead><tbody>{filtered.map(c=><tr key={c.id}><td><div className="customer-cell"><span className="customer-avatar">{c.name.slice(0,1).toUpperCase()}</span><strong>{c.name}</strong></div></td><td className="muted-cell">{c.phone||'—'}</td><td><span className="soft-tag">{c.preferred_language||'—'}</span></td><td>{money(c.credit_limit)}</td><td>{money(c.outstanding_balance)}</td><td><button className="inline-button" disabled={busyId===`customer-${c.id}`} onClick={()=>modalFor(c)}>Edit</button></td><td><button className="icon-button row-delete" aria-label={`Delete ${c.name}`} disabled={busyId===`customer-${c.id}`} onClick={()=>remove(c)}><Trash2 size={15}/></button></td></tr>)}</tbody></table></div>:<EmptyState icon={Users} title={query?'No matching customers':'Start your customer directory'} detail={query?'Try another name or phone number.':'Add your customers to keep business records organized.'} action={!query&&<Button variant="primary" onClick={()=>modalFor(null)} icon={Plus}>Add first customer</Button>}/>}</section></>;
}

function EntityModal({ config, onClose, onSubmit }) {
  const [values, setValues] = useState(() => Object.fromEntries(config.fields.map((field) => [field.name, field.type === 'file' ? null : config.values?.[field.name] ?? (field.type === 'checkbox' ? false : '')])));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { const result = await onSubmit(values); if (!result) setError('Could not save these changes. Check the values and try again.'); }
    catch (err) { setError(errorText(err)); }
    finally { setBusy(false); }
  }
  const update = (field) => (event) => setValues((current) => ({ ...current, [field.name]: field.type === 'file' ? event.target.files?.[0] || null : field.type === 'checkbox' ? event.target.checked : event.target.value }));
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="entity-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <header className="modal-head"><div><h2 id="modal-title">{config.title}</h2><p>{config.description}</p></div><button type="button" className="icon-button" aria-label="Close dialog" onClick={onClose}><X size={18}/></button></header>
    <form onSubmit={submit}><div className="modal-fields">{config.fields.map((field) => <label key={field.name} className={`${field.type === 'textarea' || field.type === 'file' || field.type === 'checkbox' ? 'modal-span' : ''} ${field.type === 'checkbox' ? 'check-field' : ''}`}>
      {field.type === 'checkbox' ? <><input type="checkbox" checked={Boolean(values[field.name])} onChange={update(field)}/><span>{field.label}</span></> : <>{field.label}{field.type === 'textarea' ? <textarea rows={3} required={field.required} value={values[field.name]} onChange={update(field)}/> : <input type={field.type || 'text'} required={field.required} placeholder={field.placeholder} min={field.min} max={field.max} step={field.step} accept={field.accept} list={field.list} value={field.type === 'file' ? undefined : values[field.name]} onChange={update(field)}/>}</>}
    </label>)}</div>
    {config.previewUrl && <div className="image-preview"><span>Current image</span><img src={config.previewUrl} alt="Current product"/></div>}
    {config.fields.some((field) => field.list === 'product-category-options') && <datalist id="product-category-options">{BUSINESS_CATEGORIES.map((category) => <option key={category} value={category}/>)}</datalist>}
    {config.fields.some((field) => field.list === 'product-unit-options') && <datalist id="product-unit-options">{PRODUCT_UNITS.map((unit) => <option key={unit} value={unit}/>)}</datalist>}
    {error && <div className="inline-error"><XCircle size={15}/>{error}</div>}
    <footer className="modal-actions"><Button type="button" onClick={onClose}>Cancel</Button><Button variant="primary" type="submit" disabled={busy}>{busy ? <><span className="spinner"/> Saving…</> : <>Save changes <Check size={15}/></>}</Button></footer></form>
  </section></div>;
}

export default App;
