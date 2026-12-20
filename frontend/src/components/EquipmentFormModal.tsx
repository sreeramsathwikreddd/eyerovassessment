import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { EQUIPMENT_STATUSES, type Equipment, type EquipmentInput } from '../types/equipment';

export function EquipmentFormModal({ item, onSave, onClose }: { item?: Equipment; onSave: (input: EquipmentInput) => Promise<void>; onClose: () => void }) {
  const [name, setName] = useState(item?.name || '');
  const [type, setType] = useState(item?.type || '');
  const [status, setStatus] = useState<EquipmentInput['status']>(item?.status || 'available');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) { event.preventDefault(); setBusy(true); try { await onSave({ name: name.trim(), type: type.trim(), status }); onClose(); } catch { /* The app displays the request error and keeps this form open. */ } finally { setBusy(false); } }
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}><section className="form-modal">
    <header><div><p className="eyebrow">FLEET INVENTORY</p><h2>{item ? 'Edit equipment' : 'Add equipment'}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button></header>
    <form onSubmit={submit}><label>Equipment name<input autoFocus required maxLength={120} value={name} onChange={e => setName(e.target.value)} placeholder="e.g. ROV-04 Surveyor" /></label><label>Equipment type<input required maxLength={80} value={type} onChange={e => setType(e.target.value)} placeholder="e.g. ROV, Sonar, Tether" /></label><label>Current status<select value={status} onChange={e => setStatus(e.target.value as EquipmentInput['status'])}>{EQUIPMENT_STATUSES.map(s => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}</select></label>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? 'Saving…' : item ? 'Save changes' : 'Add to inventory'}</button></div>
    </form>
  </section></div>;
}
