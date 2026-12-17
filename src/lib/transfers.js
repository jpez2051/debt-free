import { TRANSFER_PURPOSES } from './categories.js'

export const normalizeTransferDirection=transfer=>transfer?.transferDirection==='in'?'in':'out'

export function trackedTransferDestination(accounts,transfer) {
  if(normalizeTransferDirection(transfer)!=='out'||!transfer?.toAccountId)return null
  return accounts.find(account=>account.id===transfer.toAccountId)||null
}

export function validateTransferSetup(accounts,account,form) {
  const direction=normalizeTransferDirection(form)
  const destination=trackedTransferDestination(accounts,form)
  if(direction==='in'&&form.toAccountId)throw new Error('An incoming transfer from an untracked account cannot also have a tracked destination. Choose the receiving account instead.')
  if(direction==='out'&&form.toAccountId&&!destination)throw new Error('Choose a valid tracked destination account or an outside destination.')
  if(destination&&(destination.type==='credit'||destination.id===account.id))throw new Error('Choose a different cash account as the transfer destination.')
  if(!destination&&!form.merchant?.trim())throw new Error(direction==='in'?'Enter the untracked source, such as Savings.':'Enter the outside destination, such as Acorns.')
  if(!TRANSFER_PURPOSES.includes(form.transferPurpose))throw new Error('Choose what this transfer is for.')
  return {direction,destination}
}

export const transferCounterpartyName=(form,destination)=>(destination?.name||form.merchant).trim()

export function transferRecordFields(form,destination) {
  return {
    toAccountId:destination?.id||'',
    transferPurpose:form.transferPurpose,
    transferDirection:normalizeTransferDirection(form),
  }
}

export const transferPrimaryAccountDelta=(entry,amountCents)=>normalizeTransferDirection(entry)==='in'?amountCents:-amountCents
