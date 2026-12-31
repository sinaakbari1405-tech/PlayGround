import { ReactNode, useEffect } from 'react'
import { X, Star, Zap, Coins, TrendingUp, Heart, Shield, Activity } from 'lucide-react'
import { TEAM_INDEX, formatMoney } from '../data/football.js'
import { getNation } from '../data/nations.js'
import { faNum } from '../engine/career.js'

export const fa = faNum
export const wageFmt = w => `€${faNum(Math.round(w || 0))}K`
export const valFmt = v => formatMoney(v)
export const fmtMoney = v => formatMoney(v)
export const pct = (v, max = 100) => `${faNum(Math.round((v / max) * 100))}٪`

export function Crest({ id, size = 34, name, colors: colOverride }) {
  const t = TEAM_INDEX[id]
  const colors = colOverride || t?.colors || ['#334155', '#94a3b8']
  const label = t?.short || (name ? String(name).slice(0, 3) : '؟')
  return (
    <span className="crest" style={{ width: size, height: size, fontSize: Math.max(8, size * 0.3), background: `linear-gradient(135deg, ${colors[0]} 0 55%, ${colors[1]} 55% 100%)`, boxShadow: `0 0 0 2px #0b1024, 0 0 0 4px ${colors[0]}66` }}>
      <b>{label}</b>
    </span>
  )
}
export function PlayerAvatar({ skin = 2, hair = 0, boot = '#c7ff3e', size = 46, pos }) {
  const skins = ['#f6d5b8', '#eab68f', '#c98b62', '#8d5a3b', '#5f3b28']
  const hairs = ['#1b1b1f', '#3b2a1e', '#6b4a2b', '#c9a35b', '#e9e4dc', '#20242e']
  return (
    <span className="avatar" style={{ width: size, height: size, background: `linear-gradient(160deg,#1b274d,#111936)` }}>
      <span className="avatar-head" style={{ background: skins[skin % skins.length], boxShadow: `inset 0 ${size * 0.14}px 0 ${hairs[hair % hairs.length]}` }} />
      <span className="avatar-body" style={{ background: `linear-gradient(180deg,#f4f7ff 0 40%, ${boot} 40% 55%, #1b274d 55%)` }} />
      {pos && <span className="avatar-pos">{pos}</span>}
    </span>
  )
}
export function Bar({ value, max = 100, color = 'lime', label, icon, showVal = true }) {
  const p = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div className="bar-wrap">
      {(label || showVal) && <div className="bar-head"><span>{icon}{label}</span>{showVal && <b>{faNum(Math.round(value))}</b>}</div>}
      <div className="bar"><i style={{ width: p + '%', background: `var(--${color})` }} /></div>
    </div>
  )
}
export function Panel({ title, icon, action, children, className = '', accent }) {
  return (
    <section className={`panel ${className}`} style={accent ? { borderTopColor: accent } : undefined}>
      {title && <header className="panel-head"><h3>{icon}<span>{title}</span></h3>{action}</header>}
      <div className="panel-body">{children}</div>
    </section>
  )
}
export function Btn({ children, onClick, variant = 'default', size = 'md', disabled, className = '', type = 'button', title }) {
  return <button type={type} title={title} className={`btn btn-${variant} btn-${size} ${className}`} onClick={onClick} disabled={disabled}>{children}</button>
}
export function Modal({ open, onClose, title, children, wide, size }) {
  useEffect(() => {
    if (!open) return
    const fn = e => { if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', fn); return () => window.removeEventListener('keydown', fn)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="modal-back" onClick={e => { if (e.target === e.currentTarget) onClose?.() }}>
      <div className={`modal ${wide ? 'modal-wide' : ''} ${size ? 'modal-' + size : ''}`}>
        <header className="modal-head"><h3>{title}</h3><button className="icon-btn" onClick={onClose} aria-label="بستن"><X size={18} /></button></header>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}
export function Toast({ toast }) {
  if (!toast) return null
  return <div className={`toast toast-${toast.type || 'ok'}`}>{toast.msg}</div>
}
export function Empty({ children }) { return <div className="empty">{children}</div> }
export function Stat({ label, value, icon, color }) {
  return <div className="stat"><span className="stat-icon" style={{ color: color || 'var(--lime)' }}>{icon}</span><div><small>{label}</small><b>{value}</b></div></div>
}
export function RatingBadge({ value }) {
  const v = Number(value) || 0
  const cls = v >= 7.5 ? 'hot' : v >= 6.8 ? 'good' : v >= 6 ? 'mid' : 'low'
  return <span className={`rating-badge ${cls}`}>{faNum(v ? v.toFixed(1) : '۰')}</span>
}
export function Tabs({ tabs, value, onChange }) {
  return <div className="tabs">{tabs.map(t => <button key={t.id} className={`tab ${value === t.id ? 'active' : ''}`} onClick={() => onChange(t.id)}>{t.icon}{t.label}{t.count != null && <em>{faNum(t.count)}</em>}</button>)}</div>
}
export function FormDots({ form = [] }) {
  return <span className="form-dots">{form.slice(-5).map((f, i) => <i key={i} className={`fd fd-${f}`} title={{ W: 'برد', D: 'تساوی', L: 'باخت' }[f]}>{f === 'W' ? 'ب' : f === 'D' ? 'ت' : 'ش'}</i>)}</span>
}
