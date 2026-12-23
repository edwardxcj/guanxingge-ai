import '../dist/local-reading.js'

// Rerank the legal two-pair combinations, without relaxing the chart rules.
// Reward pairs that cover a shared concern while discussing different angles.
export function rankReadings(input,similarity){
 const sections={}
 for(const [topic,rows] of Object.entries(input.topics)){
  const lookup=new Map(rows.map(row=>[row.id,row]))
  const render=id=>lookup.get(id).reading
  const candidates=globalThis.readingCandidates(topic,rows,rows)
  const ranked=candidates.map((lines,index)=>{
   const score=lines.reduce((total,line)=>{
    const b=render(line.east),w=render(line.west)
    return total+similarity(b,w)+.35*(similarity(b,line.action)+similarity(w,line.action))
   },0)-.23*similarity(lines[0].body,lines[1].body)
   return {score,lines,index}
  }).sort((a,b)=>b.score-a.score||a.index-b.index)
  sections[topic]=ranked[0].lines.map(line=>({...line,
   checks:[lookup.get(line.east).check,lookup.get(line.west).check]
  }))
 }
 return {model:'retrieval',sections}
}
