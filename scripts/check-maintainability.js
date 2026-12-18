import { readFile, readdir } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root=fileURLToPath(new URL('../',import.meta.url))
const budgets={
  'src/App.jsx':47000,
  'src/pages/ActivityPage.jsx':4600,
  'src/pages/AccountsPage.jsx':1000,
  'src/pages/DebtsPage.jsx':4500,
  'src/pages/PayoffPage.jsx':3600,
  'src/pages/SpendingPage.jsx':2800,
  'src/pages/InsightsPage.jsx':2800,
  'src/SpendingBreakdown.jsx':2700,
  'src/lib/finance.js':33000,
  'src/lib/financePrimitives.js':1500,
  'src/lib/obligationAccounting.js':5500,
  'src/lib/spendingLedger.js':1300,
  'src/lib/backup.js':500,
  'src/lib/dataValidation.js':14500,
  'src/DashboardDetails.jsx':4500,
  'src/UiPrimitives.jsx':2500,
  'src/BillsPage.jsx':13500,
  'src/ReliabilityCenter.jsx':15500,
}
const genericMax=25000
const sourceExtensions=new Set(['.js','.jsx'])

async function walk(dir){
  const entries=await readdir(dir,{withFileTypes:true})
  const files=[]
  for(const entry of entries){
    const path=join(dir,entry.name)
    if(entry.isDirectory())files.push(...await walk(path))
    else files.push(path)
  }
  return files
}

const srcPath=fileURLToPath(new URL('../src/',import.meta.url))
const srcFiles=await walk(srcPath)
let failed=false
for(const file of srcFiles){
  const rel=relative(root,file).replaceAll('\\','/')
  const extension=file.slice(file.lastIndexOf('.'))
  if(!sourceExtensions.has(extension))continue
  const content=await readFile(file,'utf8')
  const limit=budgets[rel]??genericMax
  console.log(`${rel}: ${content.length}/${limit} chars`)
  if(content.length>limit){
    console.error(`Maintainability budget exceeded: ${rel} is ${content.length} characters; limit is ${limit}.`)
    failed=true
  }
}
if(failed)process.exit(1)
console.log('Maintainability budgets passed.')
