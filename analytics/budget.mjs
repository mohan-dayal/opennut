import {readFileSync} from 'node:fs'
const budget=JSON.parse(readFileSync('website/data/pilot-01-budget.json'))
const {stages,labour_model:labour,reserve_percent:reserve,sources}=budget
const money=n=>'฿'+n.toLocaleString('en-US')
const hours=Object.values(labour.person_hours).reduce((a,b)=>a+b,0)
const time=hours*labour.planning_thb_per_hour
const extra=Object.values(budget.extra_person_hours_in_recommended_scenario).reduce((a,b)=>a+b,0)
const premium=extra*labour.planning_thb_per_hour
const total=n=>Math.ceil(n*(100+reserve)/100)
export function costing() {
  let sum=0
  const levels=[]
  const sections=Object.entries(stages).map(([name,rows],i)=>{
    let subtotal=0
    const body=rows.map(([item,n,price,source])=>{
      subtotal+=n*price
      const link=sources[source]?`<a href="${sources[source]}">${source}</a>`:'estimate'
      return `<tr><th scope="row">${item}</th><td>${n} × ${money(price)}<br>${link}</td><td>${money(n*price)}</td></tr>`
    }).join('\n')
    sum+=subtotal
    if(i>=3) levels.push(sum)
    return `<table><caption>${name} · ${money(subtotal)}</caption><thead><tr><th scope="col">Item</th><th scope="col">Basis</th><th scope="col">THB</th></tr></thead><tbody>${body}</tbody></table>`
  }).join('\n')
  const rows=levels.map((n,i)=>`<tr><th scope="row">${['Phone only','Two cameras','Basic sensors','Full field kit'][i]}</th><td>${money(total(n))}</td><td>${money(total(n+time+(i===3?premium:0)))}</td></tr>`).join('')
  return `<table><caption>One cycle, including a ${reserve}% reserve</caption><thead><tr><th scope="col">Setup</th><th scope="col">Volunteer time</th><th scope="col">With labour</th></tr></thead><tbody>${rows}</tbody></table>
<p>Phone-only equipment, checks and operations total ${money(levels[0])}. Adding ${money(total(levels[0])-levels[0])} for surprises brings the cash plan to <strong>${money(total(levels[0]))}</strong>. For paid help, add ${hours} person-hours at a planning rate of ${money(labour.planning_thb_per_hour)} before applying the reserve. That gives <strong>${money(total(levels[0]+time))}</strong>.</p>
<p>The full field kit adds ${extra} hours for a total of ${hours+extra}. Each row includes the earlier equipment. Choose one row for the first cycle. If upgrading later, carry the kit forward and reprice the next crop, labour and travel. No spending has been approved.</p>
<details><summary>Itemized shopping list and Thai price references</summary>
<p>Prices checked 27 December 2026. Links show reference products or fee schedules. Estimates are planning allowances. Confirm price, tax, stock and delivery locally. Arrange the recording kit before the baseline visit. Defer crop purchases until site clearance.</p>
${sections}
<p>The Chiang Mai University agriculture fee schedule lists the basic soil panel at item 34. The compost quantity is a purchasing allowance. Follow the soil assessment for the actual application rate. The water allowance may be insufficient if contamination is suspected. Stop and obtain a quote before expanding the scope.</p>
</details>`
}
