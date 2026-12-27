export const positions=[
  ['cm-field','Chiang Mai','Field facilitator','Walk the plot, check permission and water access, coordinate the first visit and return a readiness note.'],
  ['cm-grower','Chiang Mai','Grower or backup caretaker','Choose the local variety and arrange daily crop care and measurements over six weeks.'],
  ['cm-record','Chiang Mai','Field recording volunteer','Test the two camera angles, synchronize sound and verify backups before any soil moves.'],
  ['cm-soil','Chiang Mai','Soil and water adviser','Review the site history with a local lab and specify sampling, interpretation and stop conditions.'],
  ['uae-farm','UAE','Farm partner','Identify a candidate trial environment and the local measurements needed to evaluate transfer from Chiang Mai. Share no site coordinates here.'],
  ['uae-license','UAE','Licensing adviser','Map the permissions and regulators relevant to the proposed research and future operations. Supply primary sources and flag unresolved questions.'],
  ['uae-entity','UAE','Incorporation adviser','Compare legal structures for open research, governance, paid field services and funding. Identify setup and renewal costs.'],
  ['uae-grant','UAE','Grant adviser','Identify relevant grant programs, eligibility requirements or fee waivers.'],
  ['uae-zone','UAE','Free-zone adviser','Compare eligible activities, location restrictions, annual costs and limits of candidate free zones. Disclose referral interests.'],
  ['robotics','UAE or remote','Robotics partner','Review a task before filming. Specify viewpoints, calibration, tolerances, missing signals and an offline test.'],
  ['review','Remote','Data or nutrition reviewer','Check data completeness, units, privacy or the assumptions behind the nutrient estimates.']
]
export function roles(){
  return positions.map(([id,place,title,task])=>`<dt id="${id}">${title} · ${place}</dt><dd>${task}</dd>`).join('\n')
}
export function options(){
  return positions.map(([id,place,title])=>`<option value="${id}">${title} · ${place}</option>`).join('\n')
}
