import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Activity, ArrowDownUp, Bell, Check, ChevronDown, CircleHelp, Command, Database, LayoutDashboard, LogIn, LogOut, Plus, Search, Settings2, Ship, SlidersHorizontal, Waves, X } from 'lucide-react';
import { api, clearToken, getToken, saveToken } from './api/client';
import { EquipmentFormModal } from './components/EquipmentFormModal';
import { EquipmentTable } from './components/EquipmentTable';
import { LoginModal } from './components/LoginModal';
import { EQUIPMENT_STATUSES, type Equipment, type EquipmentInput, type EquipmentStatus, type Operator } from './types/equipment';
import { connectEquipment } from './realtime/socket';

type Toast = { id: number; message: string; kind: 'success' | 'error' };
export default function App() {
  const [items, setItems] = useState<Equipment[]>([]);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [connected, setConnected] = useState(false);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [formItem, setFormItem] = useState<Equipment | null | undefined>(undefined);
  const [showLogin, setShowLogin] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [loading, setLoading] = useState(true);

  const toast = useCallback((message: string, kind: Toast['kind'] = 'success') => {
    const id = Date.now() + Math.random();
    setToasts(current => [...current, { id, message, kind }]);
    window.setTimeout(() => setToasts(current => current.filter(t => t.id !== id)), 3200);
  }, []);
  const mergeItem = useCallback((item: Equipment) => setItems(current => [item, ...current.filter(e => e.id !== item.id)].sort((a, b) => b.updated_at.localeCompare(a.updated_at))), []);
  const loadItems = useCallback(async () => { try { setItems(await api.list()); } catch (error) { toast((error as Error).message, 'error'); } finally { setLoading(false); } }, [toast]);

  useEffect(() => {
    void loadItems();
    const socket = connectEquipment({
      snapshot: setItems,
      created: item => { mergeItem(item); toast(`${item.name} added to fleet`); },
      updated: item => mergeItem(item),
      deleted: id => setItems(current => current.filter(item => item.id !== id)),
      connection: setConnected,
    });
    return () => { socket.disconnect(); };
  }, [loadItems, mergeItem, toast]);

  useEffect(() => {
    if (!getToken()) return;
    api.me().then(result => setOperator(result.operator)).catch(() => { clearToken(); setOperator(null); });
  }, []);

  const types = useMemo(() => [...new Set(items.map(item => item.type))].sort(), [items]);
  const filtered = useMemo(() => items.filter(item => {
    const term = query.trim().toLowerCase();
    return (!term || `${item.name} ${item.type} ${item.id}`.toLowerCase().includes(term)) && (typeFilter === 'all' || item.type === typeFilter) && (statusFilter === 'all' || item.status === statusFilter);
  }), [items, query, typeFilter, statusFilter]);
  const stats = useMemo(() => ({ total: items.length, deployed: items.filter(i => i.status === 'deployed').length, maintenance: items.filter(i => i.status === 'maintenance').length, available: items.filter(i => i.status === 'available').length }), [items]);

  async function login(email: string, password: string) {
    setLoginError('');
    try { const result = await api.login(email, password); saveToken(result.token); setOperator(result.operator); setShowLogin(false); toast('Signed in to operator workspace'); }
    catch (error) { setLoginError((error as Error).message); }
  }
  function logout() { clearToken(); setOperator(null); toast('You are signed out'); }
  async function save(input: EquipmentInput) {
    try { const result = formItem ? await api.update(formItem.id, input) : await api.create(input); mergeItem(result); toast(formItem ? 'Equipment details updated' : 'Equipment added to fleet'); }
    catch (error) { toast((error as Error).message, 'error'); throw error; }
  }
  async function changeStatus(item: Equipment, status: EquipmentStatus) {
    const before = item.status; mergeItem({ ...item, status, updated_at: new Date().toISOString() });
    try { mergeItem(await api.setStatus(item.id, status)); toast(`${item.name} marked ${status}`); }
    catch (error) { setItems(current => current.map(i => i.id === item.id ? { ...i, status: before } : i)); toast((error as Error).message, 'error'); }
  }
  async function remove(item: Equipment) {
    if (!window.confirm(`Delete “${item.name}” from the equipment inventory? This cannot be undone.`)) return;
    try { await api.remove(item.id); setItems(current => current.filter(i => i.id !== item.id)); toast(`${item.name} removed from inventory`); }
    catch (error) { toast((error as Error).message, 'error'); }
  }
  function addAction() { if (!operator) { setShowLogin(true); return; } setFormItem(null); }

  return <div className="app-shell">
    <aside className="sidebar"><a className="brand" href="#top"><span className="brand-symbol"><Waves size={21} /></span><span className="brand-copy"><b>EYEROV</b><small>IROV TECHNOLOGIES</small></span></a>
      <div className="workspace-label">WORKSPACE <ChevronDown size={13} /></div><div className="workspace-card"><span className="workspace-icon"><Ship size={17} /></span><span><b>Fleet operations</b><small>Marine robotics</small></span><span className="workspace-dots">•••</span></div>
      <div className="nav-label">OPERATIONS</div><nav><a className="nav-link" href="#overview"><LayoutDashboard size={17} />Overview</a><a className="nav-link active" href="#equipment"><BoxIcon />Equipment <span className="nav-count">{stats.total}</span></a><a className="nav-link disabled" href="#activity" onClick={e => e.preventDefault()}><Activity size={17} />Activity log <span className="soon-dot" /></a></nav>
      <div className="sidebar-bottom"><div className="help-card"><span className="help-icon"><CircleHelp size={16} /></span><div><b>Need a hand?</b><small>Visit operator guide</small></div><span>↗</span></div><div className="profile-row"><div className="avatar">{operator ? operator.email[0].toUpperCase() : 'O'}</div><div className="profile-info"><b>{operator ? operator.email.split('@')[0] : 'Operator guest'}</b><small>{operator ? 'Signed in' : 'Read-only access'}</small></div>{operator ? <button className="sidebar-action" onClick={logout} title="Sign out"><LogOut size={16} /></button> : <button className="sidebar-action" onClick={() => setShowLogin(true)} title="Sign in"><LogIn size={16} /></button>}</div></div>
    </aside>
    <main className="main-content" id="top"><header className="topbar"><div className="breadcrumb"><span>Operations</span><span>/</span><b>Equipment</b></div><div className="top-actions"><div className={`live-pill ${connected ? 'is-live' : ''}`}><i />{connected ? 'Live sync active' : 'Connecting'}</div><button className="top-icon" title="Notifications"><Bell size={18} /><i /></button><button className="top-icon settings-button" title="Preferences"><Settings2 size={18} /></button><div className="top-divider" /><button className="top-user" onClick={() => operator ? logout() : setShowLogin(true)}><span className="avatar small-avatar">{operator ? operator.email[0].toUpperCase() : 'O'}</span><span className="top-user-name">{operator ? operator.email.split('@')[0] : 'Sign in'}</span><ChevronDown size={14} /></button></div></header>
      <div className="page-content"><div className="page-heading"><div><div className="eyebrow-line"><span className="eyebrow">FLEET MANAGEMENT</span><span className="heading-divider">/</span><span>Asset registry</span></div><h1>Equipment <span className="heading-period">.</span></h1><p>Track and manage your underwater robotics equipment.</p></div><button className="primary-button add-button" onClick={addAction}><Plus size={17} /> Add equipment</button></div>
        <section className="summary-grid"><StatCard label="TOTAL EQUIPMENT" value={stats.total} note="Registered in fleet" icon={<Database size={17} />} accent="blue"/><StatCard label="AVAILABLE" value={stats.available} note="Ready for deployment" icon={<Check size={17} />} accent="green"/><StatCard label="DEPLOYED" value={stats.deployed} note="Currently in operation" icon={<Waves size={17} />} accent="cyan"/><StatCard label="MAINTENANCE" value={stats.maintenance} note="Requires attention" icon={<Activity size={17} />} accent="amber"/></section>
        <section className="equipment-panel" id="equipment"><div className="panel-header"><div><div className="panel-title-line"><h2>Equipment inventory</h2><span className="count-pill">{filtered.length} {filtered.length === 1 ? 'item' : 'items'}</span></div><p>All equipment across your operation</p></div><div className="panel-header-actions"><button className={`filter-button ${showFilters || typeFilter !== 'all' || statusFilter !== 'all' ? 'filter-active' : ''}`} onClick={() => setShowFilters(v => !v)}><SlidersHorizontal size={15} /> Filters {(typeFilter !== 'all' || statusFilter !== 'all') && <i />}</button><button className="icon-button sort-button" title="Sorted by last updated"><ArrowDownUp size={16} /></button></div></div>
          <div className="table-toolbar"><div className="search-box"><Search size={16} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search equipment..." /><kbd><Command size={10} /> K</kbd></div><span className="sort-note">Sorted by <b>Last updated</b> <ChevronDown size={13} /></span></div>
          {showFilters && <div className="filter-row"><label>Type<select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}><option value="all">All types</option>{types.map(type => <option key={type}>{type}</option>)}</select></label><label>Status<select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option value="all">All statuses</option>{EQUIPMENT_STATUSES.map(s => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}</select></label><button onClick={() => { setTypeFilter('all'); setStatusFilter('all'); }}>Reset filters <X size={13} /></button></div>}
          {loading ? <div className="loading-state"><span className="spinner" /> Loading equipment inventory…</div> : <EquipmentTable items={filtered} canEdit={!!operator} onEdit={item => setFormItem(item)} onStatus={changeStatus} onDelete={remove} />}
          <footer className="panel-footer"><span><i /> Inventory is up to date</span><span>Showing <b>{filtered.length}</b> of <b>{items.length}</b> assets</span></footer>
        </section>
        <div className="bottom-note"><span><Database size={14} /> SECURELY STORED IN FLEET DATABASE</span><span>LAST SYNC <b>{connected ? 'JUST NOW' : 'RECONNECTING…'}</b></span></div>
      </div>
    </main>
    {formItem !== undefined && <EquipmentFormModal item={formItem || undefined} onSave={save} onClose={() => setFormItem(undefined)} />}
    {showLogin && <div className="login-overlay"><LoginModal onLogin={login} onClose={() => setShowLogin(false)} error={loginError} /></div>}
    <div className="toast-stack">{toasts.map(t => <div className={`toast ${t.kind}`} key={t.id}>{t.kind === 'success' ? <Check size={16} /> : <X size={16} />}<span>{t.message}</span><button onClick={() => setToasts(current => current.filter(x => x.id !== t.id))}><X size={14} /></button></div>)}</div>
  </div>;
}

function BoxIcon() { return <span className="nav-box">▣</span>; }
function StatCard({ label, value, note, icon, accent }: { label: string; value: number; note: string; icon: ReactNode; accent: string }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon ${accent}`}>{icon}</span></div><div className="stat-value">{value.toString().padStart(2, '0')}</div><div className="stat-note"><span className={`note-dot ${accent}`} />{note}</div></div>;
}
