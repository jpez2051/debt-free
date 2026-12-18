import AccountTiles from '../AccountTiles.jsx'
import { PageHead } from '../UiPrimitives.jsx'

const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'})

export default function AccountsPage({data,cardDebt,cardCredits,onAdd,onEdit,onRemove,onReconcile}) {
  return <PageHead title="Accounts" text="Your recorded bank and credit-card balances. Check them against your provider." action="Add account" onClick={onAdd}>
    {cardCredits>0&&<p className="muted">You owe {money.format(cardDebt)} across cards and have {money.format(cardCredits)} in separate card credits. A credit does not repay another card or increase checking cash.</p>}
    <AccountTiles data={data} accounts={data.accounts} onEdit={onEdit} onRemove={onRemove} onReconcile={onReconcile}/>
  </PageHead>
}
