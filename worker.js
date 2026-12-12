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
 async analytics(request){
 const day=new Date().toISOString().slice(0,10)
 this.sql.exec('CREATE TABLE IF NOT EXISTS traffic (day TEXT, metric TEXT, total INTEGER, PRIMARY KEY(day,metric))')
 if(request.method==='POST'){
 const {kind,id,first}=await request.json()
 const inc=key=>this.sql.exec('INSERT INTO traffic VALUES (?,?,1) ON CONFLICT(day,metric) DO UPDATE SET total=total+1',day,key)
 inc(kind==='open'?'open:'+id:kind)
 if(kind==='view'&&first===true)inc('visitors')
 return reply({day})
 }
 const days={}
 for(const r of this.sql.exec('SELECT * FROM traffic ORDER BY day DESC')){
 days[r.day]??={}
 days[r.day][r.metric]=r.total
 }
 return reply({day,days})
 }
 async fetch(request){
 if(new URL(request.url).pathname==='/api/analytics')return this.analytics(request)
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
 const stats=url.pathname==='/api/analytics'
 if(!stats&&url.pathname!=='/api/tribute')return new Response('Not found',{status:404})
 if(!['POST','GET'].includes(req.method))return reply({error:true},405)
 if(req.method==='POST'){
 if(req.headers.get('Origin')!==url.origin||!req.headers.get('Content-Type')?.startsWith('application/json'))return reply({error:true},403)
 if(Number(req.headers.get('Content-Length'))>1024)return reply({error:true},413)
 const {id,kind,visitor}=await req.clone().json().catch(()=>null)||{}
 if(stats){
 if(!['view','open','sound','dig','portfolio','commit','survivor'].includes(kind)||(kind==='open'&&!allowed.has(id)))return reply({error:true},400)
 }else if(!allowed.has(id)||!['candle','vote'].includes(kind)||typeof visitor!=='string'||!/^[a-f0-9-]{36}$/.test(visitor))return reply({error:true},400)
 }
 return env.POLL.get(env.POLL.idFromName(stats?'traffic':'community')).fetch(req)
 }
}