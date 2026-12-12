import data from '../public/data.json' with {type:'json'}
const allowed=new Set(data.plots.map(p=>p.name))
const hash='graveyard:v1'
export default async function handler(req,res){
 const send=(code,value)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(value))}
 const {UPSTASH_REDIS_REST_URL:url,UPSTASH_REDIS_REST_TOKEN:token}=process.env
 if(!url||!token)return send(200,{local:true})
 async function db(cmd){
 const response=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(cmd),signal:AbortSignal.timeout(5000)})
 const result=await response.json()
 if(!response.ok||result.error)throw Error()
 return result.result
 }
 try{
 if(req.method==='POST'){
 const {id,kind,visitor}=req.body||{}
 if(!allowed.has(id)||!['candle','vote'].includes(kind)||typeof visitor!=='string'||!/^[a-f0-9-]{36}$/.test(visitor))return send(400,{error:true})
 const field=kind+':'+id
 await db(['EVAL',"if redis.call('SADD',KEYS[1],ARGV[1])==1 then redis.call('HINCRBY',KEYS[2],ARGV[2],1) end return 1",'2',hash+':seen:'+field,hash,visitor,field])
 }else if(req.method!=='GET')return send(405,{error:true})
 const arr=await db(['HGETALL',hash])
 const counts={}
 for(let i=0;i<arr.length;i+=2)counts[arr[i]]=Number(arr[i+1])
 send(200,{counts})
 }catch{send(503,{error:true})}
}
