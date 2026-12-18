import test from 'node:test'
import assert from 'node:assert/strict'
import { prepareData } from '../src/lib/finance.js'
import { validateData } from '../src/lib/backup.js'
import {
  validateAccountRecord,
  validateBillRecord,
  validateCardStatementRecord,
  validateTransactionRecord,
  validateWorkspaceData,
} from '../src/lib/dataValidation.js'

const now=new Date(2026,11,17,12)
const base=()=>prepareData({
  financeVersion:1,
  accounts:[
    {id:'checking',name:'Checking',type:'checking',balance:1000},
    {id:'card',name:'Card',type:'credit',balance:500},
  ],
  transactions:[],payments:[],bills:[],billPayments:[],creditScores:[],cardStatements:[],billCycles:[],adjustments:[],incomeSchedules:[],
},now)

test('named validators preserve the backup validator contract',()=>{
  const data=base()
  assert.equal(validateWorkspaceData(data),true)
  assert.equal(validateData(data),true)
  assert.equal(validateAccountRecord(data.accounts[0]),true)
  assert.equal(validateAccountRecord({...data.accounts[0],balance:'not money'}),false)
})

test('transaction validation keeps transfer and linkage invariants explicit',()=>{
  const data=base()
  const transfer={id:'transfer',kind:'transfer',accountId:'checking',merchant:'Savings',amount:100,date:'2026-12-17',transferDirection:'in',transferPurpose:'Account transfer',toAccountId:''}
  assert.equal(validateTransactionRecord(transfer,data),true)
  assert.equal(validateTransactionRecord({...transfer,toAccountId:'card'},data),false)
  assert.equal(validateTransactionRecord({...transfer,merchant:''},data),false)
})

test('bill and statement validators reject broken references without mutating data',()=>{
  const data=base()
  const bill={id:'bill',name:'Rent',amount:1000,accountId:'checking',frequency:'monthly'}
  assert.equal(validateBillRecord(bill,data),true)
  assert.equal(validateBillRecord({...bill,accountId:'missing'},data),false)
  const statement={id:'statement',cardId:'card',dueDate:'2026-12-25',minimum:50}
  data.cardStatements=[statement]
  assert.equal(validateCardStatementRecord(statement,data),true)
  assert.equal(validateCardStatementRecord({...statement,cardId:'checking'},data),false)
})
