import { TRANSFER_PURPOSES } from './categories.js'
import { calendarDate } from './finance.js'
import { validInstallmentPlan } from './installments.js'

const COLLECTIONS=['accounts','transactions','payments','bills','billPayments','creditScores','cardStatements','billCycles','adjustments','incomeSchedules']
const POSTING_STATUSES=['pending','cleared']
const BILL_CYCLE_STATUSES=['normal','skipped','waived']
const ACCOUNT_TYPES=['checking','savings','credit']
const TRANSACTION_KINDS=['income','purchase','transfer','refund']
const STATEMENT_VERIFICATIONS=['issuer-confirmed','estimated','unverified']
const PAYMENT_ASSIGNMENTS=['confirmed','unassigned','general','extra']
const INCOME_FREQUENCIES=['weekly','biweekly','semimonthly','monthly']
const RESERVE_MODES=['next-payday','month-end','custom']
const DEBT_PROGRESS_REASONS=['accounts-changed','balance-correction','activity-correction']

export const isFiniteNumber=value=>typeof value!=='boolean'&&value!==null&&value!==''&&Number.isFinite(Number(value))
export const isAmount=value=>isFiniteNumber(value)&&Number(value)>=0
export const isDate=value=>typeof value==='string'&&!Number.isNaN(new Date(value).getTime())

const hasValidDescription=item=>item.description===undefined||(typeof item.description==='string'&&item.description.length<=500)
const hasPostingStatus=item=>item.status===undefined||POSTING_STATUSES.includes(item.status)

export function validateCollectionShape(data) {
  if(!data||typeof data!=='object'||!['accounts','transactions','payments','bills'].every(key=>Array.isArray(data[key])))return false
  if(data.financeVersion!==undefined&&data.financeVersion!==1)return false
  for(const key of COLLECTIONS){
    if(data[key]!==undefined&&!Array.isArray(data[key]))return false
    const ids=new Set()
    for(const item of data[key]||[]){
      if(!item||typeof item.id!=='string'||!item.id||ids.has(item.id))return false
      ids.add(item.id)
    }
  }
  return true
}

export function validateAccountRecord(account) {
  if(account.openingDate&&!calendarDate(account.openingDate))return false
  if(account.openingBalance!==undefined&&!isFiniteNumber(account.openingBalance))return false
  if(!account.name||!isFiniteNumber(account.balance))return false
  if(account.type!==undefined&&!ACCOUNT_TYPES.includes(account.type))return false
  if(account.accent!==undefined&&!/^#[0-9a-f]{6}$/i.test(account.accent))return false
  if(['minimum','apr','limit'].some(key=>account[key]!==undefined&&!isAmount(account[key])))return false
  return true
}

function validateSplits(transaction) {
  if(transaction.splits===undefined)return true
  if(!Array.isArray(transaction.splits)||transaction.splits.length>20)return false
  if(transaction.splits.some(split=>!split||typeof split.category!=='string'||!split.category||!isAmount(split.amount)||Number(split.amount)<=0))return false
  if(transaction.splits.length&&Math.round(Number(transaction.amount)*100)!==transaction.splits.reduce((sum,split)=>sum+Math.round(Number(split.amount)*100),0))return false
  return true
}

export function validateTransactionRecord(transaction,data) {
  const account=id=>data.accounts.find(item=>item.id===id)
  const incomeSchedule=id=>(data.incomeSchedules||[]).find(item=>item.id===id)
  if(!hasPostingStatus(transaction)||!hasValidDescription(transaction)||!validateSplits(transaction))return false
  if(!account(transaction.accountId)||!isAmount(transaction.amount)||!isDate(transaction.date))return false
  if(transaction.kind!==undefined&&!TRANSACTION_KINDS.includes(transaction.kind))return false
  if(transaction.subcategory!==undefined&&typeof transaction.subcategory!=='string')return false
  if(transaction.toAccountId!==undefined&&transaction.toAccountId!==''&&(!account(transaction.toAccountId)||transaction.kind!=='transfer'||account(transaction.toAccountId).type==='credit'||transaction.toAccountId===transaction.accountId))return false
  if(transaction.transferPurpose!==undefined&&!TRANSFER_PURPOSES.includes(transaction.transferPurpose))return false
  if(transaction.transferDirection!==undefined&&!['in','out'].includes(transaction.transferDirection))return false
  if(transaction.kind!=='transfer'&&transaction.transferDirection!==undefined)return false
  if(transaction.kind==='transfer'&&transaction.transferDirection==='in'&&(Boolean(transaction.toAccountId)||!String(transaction.merchant||'').trim()))return false
  if(transaction.originalTransactionId&&!data.transactions.some(original=>original.id===transaction.originalTransactionId&&original.kind==='purchase'&&original.accountId===transaction.accountId))return false
  if(transaction.incomeScheduleId&&(!incomeSchedule(transaction.incomeScheduleId)||transaction.kind!=='income'||!calendarDate(transaction.scheduledIncomeDate)))return false
  return true
}

export function validatePaymentRecord(payment,data) {
  const account=id=>data.accounts.find(item=>item.id===id)
  if(!hasPostingStatus(payment))return false
  if(!account(payment.bankId)||!account(payment.cardId)||!isAmount(payment.amount)||!isDate(payment.date))return false
  if(account(payment.bankId)?.type==='credit')return false
  if(account(payment.cardId)?.type&&account(payment.cardId).type!=='credit')return false
  if(payment.statementId&&!(data.cardStatements||[]).some(statement=>statement.id===payment.statementId&&statement.cardId===payment.cardId))return false
  if(payment.assignmentStatus!==undefined&&(!PAYMENT_ASSIGNMENTS.includes(payment.assignmentStatus)||(payment.assignmentStatus==='confirmed'&&!payment.statementId)||(payment.assignmentStatus!=='confirmed'&&Boolean(payment.statementId))))return false
  return true
}

function validateScheduleHistory(history) {
  if(history===undefined)return true
  if(!Array.isArray(history))return false
  return !history.some(schedule=>!schedule||!calendarDate(schedule.anchorDate)||!calendarDate(schedule.effectiveDate)||!calendarDate(schedule.until)||schedule.until<=schedule.effectiveDate||!['monthly','annual'].includes(schedule.frequency)||!Number.isInteger(schedule.dueDay)||schedule.dueDay<1||schedule.dueDay>31||!isAmount(schedule.amount))
}

export function validateBillRecord(bill,data) {
  const account=id=>data.accounts.find(item=>item.id===id)
  if(['recurrenceAnchorDate','scheduleEffectiveDate'].some(key=>bill[key]!==undefined&&!calendarDate(bill[key])))return false
  if(!validateScheduleHistory(bill.scheduleHistory))return false
  if(bill.cancelFrom&&!calendarDate(bill.cancelFrom))return false
  if(bill.installmentPlan!==undefined&&!validInstallmentPlan(bill.installmentPlan))return false
  if(!bill.name||!isAmount(bill.amount))return false
  if(bill.accountId&&!account(bill.accountId))return false
  if(bill.frequency&&!['monthly','annual'].includes(bill.frequency))return false
  if(bill.subcategory!==undefined&&typeof bill.subcategory!=='string')return false
  return true
}

export function validateBillPaymentRecord(payment,data) {
  const account=id=>data.accounts.find(item=>item.id===id)
  const bill=id=>data.bills.find(item=>item.id===id)
  if(!hasPostingStatus(payment)||!hasValidDescription(payment))return false
  if(payment.installmentExtra!==undefined&&(payment.installmentExtra!==true||payment.cycleId))return false
  if(payment.includedInPlan!==undefined&&(typeof payment.includedInPlan!=='string'||!payment.includedInPlan))return false
  if(!account(payment.bankId)||!bill(payment.billId)||!isAmount(payment.amount)||!isDate(payment.date))return false
  if(payment.subcategory!==undefined&&typeof payment.subcategory!=='string')return false
  if(payment.cycleId&&!(data.billCycles||[]).some(cycle=>cycle.id===payment.cycleId&&cycle.billId===payment.billId))return false
  return true
}

export function validateCreditScoreRecord(score) {
  return isAmount(score.score)&&Number(score.score)>=250&&Number(score.score)<=900&&isDate(score.date)
}

export function validateCardStatementRecord(statement,data) {
  const account=id=>data.accounts.find(item=>item.id===id)
  if(!account(statement.cardId)||account(statement.cardId).type!=='credit'||!calendarDate(statement.dueDate)||!isAmount(statement.minimum))return false
  if(statement.closingDate!==undefined&&statement.closingDate!==''&&(!calendarDate(statement.closingDate)||statement.closingDate>=statement.dueDate))return false
  if(statement.verification!==undefined&&!STATEMENT_VERIFICATIONS.includes(statement.verification))return false
  if(statement.supersededBy&&!(data.cardStatements||[]).some(next=>next.id===statement.supersededBy&&next.cardId===statement.cardId&&next.dueDate>statement.dueDate))return false
  return true
}

export function validateBillCycleRecord(cycle,data) {
  const bill=id=>data.bills.find(item=>item.id===id)
  if(cycle.status!==undefined&&!BILL_CYCLE_STATUSES.includes(cycle.status))return false
  if(!bill(cycle.billId)||!calendarDate(cycle.dueDate)||!isAmount(cycle.expectedAmount))return false
  if(cycle.actualAmount!=null&&!isAmount(cycle.actualAmount))return false
  return true
}

export function validateAdjustmentRecord(adjustment,data) {
  const account=id=>data.accounts.find(item=>item.id===id)
  return Boolean(account(adjustment.accountId)&&isFiniteNumber(adjustment.before)&&isFiniteNumber(adjustment.after)&&isFiniteNumber(adjustment.delta)&&isDate(adjustment.date)&&adjustment.reason)
}

export function validateIncomeScheduleRecord(schedule,data) {
  const account=id=>data.accounts.find(item=>item.id===id)
  if(!schedule.name||!account(schedule.accountId)||account(schedule.accountId).type==='credit')return false
  if(!isAmount(schedule.amount)||Number(schedule.amount)<=0||!calendarDate(schedule.nextDate)||!INCOME_FREQUENCIES.includes(schedule.frequency))return false
  if(schedule.frequency==='semimonthly'&&(!Number.isInteger(Number(schedule.secondPayDay))||Number(schedule.secondPayDay)<1||Number(schedule.secondPayDay)>31))return false
  return true
}

export function validateDebtProgress(progress) {
  if(progress===undefined)return true
  if(!progress||progress.version!==1||!calendarDate(progress.date)||!isDate(progress.capturedAt)||!isAmount(progress.startingDebt))return false
  if(Math.abs(Number(progress.startingDebt)*100-Math.round(Number(progress.startingDebt)*100))>0.00001)return false
  if(!Array.isArray(progress.reasons)||new Set(progress.reasons).size!==progress.reasons.length)return false
  if(progress.reasons.some(reason=>!DEBT_PROGRESS_REASONS.includes(reason)))return false
  return true
}

export function validateCashPlan(cashPlan,data) {
  if(cashPlan===undefined)return true
  const account=id=>data.accounts.find(item=>item.id===id)
  if(!cashPlan||typeof cashPlan!=='object'||!calendarDate(`${cashPlan.month}-01`)||!isAmount(cashPlan.buffer)||!isAmount(cashPlan.essentialsRemaining))return false
  if(cashPlan.reserveMode!==undefined){
    if(!RESERVE_MODES.includes(cashPlan.reserveMode)||!calendarDate(cashPlan.reserveEnd)||!account(cashPlan.accountId)||account(cashPlan.accountId).type!=='checking'||!cashPlan.cardFunding)return false
    if(Object.entries(cashPlan.cardFunding).some(([cardId,bankId])=>account(cardId)?.type!=='credit'||account(bankId)?.type!=='checking'))return false
  }
  return true
}

export function validateWorkspaceMetadata(data) {
  if(data.extra!==undefined&&!isAmount(data.extra))return false
  if(data.rollFreedMinimums!==undefined&&typeof data.rollFreedMinimums!=='boolean')return false
  if(!validateCashPlan(data.cashPlan,data))return false
  if(data.dataHealthAcknowledgements!==undefined&&(!Array.isArray(data.dataHealthAcknowledgements)||data.dataHealthAcknowledgements.some(value=>typeof value!=='string'||!value)||new Set(data.dataHealthAcknowledgements).size!==data.dataHealthAcknowledgements.length))return false
  if(data.completedMonths!==undefined&&(!Array.isArray(data.completedMonths)||data.completedMonths.some(value=>typeof value!=='string'||!calendarDate(`${value}-01`))||new Set(data.completedMonths).size!==data.completedMonths.length))return false
  if(data.repairHistory!==undefined&&!Array.isArray(data.repairHistory))return false
  if(data.changeHistory!==undefined&&(!Array.isArray(data.changeHistory)||data.changeHistory.some(entry=>!entry.id||!isDate(entry.date)||typeof entry.label!=='string'||!Array.isArray(entry.balances)||entry.balances.some(balance=>!isFiniteNumber(balance.before)||!isFiniteNumber(balance.after)||!isFiniteNumber(balance.delta))||!Array.isArray(entry.records))))return false
  return true
}

export function validateWorkspaceData(data) {
  if(!validateCollectionShape(data))return false
  if(!data.accounts.every(validateAccountRecord))return false
  if(!data.transactions.every(transaction=>validateTransactionRecord(transaction,data)))return false
  if(!data.payments.every(payment=>validatePaymentRecord(payment,data)))return false
  if(!data.bills.every(bill=>validateBillRecord(bill,data)))return false
  if(!(data.billPayments||[]).every(payment=>validateBillPaymentRecord(payment,data)))return false
  if(!(data.creditScores||[]).every(validateCreditScoreRecord))return false
  if(!(data.cardStatements||[]).every(statement=>validateCardStatementRecord(statement,data)))return false
  if(!(data.billCycles||[]).every(cycle=>validateBillCycleRecord(cycle,data)))return false
  if(new Set((data.billCycles||[]).map(cycle=>`${cycle.billId}|${cycle.dueDate}`)).size!==(data.billCycles||[]).length)return false
  if(!(data.adjustments||[]).every(adjustment=>validateAdjustmentRecord(adjustment,data)))return false
  if(!(data.incomeSchedules||[]).every(schedule=>validateIncomeScheduleRecord(schedule,data)))return false
  if(!validateDebtProgress(data.debtProgress))return false
  return validateWorkspaceMetadata(data)
}
