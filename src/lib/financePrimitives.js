// Money is calculated in integer cents; dates identifying obligations are local calendar dates.
export const cents = value => Math.round(Number(value || 0) * 100)
export const dollars = value => value / 100
export const localDate = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`

export function calendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false
  const date = new Date(`${value}T12:00:00`)
  return !Number.isNaN(date.getTime()) && localDate(date) === value
}

export function dueInMonth(year, month, day) {
  return localDate(new Date(year, month, Math.min(Math.max(Number(day)||1,1),new Date(year,month+1,0).getDate()),12))
}

export function nextBillDate(date, bill) {
  const current = new Date(`${date}T12:00:00`)
  const anchor = new Date(`${bill.recurrenceAnchorDate||bill.nextDueDate||date}T12:00:00`)
  const annual = bill.frequency === 'annual'
  return dueInMonth(
    current.getFullYear()+(annual?1:0),
    annual?anchor.getMonth():current.getMonth()+1,
    annual?anchor.getDate():bill.dueDay||current.getDate(),
  )
}

export const transactionDay = entry => entry.localDate || localDate(new Date(entry.date))
