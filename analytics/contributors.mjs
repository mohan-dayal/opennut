// Only public GitHub handles and totals are retained. Avoid raw author fields.
export async function contributors(github,head) {
  const totals = new Map()
  for(let page=1;;page++) {
    const commits=await github('/commits?sha='+head+'&per_page=100&page='+page)
    for (const {author} of commits) {
      if (author?.type !== 'User' || !/^[A-Za-z0-9-]{1,39}$/.test(author.login)) continue
      totals.set(author.login,(totals.get(author.login)||0)+1)
    }
    if (commits.length<100) break
  }
  return [...totals].map(([login,commits])=>({login,commits}))
    .sort((a,b)=>b.commits-a.commits || a.login.localeCompare(b.login))
}
