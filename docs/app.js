const el=id=>document.getElementById(id), make=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n}
const values=i=>[...new Set(events.map(e=>i===0?e[0].slice(0,4):e[i]))].sort()
const states=values(1),years=values(0)
for(const [id,list] of [['region',states],['year',[...years].reverse()],['cause',values(3)]]){
  for(const v of list)el(id).add(new Option(v,v))
}
let page=0, ascending=false, results=[]
function chart(list,target,filter,index){
 const data=list.map(v=>[v,results.filter(r=>index===0?r[0].startsWith(v):r[index]===v).length])
 const max=Math.max(1,...data.map(x=>x[1]))
 if(index===1)data.sort((a,b)=>b[1]-a[1])
 el(target).replaceChildren()
 for(const [key,count] of data){
  const button=make('button',''),bar=make('i','')
  button.setAttribute('aria-pressed',String(el(filter).value===key))
  button.title=key+' · '+count+' reports'
  bar.style[index?'width':'height']=count/max*(index?100:73)+'%'
  if(index)button.append(make('span',key),bar,make('strong',count))
  else button.append(make('strong',count),bar,make('span',key))
  button.onclick=()=>{el(filter).value=el(filter).value===key?'':key;show();el(filter).focus({preventScroll:true})}
  el(target).append(button)
 }
}
function show(){
 page=0
 const term=el('query').value.trim().toLowerCase()
 results=events.filter(r=>(!el('region').value||r[1]===el('region').value)&&r[0].startsWith(el('year').value)&&(!el('cause').value||r[3]===el('cause').value)&&r.join(' ').toLowerCase().includes(term))
 results.sort((a,b)=>a[0].localeCompare(b[0])*(ascending?1:-1))
 el('total').textContent=results.length
 el('of').textContent='of '+events.length+' records'
 chart(states,'bars','region',1);chart(years,'timeline','year',0)
 const rain=results.filter(r=>['downpour','rain','continuous rain','monsoon'].includes(r[3])).length
 el('summary').textContent=results.length?rain+' of '+results.length+' reports list rain, downpour or monsoon as the trigger. Select a bar to filter the register.':'No matches. Clear a filter or try another place.'
 rows()
}
function rows(){
 const from=page*10
 el('rows').replaceChildren()
 for(const row of results.slice(from,from+10)){
  const block=make('div','');block.className='row'
  row.forEach((v,i)=>block.append(make(['time','b','span','small'][i],v||'Unknown')))
  el('rows').append(block)
 }
 el('range').textContent=results.length?(from+1)+'–'+Math.min(from+10,results.length)+' of '+results.length:'No records found'
 el('prev').disabled=page===0;el('next').disabled=from+10>=results.length;el('download').disabled=!results.length
}
el('filters').oninput=show;el('filters').onreset=()=>setTimeout(show,0);el('filters').onsubmit=e=>e.preventDefault()
el('sort').onclick=()=>{ascending=!ascending;el('sort').textContent=ascending?'Date ↑':'Date ↓';show()}
for(const [id,d] of [['prev',-1],['next',1]])el(id).onclick=()=>{page+=d;rows();el('records').scrollIntoView()}
el('download').onclick=()=>{
 const csv=[['Date','State','Location','Trigger'],...results].map(row=>row.map(v=>'"'+v.replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const link=make('a','');link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));link.download='landslides.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
show()
