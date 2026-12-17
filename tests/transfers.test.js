import test from 'node:test'
import assert from 'node:assert/strict'
import {
  normalizeTransferDirection,
  trackedTransferDestination,
  transferCounterpartyName,
  transferPrimaryAccountDelta,
  transferRecordFields,
  validateTransferSetup,
} from '../src/lib/transfers.js'

const accounts=[
  {id:'checking',name:'Checking',type:'checking'},
  {id:'reserve',name:'Reserve',type:'savings'},
  {id:'card',name:'Card',type:'credit'},
]

test('transfer helpers keep legacy records outbound and model incoming external sources explicitly',()=>{
  assert.equal(normalizeTransferDirection({}),'out')
  assert.equal(normalizeTransferDirection({transferDirection:'in'}),'in')
  assert.equal(transferPrimaryAccountDelta({transferDirection:'in'},25000),25000)
  assert.equal(transferPrimaryAccountDelta({},25000),-25000)
})

test('tracked destination and record fields are derived in one domain module',()=>{
  const form={accountId:'checking',toAccountId:'reserve',merchant:'',transferPurpose:'Account transfer'}
  const result=validateTransferSetup(accounts,accounts[0],form)
  assert.equal(result.destination.id,'reserve')
  assert.equal(trackedTransferDestination(accounts,form).id,'reserve')
  assert.equal(transferCounterpartyName(form,result.destination),'Reserve')
  assert.deepEqual(transferRecordFields(form,result.destination),{
    toAccountId:'reserve',
    transferPurpose:'Account transfer',
    transferDirection:'out',
  })
})

test('incoming external transfers have no tracked destination and retain the external counterparty',()=>{
  const form={accountId:'checking',merchant:'Savings',transferDirection:'in',transferPurpose:'Account transfer'}
  const result=validateTransferSetup(accounts,accounts[0],form)
  assert.equal(result.destination,null)
  assert.equal(transferCounterpartyName(form,result.destination),'Savings')
  assert.deepEqual(transferRecordFields(form,result.destination),{
    toAccountId:'',
    transferPurpose:'Account transfer',
    transferDirection:'in',
  })
})

test('transfer domain rejects ambiguous or unsafe shapes',()=>{
  assert.throws(()=>validateTransferSetup(accounts,accounts[0],{accountId:'checking',merchant:'Savings',toAccountId:'reserve',transferDirection:'in',transferPurpose:'Account transfer'}),/cannot also have a tracked destination/)
  assert.throws(()=>validateTransferSetup(accounts,accounts[0],{accountId:'checking',toAccountId:'card',transferPurpose:'Account transfer'}),/different cash account/)
  assert.throws(()=>validateTransferSetup(accounts,accounts[0],{accountId:'checking',merchant:'',transferDirection:'in',transferPurpose:'Account transfer'}),/untracked source/)
})
