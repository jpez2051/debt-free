import CreditScoreTracker from '../CreditScoreTracker.jsx'
import DataHealth from '../DataHealth.jsx'
import PeriodPicker from '../PeriodPicker.jsx'
import { Insight, PageHead } from '../UiPrimitives.jsx'

const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2})

export default function InsightsPage({data,reportPeriod,onReportPeriodChange,cashMonthLabel,safeToSpend,top,monthlyBills,discretionary,creditScores,onSaveCreditScore,onRemoveCreditScore,update,onReviewSpending}) {
  return <>
    <PageHead title="Insights" text="Cash flow context makes recommendations more useful than generic budgeting advice.">
      <div className="sub-actions insight-health-jump"><button className="secondary" type="button" aria-controls="data-health" onClick={()=>document.getElementById('data-health')?.scrollIntoView({behavior:'smooth',block:'start'})}>View Data Health</button></div>
      <PeriodPicker value={reportPeriod} onChange={onReportPeriodChange}/>
      <div className="insight-grid">
        <Insight text={'Checking after known dues through '+cashMonthLabel+' is '+money.format(safeToSpend)+'. Savings, unlogged spending and later due dates are excluded.'}/>
        <Insight label="Spending leader" tone="spending" text={top?top.name+' is currently your largest spending category at '+money.format(top.total)+'.':'Add spending history to unlock category trends.'}/>
        <Insight text={data.bills.length?data.bills.filter(bill=>bill.active!==false).length+' recurring obligation(s) total '+money.format(monthlyBills)+' per month.':'Add recurring bills so Debt Free can distinguish available cash from committed cash.'}/>
        <Insight text={discretionary?money.format(discretionary)+' of flexible spending is logged for this period. Review categories and merchants before setting a reduction target.':'Once discretionary expenses are logged, Debt Free can quantify payoff opportunities.'}/>
      </div>
    </PageHead>
    <button type="button" className="secondary" onClick={onReviewSpending}>Review spending by merchant and account</button>
    <p className="muted">Logged patterns are not a complete financial diagnosis. Check Data Health and mark complete months before relying on comparisons.</p>
    <CreditScoreTracker entries={creditScores} onSave={onSaveCreditScore} onRemove={onRemoveCreditScore}/>
    <DataHealth data={data} update={update}/>
  </>
}
