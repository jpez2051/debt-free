import PeriodPicker from './PeriodPicker.jsx'
import { Insight, Panel, Row, Stat } from './UiPrimitives.jsx'

const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2})
const money2=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'})

function FlowBars({rows}) {
  const max=Math.max(1,...rows.map(row=>row[1]))
  return <div className="flow-bars">{rows.map(([label,value])=>
    <div key={label} className="flow-row">
      <div><span>{label}</span><b>{money.format(value)}</b></div>
      <div className="flow-track"><i style={{width:`${Math.max(value?5:0,value/max*100)}%`}}/></div>
    </div>
  )}</div>
}

export default function DashboardDetails({
  reportPeriod,onReportPeriodChange,cash,cashAccountCount,cardDebt,utilization,cardCredits,
  income,incomeCount,monthlyCashBills,minimums,transferIn,savedInvested,otherTransferred,
  spend,paid,billsPaid,cardsCount,payoffDate,plan,monthlyDebtPlan,safeToSpend,hasAccounts,top,
}) {
  return <details className="dashboard-details">
    <summary>Reporting, payoff progress &amp; highlights</summary>
    <p className="muted">The period below changes income and activity reporting, not current balances or monthly commitments.</p>
    <PeriodPicker value={reportPeriod} onChange={onReportPeriodChange}/>
    <section className="stats four">
      <Stat label="Cash accounts total" value={money.format(cash)} note={`${cashAccountCount} checking and savings account(s)`}/>
      <Stat label="Card debt" value={money.format(cardDebt)} note={`${utilization}% overall utilization${cardCredits?` · ${money2.format(cardCredits)} in separate card credits`:''}`}/>
      <Stat label="Income logged" value={money.format(income)} note={`${incomeCount} deposit(s)`}/>
      <Stat label="Monthly cash commitments" value={money.format(monthlyCashBills+minimums)} note={`${money.format(monthlyCashBills)} checking-funded bills + ${money.format(minimums)} active card minimums`}/>
    </section>
    <section className="two-col">
      <Panel title="Money flow" kicker="MONEY FLOW">
        <FlowBars rows={[
          ['Income',income],
          ['Transfers in',transferIn],
          ['Saved & invested',savedInvested],
          ['Other transfers out',otherTransferred],
          ['Expenses',spend],
          ['Card payments',paid],
          ['Bills/charges logged',billsPaid],
        ]}/>
      </Panel>
      <Panel title="Debt freedom" kicker="FINISH LINE">
        <div className="big-number">{cardsCount&&payoffDate?payoffDate.toLocaleDateString('en-US',{month:'long',year:'numeric'}):'—'}</div>
        <Row left="Months remaining" right={cardsCount?(plan.paidOff?String(plan.months):'No payoff under this plan'):'—'}/>
        <Row left="Projected interest" right={cardsCount&&plan.paidOff?money.format(plan.interest):'—'}/>
        <Row left="Monthly debt plan" right={cardsCount?money.format(monthlyDebtPlan):'—'}/>
      </Panel>
    </section>
    <section className="dashboard-highlights">
      <Panel className="assistant-pulse" title="Highlights" kicker="WHAT MATTERS NOW">
        <Insight label="Cash position" tone={safeToSpend<0?'warning':'cash'} text={!hasAccounts?'Add an account to calculate your real cash position.':safeToSpend<0?`Your checking balance after known dues is ${money.format(Math.abs(safeToSpend))} short of obligations due this month or overdue.`:safeToSpend<500?'Checking after known dues is below $500; check essentials before paying extra.':'Checking covers tracked obligations due through month-end; this excludes unlogged spending.'}/>
        <Insight label="Card usage" tone="utilization" text={utilization>50?`Overall card utilization is ${utilization}%. Reducing balances could improve both flexibility and payoff speed.`:`Overall card utilization is ${utilization}%.`}/>
        <Insight label="Spending leader" tone="spending" text={top?`${top.name} is your largest logged spending category at ${money.format(top.total)}.`:'Add expenses to unlock category-specific insights.'}/>
      </Panel>
    </section>
  </details>
}
