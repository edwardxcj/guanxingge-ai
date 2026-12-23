// Chinese/English retrieval with the bundled 4-bit Potion vocabulary subset.
// No network access, and no user text or query vectors retained between calls.
import { words, rows } from './semantic/weights.mjs'

const width=256, blockSize=32, stride=144
const vocab=new Map()
let longest=0
for(const [index,[token,logP]] of words.entries()){
 vocab.set(token,{index,logP})
 longest=Math.max(longest,token.length)
}
if(rows.length!==words.length*stride)throw Error('Invalid semantic vocabulary')

// Viterbi over a reduced SentencePiece unigram vocabulary. Unknown code units
// cost slightly more than an infrequent piece and contribute no embedding.
function pieces(text){
 const len=text.length
 const scores=new Float64Array(len+1).fill(-Infinity)
 const trace=new Int32Array(len+1)
 const tokens=new Int32Array(len+1)
 scores[0]=0
 for(let end=1;end<=len;end++){
  let best=scores[end-1]-25,at=end-1,index=-1
  const left=Math.max(0,end-longest)
  for(let j=end-1;j>=left;j--){
   const candidate=vocab.get(text.slice(j,end))
   if(candidate&&scores[j]+candidate.logP>best){
    best=scores[j]+candidate.logP; at=j; index=candidate.index
   }
  }
  scores[end]=best; trace[end]=at;tokens[end]=index
 }
 const result=[]
 for(let i=len;i>0;i=trace[i])if(tokens[i]>=0)result.push(tokens[i])
 return result
}
function embed(input){
 const v=new Float64Array(width)
 if(typeof input!=='string')return v
 const runs=input.slice(0,2048).normalize('NFKC').toLowerCase().match(/[a-z]+|[\u3400-\u9fff]+/g)||[]
 for(const run of runs){
  if(/^[a-z]$/.test(run))continue
  const text=/^[a-z]/.test(run)?'▁'+run:run
  for(const idx of pieces(text)){
   if(words[idx][0]==='▁')continue
   let cursor=idx*stride
   for(let start=0;start<width;start+=blockSize){
    // Per-block scale, followed by 16 packed pairs of signed 4-bit weights.
    // The common scale divisor is canceled by L2 normalization below.
    const scale=rows.readUInt16LE(cursor)
    cursor+=2
    for(let i=start;i<start+blockSize;i+=2){
     const pair=rows[cursor++]
     v[i]+=scale*((pair&15)-7)
     v[i+1]+=scale*((pair>>4)-7)
    }
   }
  }
 }
 const norm=Math.hypot(...v)
 if(norm)for(let i=0;i<width;i++)v[i]/=norm
 return v
}
export function similarity(a,b){
 const x=embed(a),y=embed(b)
 let cos=0
 for(let i=0;i<width;i++)cos+=x[i]*y[i]
 return Math.max(0,Math.min(1,cos))
}
