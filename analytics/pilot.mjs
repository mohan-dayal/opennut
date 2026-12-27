import {readFileSync} from 'node:fs'
export function nutrition(){
  const {groups,sources}=JSON.parse(readFileSync('website/data/pilot-01.json'))
  const tables=Object.entries(groups).map(([title,rows])=>{
    const body=rows.map(([name,unit,value,ref])=>{
      const percent=ref===null?'—':Number((100*value/ref).toFixed(2))+'%'
      return `<tr><th scope="row">${name}</th><td>${value} ${unit}</td><td>${percent}</td></tr>`
    }).join('\n')
    return `<table><caption>${title}</caption><thead><tr><th scope="col">Nutrient</th><th scope="col">Per 100 g</th><th scope="col">Daily share</th></tr></thead><tbody>${body}</tbody></table>`
  }).join('\n')
  return tables+`<p>Sources include the <a href="${sources.composition}">USDA raw bok choy table published by University of Florida Extension</a>, the <a href="${sources.additional_composition}">USDA SR24 pak choi table (archived copy)</a> for cholesterol, B5, choline, copper, manganese and selenium, <a href="${sources.daily_values}">FDA Daily Values</a> and the <a href="${sources.energy}">FDA energy guide</a>.</p>`
}
