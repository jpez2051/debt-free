import { ArrowRightLeft, Plus } from 'lucide-react'
import ActivityList from '../ActivityList.jsx'
import CategorizationQueue from '../CategorizationQueue.jsx'
import ChangeHistory from '../ChangeHistory.jsx'
import ExpenseImport from '../ExpenseImport.jsx'
import { categoryLabel } from '../lib/categories.js'
import { clearPending } from '../lib/clearPending.js'
import { transactionDay } from '../lib/finance.js'
import { ActionRow, PageHead } from '../UiPrimitives.jsx'

const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'})

export default function ActivityPage({
  data,update,action,initialAccountId,onAddIncome,onAddTransfer,onAddExpense,onAddRefund,
  onEditIncome,onEditTransfer,onEditExpense,onEditRefund,onRemoveTransaction,onLinkBill,
  onStatements,onBills,onEditBillPayment,onUndoBillPayment,onAccounts,
}) {
  const account=id=>data.accounts.find(item=>item.id===id)
  const editTransaction=transaction=>transaction.kind==='refund'?onEditRefund(transaction):transaction.kind==='income'?onEditIncome(transaction):transaction.kind==='transfer'?onEditTransfer(transaction):onEditExpense(transaction)
  const transactionTitle=transaction=>`${transaction.merchant} · ${transaction.kind==='income'?'Income':transaction.kind==='transfer'?(transaction.transferPurpose||'Other transfer'):transaction.kind==='refund'?`Refund · ${categoryLabel(transaction)}`:categoryLabel(transaction)}${transaction.historical?' · Historical':''}${transaction.status==='pending'?' · Pending':''}`
  const transactionAmount=transaction=>`${transaction.kind==='transfer'&&transaction.transferDirection==='in'?'+':transaction.kind==='transfer'&&transaction.toAccountId?'↔ ':(transaction.kind==='income'||transaction.kind==='refund')?'+':'-'}${money.format(transaction.amount)}`
  const transactionDetail=transaction=>{
    const route=transaction.kind==='transfer'&&transaction.transferDirection==='in'
      ?`${transaction.merchant} → ${account(transaction.accountId)?.name||'Unknown'}`
      :`${account(transaction.accountId)?.name||'Unknown'}${transaction.kind==='transfer'?` → ${transaction.toAccountId?account(transaction.toAccountId)?.name||'Unknown':transaction.merchant}`:''}`
    return `${new Date(`${transactionDay(transaction)}T12:00:00`).toLocaleDateString()} · ${route}${transaction.description?` · ${transaction.description}`:''}`
  }

  return <PageHead title="Activity" text="Review recorded activity across your accounts, including payments and recurring charges.">
    <div className="sub-actions">
      <ExpenseImport data={data} update={update}/>
      <button className="secondary" onClick={onAddIncome}><Plus size={15}/> Add income</button>
      <button className="secondary" onClick={onAddTransfer}><ArrowRightLeft size={15}/> Add transfer</button>
      <button className="primary" onClick={onAddExpense}><Plus size={15}/> Add expense</button>
      <button className="secondary" onClick={onAddRefund}>Add refund</button>
    </div>
    <CategorizationQueue data={data} update={update}/>
    <ActivityList
      data={data}
      onClearPending={(kind,id)=>action(()=>update(clearPending(data,kind,id),'Confirmed pending entry cleared'))}
      initialAccountId={initialAccountId}
      renderTransaction={transaction=><ActionRow
        key={transaction.id}
        left={transactionTitle(transaction)}
        right={transactionAmount(transaction)}
        sub={transactionDetail(transaction)}
        onClear={transaction.status==='pending'?()=>action(()=>update(clearPending(data,'transaction',transaction.id),'Confirmed pending entry cleared')):undefined}
        onEdit={()=>editTransaction(transaction)}
        onRemove={()=>onRemoveTransaction(transaction)}
        onBill={['purchase','transfer'].includes(transaction.kind)&&transaction.transferDirection!=='in'&&data.bills.some(bill=>bill.active!==false)?()=>onLinkBill(transaction):undefined}
      />}
      onStatements={onStatements}
      onBills={onBills}
      onEditBillPayment={onEditBillPayment}
      onUndoBillPayment={onUndoBillPayment}
      onAccounts={onAccounts}
    />
    <ChangeHistory data={data}/>
  </PageHead>
}
