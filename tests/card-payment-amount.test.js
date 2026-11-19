import test from 'node:test'
import assert from 'node:assert/strict'
import { cardPaymentMinimum, recordCardPayment, prepareData } from '../src/lib/finance.js'

const now = new Date(2026, 10, 19, 12)
const base = () => prepareData({
  financeVersion:1,
  accounts:[{id:'bank',name:'Checking',type:'checking',balance:1000},{id:'card',name:'Card',type:'credit',balance:800}],
  transactions:[], payments:[], bills:[],
  cardStatements:[{id:'statement',cardId:'card',dueDate:'2026-11-25',minimum:80}],
}, now)
const form = {bankId:'bank',cardId:'card',statementId:'statement',date:'2026-11-19',amountChoice:'minimum',amount:999}

test('minimum choice uses the statement and deducts only posted payments through the payment date', () => {
  const data=base()
  assert.equal(cardPaymentMinimum(data,form,now),80)
  const first=recordCardPayment(data,{...form,amountChoice:'other',amount:30},now)
  assert.equal(cardPaymentMinimum(first,form,now),50)
  const pending=recordCardPayment(first,{...form,amountChoice:'other',amount:20,status:'pending'},now)
  assert.equal(cardPaymentMinimum(pending,form,now),50)
  const paid=recordCardPayment(first,form,now)
  assert.equal(paid.payments[0].amount,50)
  assert.equal(paid.accounts[0].balance,920)
  assert.equal(paid.accounts[1].balance,720)
  assert.throws(()=>recordCardPayment(paid,form,now),/Other amount/)
  const extra=recordCardPayment(paid,{...form,amountChoice:'other',amount:100},now)
  assert.equal(extra.payments[0].amount,100)
  assert.equal(cardPaymentMinimum(first,{...form,date:'2026-11-18'},now),80)
})

test('unconfirmed, missing and superseded statements require Other amount, historical minimum preserves balances', () => {
  for(const patch of [{needsReview:true},{supersededBy:'new'}]){
    const data=base()
    Object.assign(data.cardStatements[0],patch)
    assert.equal(cardPaymentMinimum(data,form,now),null)
    assert.throws(()=>recordCardPayment(data,form,now),/confirmed statement/)
  }
  assert.equal(cardPaymentMinimum(base(),{...form,statementId:''},now),null)
  const data=base(),saved=recordCardPayment(data,{...form,historical:true},now)
  assert.deepEqual(saved.accounts,data.accounts)
  assert.equal(saved.payments[0].amount,80)
})
