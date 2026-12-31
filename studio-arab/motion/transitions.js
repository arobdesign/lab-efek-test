// Each side of the cut uses at most 160 ms. Draw exactly one subject.
function compose(t,i){
 const s=plan[i],span=Math.min(.16,(s.end-s.start)/2)
 const incoming=i>0?1-step(t,s.start,s.start+span):0
 const outgoing=i+1<plan.length?step(t,s.end-span,s.end):0
 const amount=Math.max(incoming,outgoing)
 const type=incoming?plan[i-1].transition:s.transition
 const [x,y,angle,shrink]=({
 slide:[158,0,0,.3],lift:[0,-147,0,.3],drop:[0,147,0,.3],
 spin:[0,0,.54,.39],tilt:[85,52,.27,.26],zoom:[0,0,0,.32],
 'grille-to-wave':[0,0,.08,.2],'wave-to-lines':[0,54,-.09,.22],
 'lines-to-tracks':[0,-75,.04,.21],'clip-to-screen':[48,0,.06,.23]
 })[type]||[0,0,0,.25]
 const d=outgoing-incoming
 const intro=i===0?.87+.13*pop(t/.44):1
 actor(i,t,intro*(1+.014*sin(t*2))*(1-shrink*amount),x*d,y*d,angle*d)
 return amount
}
