const $=id=>document.getElementById(id), esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
for(let i=0;i<70;i++){
 let x=i%2?410+i*4.1:960+i*2.5,y=i%2?180+i:241-i*.7,s=.22+((i*17)%13)/14
 $('trees').innerHTML+='<use href="#pine" transform="translate('+x+' '+(y-s*73)+') scale('+s+')"/>'
}
const sample={name:'Banff, Canada',start:'2027-06-12',days:4,budget:1800,people:['Alex','Sam','Maya'],sample:true,items:[
[0,'08:00','Lake Louise','Lakeshore trail','Outdoors',0],[0,'12:30','Lunch in Banff','Banff Avenue','Food',75],[0,'16:00','Banff Gondola','Sulphur Mountain','Sightseeing',210],[1,'09:00','Moraine Lake','Shuttle from Park and Ride','Transport',36],[2,'10:00','Johnston Canyon','Lower Falls trail','Outdoors',0],[3,'11:00','Drive to Calgary','Rental car','Transport',240]]}
let data=(JSON.parse(localStorage.getItem('wander-v1')||'null')||[]).filter(t=>!t.sample||JSON.stringify(t)!==JSON.stringify(sample)),n=0,d=0,page=0
const money=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD'}),current=()=>data[n],date=i=>new Date(Date.parse(current().start+'T00:00:00Z')+86400000*i).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'})
const icons={Outdoors:'M2 19L10 4l5 9 3-5 5 11H2M7 10l4 2 2-2',Food:'M4 3v6q4 5 8 0V3M8 3v18M19 21V3q-6 7 0 11',Sightseeing:'M3 7h5l2-3h4l2 3h5v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',Transport:'M3 17V9l3-5h12l3 5v8ZM3 10h18M6 17v3m12-3v3M6 14h2m8 0h2',Other:'M4 12h16M12 4v16'}
function save(){try{localStorage.setItem('wander-v1',JSON.stringify(data))}catch{alert('Storage full. Export your plan before leaving.')}render()}
function render(){
 $('trips').hidden=!data.length
 if(!data.length)return startSearch()
 $('home').hidden=true
 $('home').innerHTML=''
 $('planner').hidden=false
 let t=current(),total=t.items.reduce((s,a)=>s+Math.round(a[5]*100),0)/100
 $('trips').innerHTML=data.map((a,i)=>'<option '+(i===n?'selected':'')+' value="'+i+'">'+esc(a.name)+'</option>').join('')
 $('tag').textContent=('MY TRIP')+'   /   '+t.days+(t.days===1?' DAY':' DAYS')
 $('title').textContent=t.name
 $('meta').textContent=date(0)+(t.days>1?' – '+date(t.days-1):'')+'   ·   '+t.people.length+(t.people.length===1?' traveler':' travelers')
 $('tabs').innerHTML=['Itinerary','Budget','Explore','Chat'].map((x,i)=>'<button class="'+(page===i?'on':'')+'" onclick="page='+i+';render()">'+x+'</button>').join('')
 $('right').innerHTML='<div class=row><h3>Trip budget</h3><button class="link push" onclick="tripForm(false)">Edit</button></div><strong>'+money(total)+'</strong><small> of '+money(t.budget)+'</small><progress max="'+(t.budget||1)+'" value="'+total+'"></progress><p>'+money(Math.abs(t.budget-total))+(total>t.budget?' over budget':' remaining')+' · USD</p><hr><div class=row><h3>Travelers</h3><button class="link push" onclick="tripForm(false)">Manage</button></div><div class=row>'+t.people.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div><hr><div class=row><button onclick="download()">Export plan</button><button onclick="printPlan()">Print</button></div>'
 let heading=(x,b)=>'<div class=row><h2>'+x+'</h2>'+b+'</div>'
 let add='<button class="green push" onclick="activity()">＋ Add activity</button>'
 let card=(a,i)=>'<article><time>'+a[1]+'</time><i style="background:'+({Food:'#ffecd2',Sightseeing:'#e6eaff',Transport:'#d9edf9'}[a[4]]||'#d9efe4')+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[a[4]]+'"/></svg></i><div><h3>'+esc(a[2])+'</h3><p>'+esc(a[3])+(a[6]?' · <a target="_blank" rel="noopener" href="'+map(a[6])+'">Map</a>':'')+'</p></div><small class=push>'+money(a[5])+'</small><button class=link onclick="activity('+i+')">Edit</button></article>'
 let rows=all=>t.items.map((a,i)=>({a,i})).filter(({a})=>all?a[5]>0:a[0]===d).sort((x,y)=>x.a[0]-y.a[0]||x.a[1].localeCompare(y.a[1])).map(({a,i})=>card(a,i)).join('')
 if(page===0)$('left').innerHTML=heading('Daily itinerary',add)+'<div class=days>'+Array.from({length:t.days},(_,i)=>'<button class="'+(i===d?'active':'')+'" onclick="d='+i+';render()">Day '+(i+1)+'<span>'+date(i).split(',')[0]+'</span></button>').join('')+'</div>'+(rows(false)||'<div class=box>Use Explore to find places or add an activity above.</div>')
 if(page===1)$('left').innerHTML=heading('Planned expenses',add)+'<div class=box><p>Equal split across '+t.people.length+' travelers</p><strong>'+money(total/t.people.length)+' per person</strong><p>Estimated from all activity costs, rounded to cents.</p></div>'+(rows(true)||'<p>Add a cost to any activity to include it here.</p>')
 if(!page){
 let stops=t.items.filter(x=>x[0]===d&&x[6]).sort((a,b)=>a[1].localeCompare(b[1]))
 let links=stops.slice(1).map((stop,i)=>'<p><a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(coords(stops[i][6]))+'&destination='+encodeURIComponent(coords(stop[6]))+'">'+esc(stops[i][2])+' to '+esc(stop[2])+'</a></p>').join('')
 $('left').insertAdjacentHTML('beforeend','<button class=link onclick="page=2;render()">Find places for day '+(d+1)+'</button>'+(links?'<div class=box><h3>Directions between mapped stops</h3>'+links+'</div>':''))
 }
 if(t.place)$('right').insertAdjacentHTML('beforeend','<hr><p>Destination</p><a target="_blank" rel="noopener" href="'+map(t.place)+'">'+esc(t.place.name)+' on Google Maps</a>')
 if(page===2)discover()
 enhance(t)
 if(!page)$('left').querySelector('.active').parentElement.scrollLeft=d*111
}
$('trips').onchange=e=>{n=+e.target.value;d=page=0;render()}
function field(label,key,value='',type='text',attrs=''){return '<label>'+label+'<input required name="'+key+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'></label>'}
function select(label,key,list,v){return '<label>'+label+'<select name="'+key+'">'+list.map((x,i)=>'<option value="'+i+'" '+(i===v?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'}
function edit(title,html,submit,del){
 let f=$('form')
 f.innerHTML='<h2>'+title+'</h2>'+html+'<div class=row>'+(del?'<button type=button id=del class=link style="color:#ac332a">Delete</button>':'')+'<button type=button class=push onclick="$(\'modal\').close()">Cancel</button><button class=green>Save</button></div>'
 if(del)$('del').onclick=()=>{if(confirm('Delete this entry permanently?')){del();$('modal').close();save()}}
 f.onsubmit=e=>{e.preventDefault();let v=Object.fromEntries(new FormData(f));if(Object.entries(v).some(([k,x])=>k!=='note'&&!x.trim()))return alert('Please fill in each field.');if(submit(v)===false)return;$('modal').close();save()}
 $('modal').showModal()
}
function tripForm(fresh,name='',place){
 let t=fresh?{name,start:new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10),place,days:3,budget:1000,people:['Me'],items:[]}:current()
 edit(fresh?'New trip':'Edit trip',field((place||t.place)?'Trip name':'Destination or trip name','name',t.name,'text','maxlength=200')+field('Start date','start',t.start,'date','min=1900-01-01 max=9998-12-31')+field('Days','days',t.days,'number','min=1 max=90')+field('Total budget (USD)','budget',t.budget,'number','min=0 max=100000000 step=.01')+field('Travelers, separated by commas','people',t.people.join(', ')),v=>{
 let people=v.people.split(',').map(x=>x.trim()).filter(Boolean)
 if(!people.length||t.items.some(a=>a[0]>=+v.days)){alert('Include a traveler and keep all days with scheduled activities.');return false}
 Object.assign(t,{...v,days:+v.days,budget:+v.budget,people})
 if(fresh){data.unshift(t);n=d=0;page=place?2:0}d=Math.min(d,t.days-1)
 },fresh||t.room?null:()=>{data.splice(n,1);n=d=page=0})
}
function activity(i,place){
 let t=current(),a=t.items[i]||[d,'09:00',place?.name||'',place?.area||'','Sightseeing',0,place],keys=Object.keys(icons)
 edit(i==null?'Add activity':'Edit activity',field('Activity','name',a[2])+field('Place or note','note',a[3]).replace('required','')+select('Day','day',Array.from({length:t.days},(_,j)=>date(j)),a[0])+field('Time','time',a[1],'time')+select('Category','kind',keys,keys.indexOf(a[4]))+field('Group cost (USD)','cost',a[5],'number','min=0 max=100000000 step=.01'),v=>{
 d=+v.day;t.items[i??t.items.length]=[d,v.time,v.name,v.note,keys[v.kind],+v.cost,a[6]];page=0
 },i==null?null:()=>t.items.splice(i,1))
}
function download(){
 let t=current(),a=document.createElement('a'),lines=[t.name,t.people.join(', '),'Budget '+money(t.budget)]
 for(let i=0;i<t.days;i++){lines.push('',date(i));t.items.filter(x=>x[0]===i).sort((a,b)=>a[1].localeCompare(b[1])).forEach(x=>lines.push([x[1],x[2],x[3],money(x[5]),x[6]?map(x[6]):null].filter(Boolean).join(' · ')))}
 a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain'}));a.download='WanderPlan.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function printPlan(){printing=true;let old=d,p=page,html='';page=0;for(d=0;d<current().days;d++){render();html+='<h3>'+date(d)+'</h3>'+[...$('left').querySelectorAll('article,.box')].map(x=>x.outerHTML).join('')}$('left').innerHTML=html;window.print();printing=false;d=old;page=p;render()}
boot()
