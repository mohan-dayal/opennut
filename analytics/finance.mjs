import {readFileSync} from 'node:fs'
const ledger=JSON.parse(readFileSync('website/data/ledger.json'))
const rate=3.6725
const format=n=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const aed=n=>'AED '+format(n/100)
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const total=rows=>rows.reduce((n,row)=>n+row.minor,0)
const expenses=ledger.filter(r=>r.type==='expense')
const budget=ledger.find(r=>r.type==='personal_budget')
const cost=total(expenses)
const allocation=Math.round(budget.minor*rate)
const income=ledger.filter(r=>r.type==='income')
if (budget.currency!=='USD'||!allocation||expenses.some(r=>r.currency!=='AED')||
    ledger.some(r=>!Number.isSafeInteger(r.minor)||r.minor<0)) throw Error('Check amounts and currencies before publishing charts')

function chart(rows,caption){
  const max=Math.max(1,...rows.map(([,amount])=>amount))
  const bars=rows.map(([name,amount])=>`<div>${escape(name)} <strong>${aed(amount)}</strong>
<svg viewBox="0 0 500 10" aria-hidden="true"><rect width="500" height="10" fill="#eee"/><rect width="${500*amount/max}" height="10"/></svg></div>`)
  return '<figure class="bars">'+bars.join('')+'<figcaption>'+caption+'</figcaption></figure>'
}
export function funding(level=3){
  return `<h${level}>Personal budget and expenses</h${level}>
<p>Amal has set aside <strong>US$${format(budget.minor/100)}</strong> personally. This amount is a planning budget. OpenNut has received no transfer of these funds.</p>
${chart([['Personal budget equivalent',allocation],['Expenses paid personally',cost]],'Recorded expenses equal '+(100*cost/allocation).toFixed(1)+'% of the personal budget.')}
<p>For comparison, we use <a href="https://centralbank.ae/en/forex-eibor/exchange-rates/">AED 3.6725 per US dollar</a>. This chart shows relative amounts. It does not report a bank balance.</p>
<p><strong>Project income</strong> · ${income.length?income.map(r=>escape(r.currency)+' '+format(r.minor/100)).join(', '):'No confirmed receipts'}</p>
<p><a href="/expenses/">Itemized expenses</a> · <a href="/data/ledger.json">Download ledger</a></p>`
}
export function expenseChart(){
  const groups=new Map()
  for(const row of expenses) groups.set(row.category,(groups.get(row.category)||0)+row.minor)
  return chart([...groups], 'Total paid personally by Amal · '+aed(cost))
}
