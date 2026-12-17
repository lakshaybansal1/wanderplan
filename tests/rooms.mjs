import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {handle} from '../app/api/trip/service.ts'
const sql=new DatabaseSync(':memory:')
sql.exec(readFileSync('drizzle/0000_brief_black_tarantula.sql','utf8'))
const db={prepare(q){const s=sql.prepare(q);return {bind(...a){return {first:()=>s.get(...a),all:()=>({results:s.all(...a)}),run:()=>s.run(...a)}}}}}
async function call(user,action,payload={},status=200){
 let req=new Request('https://test.invalid/api/trip',{method:'POST',headers:{'content-type':'application/json','x-wander':'1'},body:JSON.stringify({action,...payload})})
 let r=await handle(req,db,user);assert.equal(r.status,status);return r.json()
}
const plan={name:'Paris',dates:'June',items:[['Jun 12','09:00','Louvre']]}
await call(null,'create',{plan},401)
let {id}=await call('host','create',{plan})
await call(null,'read',{id},401)
await call('guest','read',{id:crypto.randomUUID()},404)
await call('guest','update',{id,plan},403)
await call('guest','close',{id},403)
await call('guest','send',{id,body:' '},400)
await call('guest','send',{id,body:'Looks good!'})
let r=await call('host','send',{id,body:'See you'})
assert.equal(r.messages[0].me,false)
assert.equal(r.messages[1].me,true)
assert.equal((await call('guest','read',{id})).messages[1].body,'See you')
await call('host','update',{id,plan:{...plan,name:'Updated'}})
assert.equal((await call('guest','read',{id})).plan.name,'Updated')
let other=await call('host','create',{plan})
assert.equal((await call('host','read',other)).messages.length,0)
for(let i=0;i<24;i++)await call('guest','send',{id,body:'Hi'})
await call('guest','send',{id,body:'Too many'},429)
await call('host','close',{id})
await call('guest','read',{id},404)
assert.equal(sql.prepare('select count(*) as n from messages').get().n,0)
console.log('Passed: auth, invitations, organizer controls, message exchange, group isolation, plan updates, rate limit and revocation')
