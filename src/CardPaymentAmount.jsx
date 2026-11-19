import { cardPaymentMinimum } from './lib/finance.js'

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export default function CardPaymentAmount({ data, form, onChange }) {
  const minimum = cardPaymentMinimum(data, form)
  const useMinimum = form.amountChoice === 'minimum'
  const pending = data.payments.some(payment => payment.statementId === form.statementId && payment.status === 'pending')
  return <div className="bill-record-form">
    <label>Payment amount
      <select value={useMinimum ? 'minimum' : 'other'} onChange={event => onChange({ ...form, amountChoice:event.target.value })}>
        <option value="minimum" disabled={minimum === null || minimum === 0}>Minimum due{minimum === null ? ' — select a confirmed statement' : ` — ${money.format(minimum)} remaining`}</option>
        <option value="other">Other amount</option>
      </select>
    </label>
    {pending && <p role="status">This statement has a pending payment. Check what you already scheduled before recording another. The minimum shown includes posted payments only.</p>}
    {useMinimum ? <>
      <p role="status">{minimum === null ? 'Select a confirmed statement to use its minimum.' : minimum === 0 ? 'This minimum is already met. Choose Other amount for an additional payment.' : `Payment amount ${money.format(minimum)}. Recorded partial payments through the selected payment date are deducted.`}</p>
      <input aria-label="Minimum payment amount" required type="number" min=".01" step=".01" readOnly value={minimum ?? ''} />
    </> : <label>Other payment amount<input required type="number" inputMode="decimal" min=".01" step=".01" value={form.amount ?? ''} onChange={event => onChange({ ...form, amount:event.target.value })} /></label>}
  </div>
}
