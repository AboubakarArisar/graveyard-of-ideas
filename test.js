import test from 'node:test'
import assert from 'node:assert/strict'
import api from './api/tribute.js'
import data from './public/data.json' with {type:'json'}
test('public plots have unique slugs, dates and lessons',()=>{
 assert.equal(new Set(data.plots.map(p=>p.name)).size,data.plots.length)
 assert.equal(typeof data.classified,'number')
 for(const p of data.plots){
 assert.match(p.name,/^[a-zA-Z0-9._-]+$/)
 assert.ok(p.skill&&p.cause&&Date.parse(p.dates[0])<=Date.parse(p.dates[1]))
 }
})
test('demo, invalid requests and shared response',async t=>{
 const req={method:'GET'},res={writeHead(code){this.code=code},end(s){this.body=JSON.parse(s)}}
 delete process.env.UPSTASH_REDIS_REST_URL
 await api(req,res);assert.equal(res.body.local,true)
 process.env.UPSTASH_REDIS_REST_URL='https://mock.invalid'
 process.env.UPSTASH_REDIS_REST_TOKEN='dummy'
 req.method='POST';req.body={kind:'vote',id:'unknown',visitor:crypto.randomUUID()}
 await api(req,res);assert.equal(res.code,400)
 req.body.id=data.plots[0].name
 const calls=[]
 t.mock.method(globalThis,'fetch',async(url,opts)=>{
 const cmd=JSON.parse(opts.body);calls.push(cmd[0])
 return Response.json({result:cmd[0]==='EVAL'?1:['vote:'+req.body.id,'1']})
 })
 await api(req,res);assert.equal(res.body.counts['vote:'+req.body.id],1)
 assert.deepEqual(calls,['EVAL','HGETALL'])
})

test('every story cites its public commits',()=>{
 for(const p of data.plots){
 assert.ok(p.commits.length)
 for(const c of p.commits){assert.match(c.sha,/^[a-f0-9]{40}$/);assert.ok(c.message&&Date.parse(c.date))}
 }
})