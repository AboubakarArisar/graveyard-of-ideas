import http from 'node:http'
import {readFile} from 'node:fs/promises'
import api from './api/tribute.js'
http.createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname
 if(path==='/api/tribute'){
 let body=''
 for await(const chunk of req){body+=chunk;if(body.length>1024)return res.writeHead(413).end()}
 try{req.body=JSON.parse(body||'{}')}catch{return res.writeHead(400).end()}
 return api(req,res)
 }
 const file=path==='/'?'index.html':path.slice(1)
 if(!/^[a-z]+\.(js|html|css|json|svg|png|txt)$/.test(file))return res.writeHead(404).end()
 try{const data=await readFile('public/'+file);res.setHeader('Content-Type',({'html':'text/html','css':'text/css','js':'text/javascript','json':'application/json','png':'image/png','txt':'text/plain','svg':'image/svg+xml'})[file.split('.')[1]]+';charset=utf-8');res.end(data)}catch{res.writeHead(404).end()}
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'))
