import { DurableObject } from 'cloudflare:workers'
import data from './public/data.json'
const allowed=new Set(data.plots.map(p=>p.name))
const reply=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}})
export class Poll extends DurableObject {
 constructor(ctx,env){
 super(ctx,env)
 this.sql=ctx.storage.sql
 this.sql.exec('CREATE TABLE IF NOT EXISTS ballots (field TEXT, visitor TEXT, PRIMARY KEY(field,visitor))')
 }
 async fetch(request){
 if(request.method==='POST'){
 const {kind,id,visitor}=await request.json()
 this.sql.exec('INSERT OR IGNORE INTO ballots(field,visitor) VALUES (?,?)',kind+':'+id,visitor)
 }
 const counts={}
 for(const row of this.sql.exec('SELECT field, COUNT(*) AS total FROM ballots GROUP BY field'))counts[row.field]=row.total
 return reply({counts})
 }
}
export default {
 async fetch(req,env){
 const url=new URL(req.url)
 if(url.pathname!=='/api/tribute')return new Response('Not found',{status:404})
 if(!['POST','GET'].includes(req.method))return reply({error:true},405)
 if(req.method==='POST'){
 if(req.headers.get('Origin')!==url.origin||!req.headers.get('Content-Type')?.startsWith('application/json'))return reply({error:true},403)
 if(Number(req.headers.get('Content-Length'))>1024)return reply({error:true},413)
 const {id,kind,visitor}=await req.clone().json().catch(()=>null)||{}
 if(!allowed.has(id)||!['candle','vote'].includes(kind)||typeof visitor!=='string'||!/^[a-f0-9-]{36}$/.test(visitor))return reply({error:true},400)
 }
 return env.POLL.get(env.POLL.idFromName('community')).fetch(req)
 }
}