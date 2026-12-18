import { categorizeSpendingEntry } from './categories.js'
import { refundReportingParts } from './refundAllocation.js'
import { expandSplits } from './splitSpending.js'

export function netSpendingEntries(data) {
  const transactions=data.transactions
    .filter(transaction=>transaction.status!=='pending'&&(transaction.kind==='purchase'||transaction.kind==='refund'))
    .flatMap(transaction=>expandSplits({
      ...transaction,
      ...(transaction.kind==='refund'?{splits:refundReportingParts(data,transaction)}:{}),
      amount:transaction.kind==='refund'?-Number(transaction.amount):Number(transaction.amount),
    }).map(categorizeSpendingEntry))
  const bills=data.billPayments
    .filter(payment=>payment.status!=='pending')
    .map(payment=>categorizeSpendingEntry({
      ...payment,
      merchant:payment.billName,
      category:payment.category||'Other',
      subcategory:payment.subcategory||'',
      accountId:payment.bankId,
      kind:'purchase',
    }))
  return [...transactions,...bills]
}
