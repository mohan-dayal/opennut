export const positions=[
  ['farm-partner','Worldwide','Farm partnership','Offer a working farm or community garden for a locally designed crop trial. Describe the crop, water access and support you need.'],
  ['farm-intro','Worldwide','Refer a farm','Invite a grower you know. Use your own contact details and let the grower apply independently.'],
  ['farm-grow','Worldwide','Farming volunteer','Offer time for planting, crop care or harvest with a local grower.'],
  ['farm-record','Worldwide','Recording volunteer','Document a task with permission, record measurements and check backups.'],
  ['farm-device','Worldwide','Device provider','Describe equipment you can lend, the region and available dates. Do not send devices, serial numbers or account information.'],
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
