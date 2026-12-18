import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

test('v0.6.0 starts new browsers empty and keeps reporting state in the app',async()=>{
  const app=await readFile(new URL('../src/App.jsx',import.meta.url),'utf8')
  assert.match(app,/accounts:\[\]/)
  assert.match(app,/transactions:\[\]/)
  assert.match(app,/\[reportPeriod,setReportPeriod\]=useState\('month'\)/)
  assert.match(app,/filterByReportingPeriod\(data\.transactions\.filter\(t=>t.status!=='pending'\),reportPeriod\)/)
  const modal=await readFile(new URL('../src/Modal.jsx',import.meta.url),'utf8')
  assert.match(modal,/role="dialog" aria-modal="true"/)
  assert.match(modal,/aria-label="Close dialog"/)
})

test('the direct source exposes reporting controls and first-account onboarding',async()=>{
  const app=await readFile(new URL('../src/App.jsx',import.meta.url),'utf8')
  const dashboard=await readFile(new URL('../src/DashboardDetails.jsx',import.meta.url),'utf8')
  const spending=await readFile(new URL('../src/pages/SpendingPage.jsx',import.meta.url),'utf8')
  const insights=await readFile(new URL('../src/pages/InsightsPage.jsx',import.meta.url),'utf8')
  assert.match(app,/START WITH REAL DATA/)
  assert.ok(((app.match(/<PeriodPicker/g)||[]).length+(dashboard.match(/<PeriodPicker/g)||[]).length+(spending.match(/<PeriodPicker/g)||[]).length+(insights.match(/<PeriodPicker/g)||[]).length)>=3)
})
