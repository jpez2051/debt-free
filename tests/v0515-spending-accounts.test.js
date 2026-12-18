import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

test('v0.5.15 adds account-aware spending breakdowns',async()=>{
  const page=await readFile(new URL('../src/pages/SpendingPage.jsx',import.meta.url),'utf8')
  const breakdown=await readFile(new URL('../src/SpendingBreakdown.jsx',import.meta.url),'utf8')
  assert.match(page,/value="account">Account/)
  assert.match(page,/SpendingBreakdown purchases=\{spendingEntries\} accounts=\{data\.accounts\}/)
  assert.match(breakdown,/accountNames\[transaction\.accountId\]\|\|'Unknown account'/)
  assert.match(breakdown,/subcategory\+' · '\+merchant\+' · '\+account/)
  assert.match(breakdown,/category\+' · '\+subcategory\+' · '\+account/)
  assert.match(breakdown,/category\+' · '\+subcategory\+' · '\+merchant/)
})
