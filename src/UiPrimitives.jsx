import { AlertTriangle, Gauge, Pencil, Plus, ShoppingBag, Sparkles, Trash2 } from 'lucide-react'

export function Stat({label,value,note}) {
  return <div><span>{label}</span><strong>{value}</strong><small>{note}</small></div>
}

export function Panel({title,kicker,children,className=''}) {
  return <section className={`panel content-panel ${className}`}><span className="kicker">{kicker}</span><h2>{title}</h2>{children}</section>
}

export function Row({left,right,sub}) {
  return <div className="row"><div><strong>{left}</strong>{sub&&<small>{sub}</small>}</div><b>{right}</b></div>
}

export function IconButton({label,onClick,danger,children}) {
  return <button type="button" className={`icon-button${danger?' danger':''}`} aria-label={label} title={label} onClick={onClick}>{children}</button>
}

export function ActionRow({left,right,sub,onEdit,editLabel='Edit',onRemove,onBill,onClear}) {
  return <div className="row action-row">
    <div><strong>{left}</strong>{sub&&<small>{sub}</small>}</div>
    <div className="row-tail">
      <b>{right}</b>
      {onClear&&<button type="button" className="secondary compact" onClick={onClear}>Mark cleared today</button>}
      {onBill&&<button type="button" className="secondary compact" onClick={onBill}>Link to bill</button>}
      {onEdit&&<IconButton label={editLabel} onClick={onEdit}><Pencil size={14}/></IconButton>}
      {onRemove&&<IconButton label="Remove" danger onClick={onRemove}><Trash2 size={14}/></IconButton>}
    </div>
  </div>
}

export function Insight({text,label='Insight',tone='default'}) {
  const Icon=tone==='warning'?AlertTriangle:tone==='utilization'?Gauge:tone==='spending'?ShoppingBag:Sparkles
  return <div className={`insight-card insight-${tone}`}><div><Icon size={16}/></div><p><small>{label}</small>{text}</p></div>
}

export function Empty({text='Nothing logged yet.'}) {
  return <div className="empty">{text}</div>
}

export function PageHead({title,text,action,onClick,children}) {
  return <>
    <div className="page-head">
      <div><h2>{title}</h2><p>{text}</p></div>
      {action&&<button className="primary" onClick={onClick}><Plus size={16}/>{action}</button>}
    </div>
    {children}
  </>
}
