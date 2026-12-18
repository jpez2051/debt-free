import { scheduledBillDate } from './installments.js'
import { calendarDate, cents, dollars, localDate, transactionDay } from './financePrimitives.js'

const sum = entries => dollars(entries.reduce((total,payment)=>total+cents(payment.amount),0))
const posted = (payment, now) => payment.status!=='pending'&&transactionDay(payment)<=localDate(now)

export function statementCycleMismatch(statement,payments) {
  if(!statement||!calendarDate(statement.dueDate))return ''
  return payments.filter(payment=>payment.assignmentStatus==='confirmed'&&payment.statementId===statement.id&&payment.cardId===statement.cardId)
    .map(payment=>payment.cycleDueDateBefore)
    .find(due=>calendarDate(due)&&due.slice(0,7)!==statement.dueDate.slice(0,7)&&statement.id.endsWith(`-${due}`))||''
}

export function statementTotals(statement,payments,now=new Date()) {
  const oldDue=statementCycleMismatch(statement,payments)
  const actualPaid=sum(payments.filter(payment=>payment.assignmentStatus==='confirmed'&&payment.statementId===statement.id&&payment.cardId===statement.cardId&&posted(payment,now)&&(!oldDue||payment.cycleDueDateBefore!==oldDue)))
  return {
    required:statement.minimum,
    actualPaid,
    paid:Math.min(statement.minimum,actualPaid),
    remaining:dollars(Math.max(0,cents(statement.minimum)-cents(actualPaid))),
  }
}

export function cycleTotals(cycle,payments,now=new Date()) {
  const required=cycle.actualAmount??cycle.expectedAmount
  const actualPaid=sum(payments.filter(payment=>!payment.installmentExtra&&payment.cycleId===cycle.id&&posted(payment,now)))
  return {
    required,
    actualPaid,
    paid:actualPaid,
    remaining:['skipped','waived'].includes(cycle.status)?0:dollars(Math.max(0,cents(required)-cents(actualPaid))),
  }
}

export function trackedObligations(data,now=new Date()) {
  const today=localDate(now)
  const find=id=>data.accounts.find(account=>account.id===id)
  const cards=data.cardStatements
    .filter(statement=>!statement.supersededBy)
    .map(statement=>{
      const totals=statementTotals(statement,data.payments,now)
      return {...statement,...totals,statementId:statement.id,id:`card-${statement.id}`,kind:'card',name:`${find(statement.cardId)?.name||'Card'} minimum`,dueDate:new Date(`${statement.dueDate}T12:00:00`),dateKey:statement.dueDate}
    })
    .filter(statement=>statement.remaining>0||statement.dateKey>=today||statement.needsReview)
  const bills=data.billCycles
    .filter(cycle=>{
      const bill=data.bills.find(item=>item.id===cycle.billId)
      return !bill||(!bill.installmentPlan?.paidOff&&(scheduledBillDate(bill,cycle.dueDate)||cycle.actualAmount!=null||data.billPayments.some(payment=>payment.cycleId===cycle.id)))
    })
    .map(cycle=>{
      const bill=data.bills.find(item=>item.id===cycle.billId)
      return {...cycle,...cycleTotals(cycle,data.billPayments,now),cycleId:cycle.id,id:`bill-${cycle.id}`,kind:'bill',name:bill?.name||'Bill',active:bill?.active!==false,fundingType:find(bill?.accountId)?.type||'unassigned',accountName:find(bill?.accountId)?.name||'Unassigned',dueDate:new Date(`${cycle.dueDate}T12:00:00`),dateKey:cycle.dueDate}
    })
    .filter(cycle=>(cycle.active||cycle.dateKey<=today)&&(cycle.remaining>0||cycle.dateKey>=today||cycle.needsReview))
  return [...cards,...bills].sort((a,b)=>a.dateKey.localeCompare(b.dateKey)||a.name.localeCompare(b.name))
}

export function billDisplayCycle(data,bill,now=new Date()) {
  if(bill.installmentPlan?.paidOff)return undefined
  const today=localDate(now)
  const cycles=(data.billCycles||[]).filter(cycle=>cycle.billId===bill.id&&(scheduledBillDate(bill,cycle.dueDate)||cycle.actualAmount!=null||(data.billPayments||[]).some(payment=>payment.cycleId===cycle.id)))
  const totals=cycle=>cycleTotals(cycle,data.billPayments||[],now)
  const overdue=cycles.filter(cycle=>cycle.dueDate<today&&totals(cycle).remaining>0).sort((a,b)=>a.dueDate.localeCompare(b.dueDate))[0]
  if(overdue)return overdue
  if(bill.frequency==='monthly'){
    const currentMonth=today.slice(0,7)
    const current=cycles.filter(cycle=>cycle.dueDate.startsWith(currentMonth)).sort((a,b)=>a.dueDate.localeCompare(b.dueDate))[0]
    if(current)return current
  }
  return cycles.filter(cycle=>cycle.dueDate>=today&&totals(cycle).remaining>0).sort((a,b)=>a.dueDate.localeCompare(b.dueDate))[0]
}

export function cashAfterObligations(data,now=new Date(),throughDate='') {
  const obligations=trackedObligations(data,now)
  const cash=data.accounts.filter(account=>account.type!=='credit').reduce((total,account)=>total+cents(account.balance),0)
  const reserved=obligations
    .filter(obligation=>(!throughDate||obligation.dateKey<=throughDate)&&(obligation.kind==='card'||obligation.fundingType!=='credit'))
    .reduce((total,obligation)=>total+cents(obligation.remaining),0)
  return dollars(cash-reserved)
}

export function cashThroughMonthEnd(data,now=new Date()) {
  const monthEnd=localDate(new Date(now.getFullYear(),now.getMonth()+1,0,12))
  return cashAfterObligations(data,now,monthEnd)
}
