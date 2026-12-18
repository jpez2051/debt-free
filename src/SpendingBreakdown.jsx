import { useMemo } from 'react'
import { Empty, Panel } from './UiPrimitives.jsx'

const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'})

export default function SpendingBreakdown({purchases,accounts,groupBy,sortBy}) {
  const groups=useMemo(()=>{
    const accountNames=Object.fromEntries(accounts.map(account=>[account.id,account.name]))
    const grouped=new Map()
    purchases.forEach(transaction=>{
      const category=transaction.category?.trim()||'Other'
      const subcategory=transaction.subcategory?.trim()||'Other'
      const merchant=transaction.merchant?.trim()||'Other'
      const account=accountNames[transaction.accountId]||'Unknown account'
      const name=groupBy==='category'?category:groupBy==='subcategory'?subcategory:groupBy==='merchant'?merchant:account
      const detail=groupBy==='category'?subcategory+' · '+merchant+' · '+account:groupBy==='subcategory'?category+' · '+merchant+' · '+account:groupBy==='merchant'?category+' · '+subcategory+' · '+account:category+' · '+subcategory+' · '+merchant
      const item=grouped.get(name)||{name,total:0,last:0,details:new Map()}
      item.total+=Number(transaction.amount)
      item.last=Math.max(item.last,new Date(transaction.date).getTime()||0)
      item.details.set(detail,(item.details.get(detail)||0)+Number(transaction.amount))
      grouped.set(name,item)
    })
    const rows=[...grouped.values()].map(item=>({...item,details:[...item.details].map(([name,total])=>({name,total})).sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name))}))
    return rows.sort((a,b)=>sortBy==='name'?a.name.localeCompare(b.name):sortBy==='recent'?b.last-a.last||b.total-a.total:b.total-a.total||a.name.localeCompare(b.name))
  },[purchases,accounts,groupBy,sortBy])
  const title={category:'Main category',subcategory:'Subcategory',merchant:'Merchant',account:'Account'}[groupBy]
  return <Panel title={'By '+title} kicker="WHERE MONEY WENT">
    {groups.length?groups.map(group=><article className="spending-group" key={group.name}><div className="spending-group-head"><strong>{group.name}</strong><b>{money.format(group.total)}</b></div><div className="spending-detail-list">{group.details.map(detail=><div key={detail.name}><span>{detail.name}</span><b>{money.format(detail.total)}</b></div>)}</div></article>):<Empty text="Log an expense to see its spending breakdown."/>}
  </Panel>
}
