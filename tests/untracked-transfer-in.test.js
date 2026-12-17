import test from 'node:test'
import assert from 'node:assert/strict'
import { validateData } from '../src/lib/backup.js'
import { activityEntries } from '../src/lib/activity.js'
import { clearPending } from '../src/lib/clearPending.js'
import { prepareData, removeLedgerTransaction, saveLedgerTransaction } from '../src/lib/finance.js'
import { isSavedOrInvestedTransfer } from '../src/lib/categories.js'

const now=new Date(2026,11,17,12)
const base=()=>prepareData({
  financeVersion:1,
  accounts:[{id:'checking',name:'Main Checking',type:'checking',balance:1000}],
  transactions:[],payments:[],bills:[],
},now)
const incoming={accountId:'checking',merchant:'Savings',amount:250,date:'2026-12-17',transferDirection:'in',transferPurpose:'Account transfer'}

test('untracked inbound transfer increases only the tracked destination and is not income, spending, or saved/invested',()=>{
  const data=base(),next=saveLedgerTransaction(data,incoming,'transfer',now),entry=next.transactions[0]
  assert.equal(next.accounts[0].balance,1250)
  assert.equal(entry.kind,'transfer')
  assert.equal(entry.transferDirection,'in')
  assert.equal(entry.toAccountId,'')
  assert.equal(entry.merchant,'Savings')
  assert.equal(isSavedOrInvestedTransfer(entry),false)
  assert.equal(next.transactions.filter(item=>item.kind==='income').length,0)
  assert.ok(validateData(next))
  const row=activityEntries(next).find(item=>item.entry.id===entry.id)
  assert.equal(row.detail,'Savings → Main Checking · Transfer in')
  const removed=removeLedgerTransaction(next,entry.id,now)
  assert.equal(removed.accounts[0].balance,1000)
})

test('pending inbound transfer changes no balance until cleared and keeps its original source',()=>{
  const pending=saveLedgerTransaction(base(),{...incoming,status:'pending'},'transfer',now)
  assert.equal(pending.accounts[0].balance,1000)
  const cleared=clearPending(pending,'transaction',pending.transactions[0].id,new Date(2026,11,18,12))
  assert.equal(cleared.accounts[0].balance,1250)
  assert.equal(cleared.transactions[0].merchant,'Savings')
  assert.equal(cleared.transactions[0].transferDirection,'in')
})

test('existing outbound transfers remain outbound and tracked transfers still move both balances',()=>{
  const original=base()
  const data=prepareData({...original,accounts:[...original.accounts,{id:'reserve',name:'Tracked Reserve',type:'savings',balance:500}]},now)
  const outside=saveLedgerTransaction(data,{accountId:'checking',merchant:'Brokerage',amount:100,date:'2026-12-17',transferPurpose:'Investment contribution'},'transfer',now)
  assert.equal(outside.accounts.find(a=>a.id==='checking').balance,900)
  assert.equal(outside.transactions[0].transferDirection,'out')
  assert.equal(isSavedOrInvestedTransfer(outside.transactions[0]),true)
  const tracked=saveLedgerTransaction(data,{accountId:'checking',toAccountId:'reserve',merchant:'',amount:100,date:'2026-12-17',transferPurpose:'Account transfer'},'transfer',now)
  assert.equal(tracked.accounts.find(a=>a.id==='checking').balance,900)
  assert.equal(tracked.accounts.find(a=>a.id==='reserve').balance,600)
})

test('invalid inbound shapes are rejected by saves and backup validation',()=>{
  assert.throws(()=>saveLedgerTransaction(base(),{...incoming,merchant:'',toAccountId:''},'transfer',now),/untracked source/)
  assert.throws(()=>saveLedgerTransaction(base(),{...incoming,toAccountId:'checking'},'transfer',now),/cannot also have a tracked destination/)
  const good=saveLedgerTransaction(base(),incoming,'transfer',now)
  assert.equal(validateData({...good,transactions:[{...good.transactions[0],transferDirection:'sideways'}]}),false)
  assert.equal(validateData({...good,transactions:[{...good.transactions[0],toAccountId:'checking'}]}),false)
})
