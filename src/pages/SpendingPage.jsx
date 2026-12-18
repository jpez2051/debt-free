import PeriodPicker from '../PeriodPicker.jsx'
import SpendingTrends from '../SpendingTrends.jsx'
import SpendingBreakdown from '../SpendingBreakdown.jsx'
import { Field } from '../FormControls.jsx'
import { PageHead, Panel, Stat } from '../UiPrimitives.jsx'

const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2})

export default function SpendingPage({data,reportPeriod,onReportPeriodChange,netSpend,savedInvested,spendingGroup,onSpendingGroupChange,spendingSort,onSpendingSortChange,spendingEntries,discretionary,allSpendingEntries}) {
  return <PageHead title="Spending" text="See category, merchant and account totals behind every dollar.">
    <PeriodPicker value={reportPeriod} onChange={onReportPeriodChange}/>
    <section className="stats spending-allocation-stats"><Stat label="Net spending" value={money.format(netSpend)} note="Expenses and recurring charges minus refunds"/><Stat label="Saved & invested" value={money.format(savedInvested)} note="Transfers excluded from spending totals"/></section>
    <section className="spending-controls" aria-label="Spending view controls">
      <Field label="Group by"><select value={spendingGroup} onChange={event=>onSpendingGroupChange(event.target.value)}><option value="category">Main category</option><option value="subcategory">Subcategory</option><option value="merchant">Merchant</option><option value="account">Account</option></select></Field>
      <Field label="Sort"><select value={spendingSort} onChange={event=>onSpendingSortChange(event.target.value)}><option value="total">Highest spend</option><option value="name">Name</option><option value="recent">Most recent</option></select></Field>
    </section>
    <section className="two-col spending-layout"><SpendingBreakdown purchases={spendingEntries} accounts={data.accounts} groupBy={spendingGroup} sortBy={spendingSort}/><Panel title="Flexible spending snapshot" kicker="SPENDING CONTEXT"><div className="big-number">{money.format(discretionary)}</div><p className="muted">Restaurants, fast food, snacks, shopping, subscriptions, entertainment and travel currently logged.</p><p className="muted">This is spending already logged, not an automatic savings target. Review the merchants before deciding whether any of it can change.</p></Panel></section>
    <SpendingTrends entries={allSpendingEntries} completedMonths={data.completedMonths||[]}/>
  </PageHead>
}
