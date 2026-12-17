const kinds={museum:['museum'],park:['park','nature reserve','national park'],attraction:['attraction','viewpoint','monument','museum','arts centre','aquarium','zoo','theme park'],garden:['garden','park'],'nature reserve':['nature reserve','national park','protected area'],gallery:['gallery','arts centre','museum'],monument:['monument','memorial','statue'],cafe:['cafe'],restaurant:['restaurant','fast food'],bakery:['bakery'],hotel:['hotel','hostel','guest house'],'train station':['station','halt','train station']}
const categoryMatch=(q,type)=>!kinds[q.toLowerCase()]||kinds[q.toLowerCase()].includes(type)
const geo=async url=>{
 const response=await fetch(url,{signal:AbortSignal.timeout(9000),credentials:'omit',referrerPolicy:'no-referrer'})
 if(!response.ok)throw Error(response.status)
 return response.json()
}
const coords=p=>p.lat+','+p.lon
const map=p=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(coords(p))
async function lookup(q,center){
 let url='https://photon.komoot.io/api/?limit=16&lang=en&q='+encodeURIComponent(q)+(center?'&lat='+center.lat+'&lon='+center.lon:'')
 let rows=(await geo(url)).features.map(({properties:p,geometry:g})=>({name:p.name||p.street,area:[...new Set([p.city,p.state,p.country].filter(x=>x&&x!==p.name))].join(', '),lat:g.coordinates[1],lon:g.coordinates[0],type:p.osm_value?.replaceAll('_',' '),source:'OpenStreetMap'}))
 return rows.filter(p=>p.name&&(!center||(distance(center,p)<100&&categoryMatch(q,p.type))))
}
function distance(a,b){
 let k=Math.PI/180
 return 12742*Math.asin(Math.sqrt(Math.sin((a.lat-b.lat)*k/2)**2+Math.cos(a.lat*k)*Math.cos(b.lat*k)*Math.sin((a.lon-b.lon)*k/2)**2))
}
async function cities(q){
 let r=await geo('https://geocoding-api.open-meteo.com/v1/search?language=en&count=20&name='+encodeURIComponent(q.split(',')[0].trim()))
 return (r.results||[]).map(p=>({name:p.name,area:[p.admin1,p.country].filter(Boolean).join(', '),lat:p.latitude,lon:p.longitude,type:p.feature_code?.startsWith('PPL')?'City or town':'Location',source:'GeoNames'}))
}
async function nearby(p){
 let r=await geo('https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gsradius=10000&gslimit=50&format=json&origin=*&gscoord='+encodeURIComponent(p.lat+'|'+p.lon))
 return r.query.geosearch.map(x=>({name:x.title,lat:x.lat,lon:x.lon,article:x.pageid,source:'Wikipedia',type:'Nearby landmark'}))
}
let results=[],requestId=0
function searchBox(t){
 return '<form id="searchForm"><label for="query">'+(t?(t.place?'Find a stop near '+esc(t.place.name):'Find a stop by name and city'):'Destination')+'</label><div class="searchbar"><input id="query" type="search" placeholder="'+(t?'Museum, park or landmark':'Try a city, town or landmark')+'" maxlength="120" '+(t?'':'required')+'><button class="green">Search</button></div></form><div id="matches" aria-live="polite"></div>'
}
function bindSearch(t){
 $('searchForm').onsubmit=e=>{e.preventDefault();searchPlaces(t)}
 if(t?.place)searchPlaces(t)
}
async function searchPlaces(t){
 let id=++requestId,box=$('matches'),q=$('query').value.trim(),center=t?.place
 if(!q&&!center){box.textContent='Enter a place and city to search.';return}
 box.innerHTML='<p>Searching…</p>'
 let jobs=t?[q?lookup(q,center):nearby(center)]:[cities(q),lookup(q)]
 let responses=await Promise.allSettled(jobs)
 if(id!==requestId||box!==$('matches'))return
 let list=responses.flatMap(r=>r.value||[])
 if(t&&q&&center&&!list.length&&!kinds[q.toLowerCase()]){
 try{list=(await nearby(center)).filter(p=>p.name.toLowerCase().includes(q.toLowerCase()))}catch{}
 }
 if(id!==requestId||box!==$('matches'))return
 if(t&&center&&q)list.sort((a,b)=>distance(a,center)-distance(b,center))
 let region=q.split(',').slice(1).join(' ').trim().toLowerCase()
 if(region&&!t)list.sort((a,b)=>Number(b.area?.toLowerCase().includes(region))-Number(a.area?.toLowerCase().includes(region)))
 results=list.filter((p,i)=>list.findIndex(o=>p.name===o.name&&distance(o,p)<1)===i).slice(0,t?15:6)
 box.innerHTML=results.length?results.map((p,i)=>'<article><div><h3>'+esc(p.name)+'</h3><p>'+esc([p.area,p.type,center?distance(center,p).toFixed(1)+' km away':''].filter(Boolean).join(' · '))+'</p><small>'+esc(p.source)+' · <a target="_blank" rel="noopener" href="'+map(p)+'">Map</a>'+(p.article?' · <a target="_blank" rel="noopener" href="https://en.wikipedia.org/?curid='+Number(p.article)+'">Read more</a>':'')+'</small></div><button class="push" onclick="'+(t?'activity(undefined,results['+i+'])':'choose('+i+')')+'">'+(t?'Add to day':'Plan trip')+'</button></article>').join(''):'<p>'+(responses.every(r=>r.status==='rejected')?'Search is unavailable. Try again or enter a place manually.':'No matches found. Try a different name.')+'</p>'
}
function choose(i){let p=results[i];guided(p)}
function startSearch(){
 $('left').innerHTML=''
 $('planner').hidden=true
 $('home').hidden=false
 $('home').innerHTML='<section>'+$('banner').innerHTML.split('<small')[0]+'<small>PLAN A GETAWAY</small><h1>Where to next?</h1></section><div class="box finder">'+searchBox()+'<button class=link onclick="tripForm(true)">Enter destination manually</button>'+(data.length?'<button class=link onclick="render()">Back to my trips</button>':'')+'</div>'
 bindSearch()
 landing()

}
function discover(){
 const t=current()
 $('left').innerHTML='<h2>Explore nearby</h2>'+searchBox(t)+'<button class=link onclick="activity()">Add a stop manually</button>'
 bindSearch(t)
}
