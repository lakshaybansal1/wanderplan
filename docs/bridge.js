// Pages has no server runtime. Send only the schedule, after an explicit click.
const chatHost='https://wanderplan-trips.focaldog32.chatgpt.site'
function pagesChat(t){
 $('left').innerHTML='<div class="box"><h2>Trip chat</h2><p>Continue to WanderPlan’s secure chat with this trip’s title, dates and scheduled stops. Your budget, traveler list and notes stay here.</p><br><button class="green" id="continueChat">Continue to chat</button><p id="chatStatus"></p></div>'
 $('continueChat').onclick=()=>{
  if(!t.linkId){t.linkId=crypto.randomUUID();localStorage.setItem('wander-v1',JSON.stringify(data))}
  let fragment=encodeURIComponent(JSON.stringify({key:t.linkId,plan:snapshot(t)}))
  if(fragment.length>50000){$('chatStatus').textContent='This trip has too many stops to transfer. Shorten the itinerary first.';return}
  location.assign(chatHost+'/plan#schedule='+fragment)
 }
}
function incoming(){
 if(location.origin!==chatHost)return false
 let raw
 if(location.hash.startsWith('#schedule=')){
  raw=location.hash.slice(10)
  history.replaceState(null,'',location.pathname)
 }else if(sessionStorage.getItem('returnTrip')==='{"bridge":true}'){
  raw=sessionStorage.getItem('handoff')
  sessionStorage.removeItem('returnTrip')
  sessionStorage.removeItem('handoff')
 }
 if(!raw)return false
 let key,plan
 try{
  if(raw.length>50000)throw Error()
  ;({key,plan}=JSON.parse(decodeURIComponent(raw)))
  if(!/^[a-f0-9-]{36}$/.test(key)||typeof plan.name!=='string'||typeof plan.dates!=='string'||!Array.isArray(plan.items)||!plan.items.every(a=>Array.isArray(a)&&a.length===3&&a.every(v=>typeof v==='string')))throw Error()
 }catch{alert('Invalid schedule. Please reopen your trip on GitHub Pages.');return false}
 $('planner').hidden=true;$('home').hidden=false;$('trips').hidden=true
 $('home').innerHTML='<div class="box guest" id="leftBridge"></div>'
 $('left').remove()
 $('leftBridge').id='left'
 document.querySelector('header button').textContent='Back to planner'
 document.querySelector('header button').onclick=()=>location.assign('https://lakshaybansal1.github.io/wanderplan/')
 const t={bridge:true,raw,key,plan,room:localStorage.getItem('group:'+key)}
 chat(t)
 return true
}
function chatSave(t){
 if(!t.bridge)return save()
 if(t.room)localStorage.setItem('group:'+t.key,t.room)
 else localStorage.removeItem('group:'+t.key)
 chat(t)
}
