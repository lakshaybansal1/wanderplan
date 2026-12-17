const api=async(action,id,extra={})=>{
 let response=await fetch('/api/trip',{method:'POST',headers:{'Content-Type':'application/json','X-Wander':'1'},body:JSON.stringify({action,id,...extra})})
 if(response.status===401)throw Error('login')
 if(!response.ok)throw Error((await response.json().catch(()=>({}))).error||'Could not connect to trip chat. Please try again.')
 return response.json()
}
function snapshot(t){if(t.bridge)return t.plan;return {name:t.name,dates:date(0)+' – '+date(t.days-1),items:t.items.slice().sort((a,b)=>a[0]-b[0]||a[1].localeCompare(b[1])).map(a=>[date(a[0]),a[1],a[2]])}}
function chat(t){
 if(location.hostname==="lakshaybansal1.github.io")return pagesChat(t)
 let el=$('left')
 el.innerHTML='<div class=box id=room></div>'
 if(t.room)return enter(t.room,t)
 let host=$('room')
 host.innerHTML=(t.bridge?'<h2>'+esc(t.plan.name)+'</h2><p>'+esc(t.plan.dates)+'</p><hr>':'')+'<h2>Plan together</h2><p>Start a group chat and share your trip name, dates and scheduled stops. Anyone signed in with your link can read the schedule and send messages. Your budget, notes and traveler list stay on this device.</p><br><button class=green id=createRoom>Start trip chat</button><p id=feedback></p>'
 api('check').catch(e=>{if(host.isConnected&&e.message==='login')login(host,t)})
 $('createRoom').onclick=async e=>{
 e.target.disabled=true
 try{let res=await api('create',null,{plan:snapshot(t)});t.room=res.id;chatSave(t)}catch(err){e.target.disabled=false;if(err.message==='login')login(host,t);else host.querySelector('#feedback').textContent=err.message}
 }
}
function login(el,t){
 el.innerHTML='<h2>Trip chat</h2><p>Sign in with ChatGPT to open a shared itinerary and send messages.</p><br><a class=signin target="_top" href="/signin-with-chatgpt?return_to=%2Fplan.html">Sign in to continue</a>'
 el.querySelector('a').onclick=()=>{
 if(t?.bridge)sessionStorage.setItem('handoff',t.raw)
 sessionStorage.setItem('returnTrip',JSON.stringify(t?.bridge?{bridge:true}:t?{n}:{id:location.hash.slice(1)}))
 }
}
async function enter(id,t){
 const el=$('room')
 el.textContent='Opening trip chat…'
 let res
 try{res=await api('read',id)}catch(e){if(e.message==='login')login(el,t);else el.textContent=e.message;return}
 if(!el.isConnected)return
 el.innerHTML='<h2 id=roomTitle></h2><p>Shared itinerary · Last 100 messages</p><details><summary>View shared schedule</summary><div id=agenda></div></details>'+(res.owner?'<div class=chips><button id=copyInvite>Copy invite link</button>'+(t?'<button id=sync>Update shared plan</button>':'')+'<button id=endRoom>Close chat</button></div><p>Anyone signed in with this link can view the schedule and chat. Publish edits with Update shared plan.</p>':'')+'<div id=thread role=log></div><div class=chips id=quick>'+['Looks good!','What time?','On my way','Let’s meet here'].map(x=>'<button>'+x+'</button>').join('')+'</div><form class=searchbar id=compose><input aria-label="Message" maxlength=800 required placeholder="Message the group"><button class=green>Send</button></form><p id=notice role=status></p>'
 let active=true,notice=$('notice'),thread=$('thread'),old=''
 function paint(r){
 if(!el.isConnected||!active)return
 $('roomTitle').textContent=r.plan.name
 $('agenda').innerHTML='<p>'+esc(r.plan.dates)+'</p>'+r.plan.items.map(row=>'<p>'+row.map(esc).join(' · ')+'</p>').join('')
 let key=JSON.stringify(r.messages)
 if(old===key)return
 old=key
 let bottom=thread.scrollHeight-thread.scrollTop-thread.clientHeight<60
 thread.innerHTML=r.messages.map(m=>'<div class="'+(m.me?'mine':'bubble')+'"><small>'+esc(m.me?'You':m.from)+' · '+new Date(m.sent).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+'</small><div>'+esc(m.body)+'</div></div>').join('')||'<p>No messages yet. Say hello to your group.</p>'
 if(bottom)thread.scrollTop=thread.scrollHeight
 }
 paint(res)
 let sending=false
 async function send(body){
 if(sending||!body.trim())return
 sending=true
 try{let r=await api('send',id,{body});if(el.isConnected){paint(r);if($('compose').elements[0].value===body)$('compose').reset();notice.textContent=''}}catch(e){notice.textContent=e.message}finally{sending=false}
 }
 $('compose').onsubmit=e=>{e.preventDefault();send(e.target.elements[0].value)}
 $('quick').onclick=e=>{if(e.target.tagName==='BUTTON')send(e.target.textContent)}
 if(res.owner){
 $('copyInvite').onclick=async()=>{let url=location.origin+'/plan.html#'+id;try{await navigator.clipboard.writeText(url);notice.textContent='Invitation copied.'}catch{prompt('Copy this invitation',url)}}
 if(t)$('sync').onclick=async()=>{try{await api('update',id,{plan:snapshot(t)});paint(await api('read',id));notice.textContent='Shared schedule updated.'}catch(e){notice.textContent=e.message}}
 $('endRoom').onclick=async()=>{if(confirm('Permanently delete the shared schedule and all messages for this group?')){try{await api('close',id);active=false;if(t){delete t.room;chatSave(t)}else location.replace('/plan.html')}catch(e){notice.textContent=e.message}}}
 }
 let timer=setInterval(async()=>{
 if(!el.isConnected||!active){clearInterval(timer);return}
 if(!document.hidden&&!sending)try{let r=await api('read',id);if(!sending)paint(r);if(notice.textContent==='Reconnecting…')notice.textContent=''}catch(e){notice.textContent=e.message.includes('expired')?e.message:'Reconnecting…';if(e.message.includes('expired')){active=false;clearInterval(timer);thread.replaceChildren()}}
 },5000)
}
function boot(){
 if(incoming())return
 let ret=JSON.parse(sessionStorage.getItem('returnTrip')||'null');sessionStorage.removeItem('returnTrip')
 let id=location.hash.slice(1)||ret?.id
 if(id&&/^[a-f0-9-]{36}$/.test(id)){
 history.replaceState(null,'','#'+id)
 $('planner').hidden=true;$('home').hidden=false;$('trips').hidden=true
 $('home').innerHTML='<div class="box guest" id=room></div>'
 document.querySelector('header button').onclick=()=>location.assign('/plan.html?new=1')
 enter(id);return
 }
 if(ret&&data[ret.n]){n=ret.n;page=3}
 if(location.search==='?new=1')startSearch();else render()
}
window.addEventListener('hashchange',()=>location.reload())
