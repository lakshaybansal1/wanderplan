const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private,no-store'}})
export async function handle(req:Request,db:D1Database,user?:string){
 if(!user)return reply({error:'Sign in to access trip chat.'},401)
 if(req.headers.get('sec-fetch-site')==='cross-site'||req.headers.get('content-type')!=='application/json'||req.headers.get('x-wander')!=='1')return reply({},403)
 const raw=await req.text()
 if(raw.length>60000)return reply({error:'Trip is too large to share.'},413)
 const {action,id,body,plan}=JSON.parse(raw)||{}
 const query=(sql:string,...args:unknown[])=>db.prepare(sql).bind(...args)
 if(action==='check')return reply({ok:true})
 if(action==='create'||action==='update'){
 if(typeof plan?.name!=='string'||!Array.isArray(plan.items)||!plan.items.every((a:any)=>Array.isArray(a)&&a.length===3&&a.every((x:any)=>typeof x==='string')))return reply({},400)
 if(action==='create'){
 const key=crypto.randomUUID()
 await query('INSERT INTO rooms VALUES(?,?,?)',key,user,JSON.stringify(plan)).run()
 return reply({id:key})
 }}
 if(typeof id!=='string'||id.length!==36)return reply({},400)
 const room=await query('SELECT * FROM rooms WHERE id=?',id).first<{owner:string,plan:string}>()
 if(!room)return reply({error:'This invitation has expired.'},404)
 const owner=room.owner===user
 if(action==='update'||action==='close'){
 if(!owner)return reply({},403)
 if(action==='close')await query('DELETE FROM rooms WHERE id=?',id).run()
 else await query('UPDATE rooms SET plan=? WHERE id=?',JSON.stringify(plan),id).run()
 return reply({ok:true})
 }
 if(action==='send'){
 if(typeof body!=='string'||!body.trim()||body.length>800)return reply({},400)
 const sender=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id+user)))).map(x=>x.toString(16).padStart(2,'0')).join('')
 const now=Date.now()
 const count=await query('SELECT count(*) AS n FROM messages WHERE room=? AND sender=? AND sent>?',id,sender,now-60000).first<{n:number}>()
 if((count?.n||0)>=25)return reply({error:'Wait a minute before sending more.'},429)
 await query('INSERT INTO messages(room,sender,body,sent) VALUES(?,?,?,?)',id,sender,body.trim(),now).run()
 }else if(action!=='read')return reply({},400)
 const hash=async(u:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id+u)))).map(x=>x.toString(16).padStart(2,'0')).join('')
 const [mine,host]=await Promise.all([hash(user),hash(room.owner)])
 const log=await query('SELECT sender,body,sent FROM messages WHERE room=? ORDER BY id DESC LIMIT 100',id).all<{sender:string,body:string,sent:number}>()
 return reply({owner,plan:JSON.parse(room.plan),messages:log.results.reverse().map(m=>({body:m.body,sent:m.sent,me:m.sender===mine,from:m.sender===host?'Organizer':'Traveler '+m.sender.slice(0,5)}))})
}
