import { useState } from 'react';
import { MoreHorizontal, Pencil, Trash2, Box } from 'lucide-react';
import { EQUIPMENT_STATUSES, type Equipment, type EquipmentStatus } from '../types/equipment';
import { StatusBadge } from './StatusBadge';

export function EquipmentTable({ items, canEdit, onEdit, onStatus, onDelete }: { items: Equipment[]; canEdit: boolean; onEdit: (item: Equipment) => void; onStatus: (item: Equipment, status: EquipmentStatus) => void; onDelete: (item: Equipment) => void }) {
  const [menu, setMenu] = useState<string | null>(null);
  if (!items.length) return <div className="empty-state"><div><Box size={22} /></div><h3>No equipment found</h3><p>Try changing your filters or add an item to the fleet.</p></div>;
  return <div className="table-wrap"><table><thead><tr><th>Equipment</th><th>Type</th><th>Status</th><th>Last updated</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{items.map(item => <tr key={item.id}>
    <td><div className="equipment-name"><span className="item-glyph"><Box size={17} /></span><div><b>{item.name}</b><small>EQ-{item.id.slice(0, 6).toUpperCase()}</small></div></div></td>
    <td><span className="type-chip">{item.type}</span></td>
    <td>{canEdit ? <select className="status-select" value={item.status} onChange={e => onStatus(item, e.target.value as EquipmentStatus)} aria-label={`Status for ${item.name}`}>{EQUIPMENT_STATUSES.map(s => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}</select> : <StatusBadge status={item.status} />}</td>
    <td className="date-cell">{new Date(item.updated_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</td>
    <td className="action-cell">{canEdit && <div className="row-menu-wrap"><button className="icon-button row-menu" onClick={() => setMenu(menu === item.id ? null : item.id)} aria-label="Equipment actions"><MoreHorizontal size={19} /></button>{menu === item.id && <div className="row-menu-pop"><button onClick={() => { onEdit(item); setMenu(null); }}><Pencil size={15} /> Edit item</button><button className="danger-item" onClick={() => { onDelete(item); setMenu(null); }}><Trash2 size={15} /> Delete item</button></div>}</div>}</td>
  </tr>)}</tbody></table></div>;
}
