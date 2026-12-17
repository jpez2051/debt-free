import { TRANSFER_PURPOSES } from './lib/categories.js'
import { DateInput, Field } from './FormControls.jsx'

const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2})
const dateValue=(now=new Date())=>`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`

export default function TransferForm({form,setForm,cashAccounts}) {
  const account=id=>cashAccounts.find(item=>item.id===id)
  const direction=form.transferDirection||'out'
  const setDirection=next=>{
    setForm({
      ...form,
      transferDirection:next,
      toAccountId:'',
      merchant:'',
      transferPurpose:next==='in'?'Account transfer':'Other transfer',
      accountId:next==='in'?(cashAccounts.find(item=>item.type==='checking')?.id||cashAccounts[0]?.id||''):(form.accountId||cashAccounts.find(item=>item.type==='checking')?.id||cashAccounts[0]?.id||''),
    })
  }

  return <>
    <Field label="Direction">
      <select value={direction} onChange={event=>setDirection(event.target.value)}>
        <option value="out">Money going out</option>
        <option value="in">Money coming in from an untracked account</option>
      </select>
    </Field>
    <Field label="Date">
      <DateInput value={form.date||dateValue()} onChange={event=>setForm({...form,date:event.target.value})}/>
    </Field>
    {direction==='in'?<>
      <Field label="Transfer from (untracked)">
        <input required placeholder="Savings" value={form.merchant||''} onChange={event=>setForm({...form,merchant:event.target.value})}/>
      </Field>
      <Field label="Transfer to">
        <select required value={form.accountId||''} onChange={event=>setForm({...form,accountId:event.target.value})}>
          <option value="">Choose receiving account</option>
          {cashAccounts.map(item=><option value={item.id} key={item.id}>{item.name} — {money.format(item.balance)}</option>)}
        </select>
      </Field>
    </>:<>
      <Field label="Transfer from">
        <select required value={form.accountId||''} onChange={event=>{
          const same=event.target.value===form.toAccountId
          setForm({...form,accountId:event.target.value,toAccountId:same?'':form.toAccountId,merchant:same?'':form.merchant,transferPurpose:same?'Other transfer':form.transferPurpose})
        }}>
          <option value="">Choose account</option>
          {cashAccounts.map(item=><option value={item.id} key={item.id}>{item.name} — {money.format(item.balance)}</option>)}
        </select>
      </Field>
      <Field label="Transfer to">
        <select value={form.toAccountId||''} onChange={event=>{
          const destination=account(event.target.value)
          setForm({...form,toAccountId:event.target.value,merchant:destination?.name||'',transferPurpose:destination?.type==='savings'?'Savings contribution':destination?'Account transfer':'Other transfer'})
        }}>
          <option value="">Outside tracked accounts (for example Acorns)</option>
          {cashAccounts.filter(item=>item.id!==form.accountId).map(item=><option value={item.id} key={item.id}>{item.name} — {money.format(item.balance)}</option>)}
        </select>
      </Field>
      {!form.toAccountId&&<Field label="Outside destination">
        <input required placeholder="Acorns" value={form.merchant||''} onChange={event=>setForm({...form,merchant:event.target.value})}/>
      </Field>}
      <Field label="Purpose">
        <select required value={form.transferPurpose||'Other transfer'} onChange={event=>setForm({...form,transferPurpose:event.target.value})}>
          {TRANSFER_PURPOSES.map(purpose=><option key={purpose}>{purpose}</option>)}
        </select>
      </Field>
    </>}
    <Field label="Transfer amount">
      <input required type="number" inputMode="decimal" step=".01" min=".01" value={form.amount||''} onChange={event=>setForm({...form,amount:event.target.value})}/>
    </Field>
    <p className="modal-note transfer-note">{direction==='in'
      ?'Only the receiving tracked balance changes. This is a transfer, not income or spending; the source balance is not tracked.'
      :'Tracked-account transfers update both balances. Savings and investment contributions are reported separately; no transfer counts as spending.'}</p>
  </>
}
