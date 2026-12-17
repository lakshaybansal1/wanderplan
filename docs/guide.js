const citiesList=[
 ['New York City','United States',40.7128,-74.006,'New_York_City','Midtown museums & skyline'],
 ['Paris','France',48.8566,2.3522,'Paris','Art, cafés & river walks'],
 ['Tokyo','Japan',35.681,139.767,'Tokyo','Temples & street food'],
 ['Rome','Italy',41.9028,12.4964,'Rome','Ancient sites & piazzas'],
 ['London','United Kingdom',51.5072,-.1276,'London','Markets & galleries'],
 ['Dubai','United Arab Emirates',25.2048,55.2708,'Dubai','Beaches & architecture']]
const pick=i=>{let [name,area,lat,lon]=citiesList[i];guided({name,area,lat,lon})}
function landing(){
 $('home').insertAdjacentHTML('beforeend','<div id="inspire"><div class=row><h2>Popular getaways</h2><button class="push link" id="near">Use my location</button></div><div class="tiles">'+citiesList.map(([name,c,,,slug,line],i)=>'<button class=tile onclick="pick('+i+')"><span class=photo id="photo'+i+'"></span><b>'+name+'</b><small>'+c+'</small><p>'+line+'</p></button>').join('')+'</div></div>')
 const photos=['1485871981521-5b1fd3805eee','1502602898657-3e91760cbb34','1540959733332-eab4deabeeaf','1552832230-c0197dd311b5','1513635269975-59663e0ac1ad','1512453979798-5ea266f8880c']
 photos.forEach((key,i)=>{
 let el=$('photo'+i),img=new Image()
 img.alt=''
 img.onload=()=>el.replaceChildren(img)
 img.src='https://images.unsplash.com/photo-'+key+'?w=800&h=440&fit=crop&auto=format&q=80'
 el.textContent=['NYC','PAR','TYO','ROM','LON','DXB'][i]
 })
 $('near').onclick=()=>{let b=$('near');b.textContent='Locating…';navigator.geolocation.getCurrentPosition(({coords:c})=>{b.textContent='Use my location';guided({name:'Local getaway',area:'Nearby',lat:Math.round(c.latitude*100)/100,lon:Math.round(c.longitude*100)/100})},()=>b.textContent='Location unavailable · retry',{timeout:8000})}
 let timer
 $('query').oninput=()=>{clearTimeout(timer);requestId++;$('matches').innerHTML='';if($('query').value.trim().length>=3)timer=setTimeout(()=>{if(!$('home').hidden)searchPlaces()},600)}
 $('searchForm').addEventListener('submit',()=>clearTimeout(timer))
}
function localDate(offset=0){
 let x=new Date();x.setDate(x.getDate()+offset)
 return [x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-')
}
function guided(place){
 let weekend=(6-new Date().getDay()+7)%7
 const chooser=(label,k,values,initial)=>'<fieldset><legend>'+label+'</legend><div class=chips>'+values.map(([v,l])=>'<label><input type=radio name="'+k+'" value="'+v+'" '+(v===initial?'checked':'')+'><span>'+l+'</span></label>').join('')+'</div></fieldset>'
 edit(esc(place.name),'<p>'+esc(place.area||'Choose your trip details')+'</p><div class=chips>'+[[0,'Today'],[weekend,'Saturday'],[weekend+7,'Next weekend']].map(([i,l])=>'<button type=button onclick="this.form.elements.start.value=localDate('+i+')">'+l+'</button>').join('')+'</div>'+field('Start date','start',localDate(weekend),'date','min="'+localDate()+'"')+chooser('Trip length','days',[1,2,3,5,7].map(v=>[v,v+'d']),3)+chooser('Travelers','count',[[1,'Solo'],[2,'Two'],[3,'Three'],[4,'Four'],[5,'Five']],2)+chooser('Group budget · USD','budget',[250,500,1000,2000].map(v=>[v,'$'+v]),1000)+chooser('Travel style','style',['Highlights','Nature','Culture','Food'].map(v=>[v,v]),'Highlights')+'<p>Adjust names, dates and exact costs in Edit trip.</p>',v=>{
 data.unshift({name:place.name,start:v.start,place,days:+v.days,style:v.style,budget:+v.budget,people:Array.from({length:+v.count},(_,i)=>i?'Guest '+i:'Me'),items:[]})
 n=d=page=0
 })
 $('form').querySelector('.green').textContent='Create trip'
}
const groups={Highlights:['museum','park','attraction'],Nature:['park','garden','nature reserve'],Culture:['museum','gallery','monument'],Food:['cafe','restaurant','bakery']}
const cache=new Map()
function once(k,f){if(!cache.has(k))cache.set(k,f().catch(e=>{cache.delete(k);throw e}));return cache.get(k)}
async function suggestions(t,el,day){
 let p=t.place,style=t.style||'Highlights'
 let names=groups[style]
 let found=await Promise.allSettled(names.map(q=>once(q+coords(p),()=>lookup(q,p))))
 let options=found.map((r,i)=>(r.value||[]).filter(x=>distance(x,p)<18&&x.name!==p.name&&categoryMatch(names[i],x.type)).sort((a,b)=>distance(a,p)-distance(b,p)).map(x=>({...x,kind:names[i]})))
 let ordered=[]
 for(let i=0;i<16;i++)for(let list of options)if(list[i])ordered.push(list[i])
 if(ordered.length<5)try{
 let extra=await once('wiki'+coords(p),()=>nearby(p))
 let keywords={Highlights:/museum|park|square|palace|gallery|temple|cathedral|castle|garden|tower|bridge|monument|memorial|fortress/i,Culture:/museum|cathedral|castle|temple|gallery|architecture|monument|theatre|palace/i,Nature:/garden|park\b|waterfall|beach|lake|forest/i,Food:/restaurant|bakery|food market|café/i}
 ordered.push(...extra.filter(x=>keywords[style].test(x.name)))
 }catch{}
 if(!el.isConnected)return
 let places=ordered.filter((x,i)=>!t.items.some(a=>a[2]===x.name)&&ordered.findIndex(o=>x.name===o.name)===i).slice(0,6)
 if(!places.length){el.innerHTML='<p>No more matches for this style. Try another category in Explore.</p>';return}
 el.innerHTML='<div class=row><h3>Suggested for day '+(day+1)+'</h3><button id=auto class="green push">Add '+Math.min(3,places.length)+' stops</button></div><p>Suggested times only. Check opening hours and ticket prices.</p>'+places.slice(0,3).map((x,i)=>'<article><div><h3>'+esc(x.name)+'</h3><p>'+esc(x.type||x.kind)+' · '+distance(x,p).toFixed(1)+' km from center · <a target="_blank" rel="noopener" href="'+map(x)+'">Map</a></p></div><button class=push data-i="'+i+'">Add</button></article>').join('')
 const append=list=>{
 let times=['09:00','12:30','15:00','17:30','19:00','20:30']
 for(let x of list){
 let slot=times.find(time=>!t.items.some(a=>a[0]===day&&a[1]===time))
 if(!slot){alert('Suggested time slots are full. Use Add activity to pick another time.');break}
 t.items.push([day,slot,x.name,x.area||'',/cafe|restaurant|bakery/.test(x.kind)?'Food':/garden|park|nature/.test(x.kind)?'Outdoors':'Sightseeing',0,x])
 }
 save()
 }
 el.querySelector('#auto').onclick=()=>append(places.slice(0,3))
 el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>append([places[+b.dataset.i]]))
}
async function weather(t,el,day){
 let p=t.place,key=new Date(Date.parse(t.start)+day*86400000).toISOString().slice(0,10)
 if(key<localDate()||key>localDate(15)){el.textContent='Forecast available within 16 days of travel.';return}
 try{
 let r=await once('forecast'+coords(p),()=>geo('https://api.open-meteo.com/v1/forecast?latitude='+p.lat+'&longitude='+p.lon+'&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&temperature_unit=fahrenheit&timezone=auto&forecast_days=16'))
 let a=r.daily,i=a.time.indexOf(key)
 if(i<0||a.temperature_2m_max[i]==null)throw Error()
 el.innerHTML='<h3>'+Math.round(a.temperature_2m_max[i])+'° / '+Math.round(a.temperature_2m_min[i])+'°F</h3><p>'+key+' · '+(a.precipitation_probability_max[i]??'—')+'% precipitation</p><small>Open-Meteo forecast</small>'
 }catch{el.textContent='Forecast currently unavailable.'}
}
function enhance(t){
 if(page===3){chat(t);return}
 if(t.place&&!page&&!printing){
 if(!t.items.some(a=>a[0]===d))$('left').querySelector('.box')?.remove()
 $('right').insertAdjacentHTML('afterbegin','<div id=weather>Checking weather…</div><hr>')
 weather(t,$('weather'),d)
 $('left').insertAdjacentHTML('beforeend','<div class="box rec" id=recs>Finding nearby stops…</div>')
 suggestions(t,$('recs'),d)
 }
 if(t.place&&page===2){
 $('searchForm').insertAdjacentHTML('afterend','<div class=chips id=filters>'+['Museum','Park','Restaurant','Cafe','Hotel','Train station'].map(x=>'<button>'+x+'</button>').join('')+'</div>')
 $('filters').onclick=e=>{if(e.target.tagName==='BUTTON'){$('query').value=e.target.textContent;searchPlaces(t)}}
 }
}
let printing=false
