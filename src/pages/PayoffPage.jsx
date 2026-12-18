import { ArrowDown, ArrowUp, Check } from 'lucide-react'
import PayoffExtraEditor from '../PayoffExtraEditor.jsx'
import TemporaryBoost from '../TemporaryBoost.jsx'
import { PageHead, Panel, Row } from '../UiPrimitives.jsx'

const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2})
const money2=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'})

export default function PayoffPage({data,budget,plan,alt,payoffDate,onChoose,onUpdate,onSetExtra,scenarioBoost,scenarioMonths,onScenarioBoostChange,onScenarioMonthsChange}) {
  return <>
    <PageHead title="Payoff Plan" text="Test how extra monthly payments change your finish line."/>
    <section className="two-col">
      <Panel title="Choose your method" kicker="STRATEGY">
        <button className={data.strategy==='avalanche'?'choice active':'choice'} onClick={()=>onChoose('avalanche')}><ArrowDown size={16}/> Avalanche <span>Highest APR first</span>{data.strategy==='avalanche'&&<Check size={16}/>}</button>
        <button className={data.strategy==='snowball'?'choice active':'choice'} onClick={()=>onChoose('snowball')}><ArrowUp size={16}/> Snowball <span>Smallest balance first</span>{data.strategy==='snowball'&&<Check size={16}/>}</button>
        <PayoffExtraEditor value={data.extra} onSave={onSetExtra}/>
        <label className="rollover-choice"><input type="checkbox" checked={data.rollFreedMinimums===true} onChange={event=>onUpdate({...data,rollFreedMinimums:event.target.checked})}/> Keep paying {money2.format(budget.freedMinimums)} from zero-balance card minimums toward other cards</label>
        <p className="muted">Optional. Leave this off unless you plan to make those payments each month.</p>
      </Panel>
      <Panel title="Projection" kicker="FINISH LINE">
        <p className="muted">Estimate uses {money2.format(budget.monthlyBudget)} per month: current minimums, {money2.format(data.extra)} chosen extra{data.rollFreedMinimums?', plus '+money2.format(budget.freedMinimums)+' rolled from zero-balance cards':''}. It assumes no new charges or fees. Monthly interest is approximate; your issuer may calculate it differently.</p>
        {!plan.paidOff&&<p role="status">No payoff date under this payment plan. The modeled budget does not eliminate the debt within the 100-year simulation limit. Increase payments or correct the minimums/APRs. This is not a valid payoff forecast.</p>}
        <div className="big-number">{payoffDate?payoffDate.toLocaleDateString('en-US',{month:'long',year:'numeric'}):'—'}</div>
        <Row left="Months remaining" right={plan.paidOff?String(plan.months):'No payoff'}/>
        <Row left="Projected interest" right={plan.paidOff?money.format(plan.interest):'No valid payoff forecast'}/>
        <Row left={'Compared with '+(data.strategy==='avalanche'?'Snowball':'Avalanche')} right={plan.paidOff&&alt.paidOff?money.format(Math.abs(plan.interest-alt.interest))+' '+(plan.interest<=alt.interest?'less':'more')+' modeled interest':'Not comparable'}/>
      </Panel>
    </section>
    <TemporaryBoost budget={budget} strategy={data.strategy} baseline={plan} amount={scenarioBoost} months={scenarioMonths} onAmountChange={onScenarioBoostChange} onMonthsChange={onScenarioMonthsChange}/>
  </>
}
