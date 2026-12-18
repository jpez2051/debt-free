import { Pencil, Trash2 } from 'lucide-react'
import PaymentEffort from '../PaymentEffort.jsx'
import { cardStatementAction } from '../lib/contextActions.js'
import { zeroBalanceCardState } from '../lib/cardPresentation.js'
import { transactionDay } from '../lib/finance.js'
import { orderDebts } from '../lib/payoff.js'
import { ActionRow, Empty, IconButton, PageHead, Panel } from '../UiPrimitives.jsx'

const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2})
const money2=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'})

export default function DebtsPage({data,payoffDebts,obligations,cardDueDate,dateLabel,onRecordPayment,onEditCard,onRemoveCard,onStatementAction,onRemovePayment}) {
  const account=id=>data.accounts.find(item=>item.id===id)
  return <PageHead title="Debts" text="Current balances drive your payoff plan; payment history shows your real effort." action="Log card payment" onClick={onRecordPayment}>
    {orderDebts(payoffDebts,data.strategy).map((debt,index)=>{
      const card=account(debt.id)
      const zero=zeroBalanceCardState(data,card)
      const statementAction=cardStatementAction(data,card)
      const items=obligations.filter(obligation=>obligation.cardId===card.id)
      const target=items.find(obligation=>obligation.remaining>0)||items.at(-1)
      const status=zero?{label:zero.label,remaining:0}:!target?{label:'Add statement',remaining:0}:target.needsReview?{label:'Review statement',remaining:target.remaining}:{label:target.remaining?(target.actualPaid?'Partially paid':'Due'):'Minimum met',remaining:target.remaining}
      const statusClass=status.label==='Minimum met'||zero&&!zero.unpaidStatementId?'paid':status.label==='Partially paid'?'partial':'due'
      return <div className="debt-row debt-cycle-row" key={debt.id}>
        <div className="rank">{index+1}</div>
        <div className="debt-cycle-main">
          <strong>{debt.name}</strong>
          <small>{debt.apr}% APR · {money.format(debt.minimum)} recorded minimum</small>
          <div className="cycle-meta">
            <span>{zero?'Last paid statement':'Next due'} <b>{dateLabel(zero?zero.lastDue:cardDueDate(card))}</b></span>
            {!(statementAction&&['Add statement','Review statement'].includes(status.label))&&<span className={'cycle-status '+statusClass}>{status.label}{status.label==='Partially paid'?' · '+money.format(status.remaining)+' remaining':''}</span>}
            {statementAction&&<button type="button" className="secondary compact statement-shortcut" aria-label={statementAction.label+' for '+card.name} onClick={()=>onStatementAction(statementAction)}>{statementAction.label}</button>}
          </div>
          {zero&&<small className="zero-card-note">{zero.detail}</small>}
        </div>
        <b>{money2.format(debt.balance)}</b>
        <div className="icon-actions debt-actions"><IconButton label="Edit card" onClick={()=>onEditCard(card)}><Pencil size={15}/></IconButton><IconButton label="Remove card" danger onClick={()=>onRemoveCard(card)}><Trash2 size={15}/></IconButton></div>
      </div>
    })}
    <PaymentEffort data={data}/>
    <Panel title="Payment history" kicker="BANK → CARD"><details className="record-history"><summary>View recorded payments ({data.payments.length})</summary>{data.payments.length?data.payments.slice().sort((a,b)=>new Date(b.date)-new Date(a.date)).map(payment=>{
      const statementDate=payment.cycleDueDateBefore||data.cardStatements.find(statement=>statement.id===payment.statementId)?.dueDate||'unknown'
      const sub=new Date(transactionDay(payment)+'T12:00:00').toLocaleDateString()+(payment.assignmentStatus==='extra'?' · General card payment · no statement':payment.assignmentStatus==='unassigned'?' · Needs review':payment.assignmentStatus==='confirmed'?' · Statement due '+statementDate:'')
      return <ActionRow key={payment.id} left={payment.bankName+' → '+payment.cardName+(payment.historical?' · Historical':'')} right={money2.format(payment.amount)} sub={sub} onRemove={()=>onRemovePayment(payment)}/>
    }):<Empty/>}</details></Panel>
  </PageHead>
}
