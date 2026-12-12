const $=id=>document.getElementById(id)
function track(kind,id){
 if(location.protocol==='file:'||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return
 let first=false
 if(kind==='view'){
 const day=new Date().toISOString().slice(0,10)
 try{first=localStorage.graveDay!==day;localStorage.graveDay=day}catch{}
 }
 fetch('/api/analytics',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,id,first}),keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{})
}
if(document.visibilityState==='visible')track('view')
else document.addEventListener('visibilitychange',function visible(){
 if(!document.hidden){track('view');document.removeEventListener('visibilitychange',visible)}
})
document.addEventListener('click',e=>{
 const link=e.target.closest('a')
 if(link?.closest('#links'))track('survivor')
 else if(link?.closest('#receipts'))track('commit')
 else if(link?.hostname==='aboubakarisar.tech')track('portfolio')
})
let audio,master,on=true,timer,bar=0
function tone(hz,duration,level,delay=0,attack=.025,type='sine'){
 const start=audio.currentTime+delay
 const osc=audio.createOscillator(),gain=audio.createGain()
 osc.type=type;osc.frequency.value=hz
 gain.gain.setValueAtTime(0,start)
 gain.gain.linearRampToValueAtTime(level,start+attack)
 gain.gain.exponentialRampToValueAtTime(.0001,start+duration)
 osc.connect(gain).connect(master)
 osc.start(start);osc.stop(start+duration+.05)
}
function ding(f=440){
 if(!master||!on||document.hidden)return
 const notes=({330:[293.66,220,146.83],660:[440,554.37,659.25,880],520:[659.25,987.77],800:[880,659.25,880],480:[392,493.88],185:[146.83,110]})[f]||[440,659.25]
 notes.forEach((n,i)=>{tone(n,1.35,.112,i*.115);tone(n*2.01,.52,.026,i*.115)})
}
function atmosphere(){
 const roots=[146.83,116.54,174.61,130.81]
 const root=roots[bar++%roots.length]
 for(const m of [1,1.5,2,3])tone(root*m,11,.045,0,2.8)
 tone(root*4,4,.03,2.8,.09)
 tone(root*3,4,.024,4.1,.09)
}
function setup(){
 audio=new AudioContext()
 master=audio.createGain();master.gain.value=.52;master.connect(audio.destination)
 const noise=audio.createBuffer(1,audio.sampleRate*6,audio.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 const wind=audio.createBufferSource(),filter=audio.createBiquadFilter(),lfo=audio.createOscillator(),depth=audio.createGain(),volume=audio.createGain()
 wind.buffer=noise;wind.loop=true;filter.type='bandpass';filter.frequency.value=390;filter.Q.value=.78
 lfo.frequency.value=.085;depth.gain.value=180;volume.gain.value=.19
 lfo.connect(depth).connect(filter.frequency);wind.connect(filter).connect(volume).connect(master)
 wind.start();lfo.start()
}
function syncSound(){
 clearInterval(timer)
 if(!audio)return
 if(!on||document.hidden){audio.suspend();return}
 audio.resume()
 if(!bar)atmosphere()
 timer=setInterval(atmosphere,7200)
}
$('sound').onclick=()=>{
 try{if(!audio)setup();on=!on;syncSound()
 $('sound').textContent='♫ Sound '+(on?'on':'off')
 $('sound').setAttribute('aria-pressed',String(on))
 if(on){track('sound');ding()}
 }catch{$('sound').textContent='Audio unavailable'}
}
function startSound(event){
 if(!on||document.hidden||audio?.state==='running'||event?.target===$('sound'))return
 try{if(!audio)setup();syncSound()}catch{on=false;$('sound').textContent='Audio unavailable';$('sound').setAttribute('aria-pressed','false')}
}
for(const type of ['click','keydown','pointerup'])document.addEventListener(type,startSound,true)
document.addEventListener('visibilitychange',()=>audio?syncSound():startSound())
startSound()
let pets=0
$('boo').onclick=()=>{$('secret').textContent=['Boo!','Bas kal finish karunga. (Tomorrow, I swear.)','Achievement unlocked: emotional support ghost.'][pets++%3];ding(800)}
for(let i=0;i<20;i++){const dot=document.createElement('i');dot.style.cssText='left:'+Math.random()*100+'%;top:'+(42+Math.random()*51)+'%;animation-delay:-'+Math.random()*5+'s';$('sky').append(dot)}
function count(id,n){
 let start=performance.now()
 function step(t){let f=Math.min(1,(t-start)/900);$(id).textContent=Math.round(n*(1-(1-f)**3));if(f<1)requestAnimationFrame(step)}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)$(id).textContent=n
 else requestAnimationFrame(step)
}
async function init(){
 const data=await (await fetch('data.json')).json()
 count('total',data.public+data.classified);count('shipped',data.portfolio)
 const plots=data.plots
 const years=p=>p.dates?[...new Set(p.dates.map(d=>d.slice(0,4)))].join(' – '):'Sealed'
 const sealed=Array.from({length:data.classified},(_,i)=>({name:'🔒 Classified #'+String(i+1).padStart(2,'0'),category:'Classified',cause:['Even the obituary is under NDA.','The only public endpoint is this joke.','My most successful feature was keeping quiet.','The demo is available exclusively to my rubber duck.'][i%4],skill:'I learned where a public portfolio should stop.'}))
 const list=plots.concat(sealed)
 const [search,language,year,category]=document.querySelectorAll('.filters > *')
 const options=(el,label,values)=>{el.add(new Option(label,''));for(let v of new Set(values))el.add(new Option(v,v))}
 options(language,'All languages',plots.map(p=>p.language).filter(Boolean).sort())
 options(year,'All years',plots.flatMap(p=>p.dates.map(d=>+d.slice(0,4))).flatMap((a,i,arr)=>i%2?[]:Array.from({length:arr[i+1]-a+1},(_,j)=>a+j)).sort().reverse())
 options(category,'All categories',list.map(p=>p.category))
 let limit=9,filtered,current,counts={},local=true,busy=false,offline=false
 let memory={}
 try{window.localStorage.setItem('graveCheck','1');window.localStorage.removeItem('graveCheck');memory=window.localStorage}catch{}
 let visitor=memory.graveVisitor||crypto.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,()=>Math.floor(Math.random()*16).toString(16))
 memory.graveVisitor=visitor
 const key=(p,k)=>k+':'+p.name
 const score=(p,k='vote')=>counts[key(p,k)]||0
 function paintCard(el,tile,gold){
 el.classList.toggle('relic',gold)
 el.style.setProperty('--col',(tile%3)*50+'%')
 el.style.setProperty('--lineY',Math.floor(tile/3)*(gold?50:20)+'%')
 }
 function tile(p,place){
 const live=!!p.url, sealed=p.category==='Classified'
 const b=document.createElement(live?'a':'button')
 b.className='monument'
 b.dataset.category=p.category
 if(live){b.href='https://'+p.url;b.target='_blank';b.rel='noopener'}
 else b.onclick=()=>openPlot(p)
 paintCard(b,sealed?8:p.art??0,live||sealed)
 function part(tag,cls,value){
 const el=document.createElement(tag);el.className=cls;el.textContent=value;b.append(el);return el
 }
 const title=p.name.replace(/^🔒\s*/,'')
 part('span','mural','').setAttribute('aria-hidden','true')
 part('small','inscription',place?'№ '+place+'  ·  Revival':p.category)
 part('strong','engraved',title)
 if(!live&&!sealed)part('span','lifespan',[years(p),p.language].filter(Boolean).join('  ·  '))
 if(p.commits)part('span','epitaph','“'+p.commits[0].message+'”')
 part('span','tale',p.cause)
 const foot=part('span','tally','')
 if(sealed||live)foot.textContent=live?'Visit project ↗':'Read sealed record  →'
 else{
 b.dataset.slug=p.name
 foot.innerHTML='<span><u aria-hidden="true"></u><b></b> candles</span><span>↟ <b></b> votes</span><span class="inspect">Read →</span>'
 updateCard(b,p)
 }
 if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
 b.onpointermove=e=>{
 const r=b.getBoundingClientRect()
 b.style.setProperty('--rx',(0.5-(e.clientY-r.top)/r.height)*6+'deg')
 b.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*7+'deg')
 }
 b.onpointerleave=()=>{b.style.removeProperty('--rx');b.style.removeProperty('--ry')}
 }
 return b
 }
 function updateCard(b,p){
 const [c,v]=b.querySelectorAll('.tally b')
 c.textContent=score(p,'candle');v.textContent=score(p)
 c.nextSibling.textContent=score(p,'candle')===1?' candle':' candles'
 v.nextSibling.textContent=score(p)===1?' vote':' votes'
 b.classList.toggle('burning',score(p,'candle')>0)
 }
 let pick=1
 function confession(){
 const p=plots[pick],c=p.commits[0]
 $('quote').textContent='“'+c.message+'”'
 $('byline').textContent=p.name+'  /  '+c.date+'  /  '+c.sha.slice(0,7)
 $('punch').textContent=p.cause
 }
 confession()
 $('shuffle').onclick=()=>{pick=(pick+1+Math.floor(Math.random()*(plots.length-1)))%plots.length;confession();ding(480)}
 $('evidence').onclick=()=>openPlot(plots[pick])
 const markers=[]
 ;[[.53,.695],[.803,.732],[.911,.595]].forEach(([x,y],i)=>{
 const p=plots[i];if(!p)return
 const b=document.createElement('button')
 b.className='marker';b.style.left=x*100+'%';b.style.top=y*100+'%'
 b.setAttribute('aria-label','Explore '+p.name)
 b.innerHTML='<span>'+p.name+'</span>'
 b.onclick=()=>openPlot(p)
 $('markers').append(b);markers.push(b)
 })

 $('next').onclick=()=>{
 const pool=filtered.filter(p=>!!p.dates===!!current.dates)
 if(pool.length)openPlot(pool[(pool.indexOf(current)+1)%pool.length])
 }
 function render(){
 filtered=list.filter(p=>(!language.value||p.language===language.value)&&(!year.value||p.dates&&+year.value>=+p.dates[0].slice(0,4)&&+year.value<=+p.dates[1].slice(0,4))&&(!category.value||p.category===category.value)&&[p.name,p.skill,p.cause,p.commits?.map(c=>c.message).join(" "),p.language,p.category].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()))
 $('count').textContent=filtered.length?Math.min(limit,filtered.length)+' / '+filtered.length+' plots':'No ghosts found'
 $('rows').replaceChildren(...filtered.slice(0,limit).map(p=>tile(p)))
 $('more').hidden=filtered.length<=limit
 }
 for(let el of [search,language,year,category])el.oninput=()=>{limit=9;render()}
 $('clear').onclick=()=>{for(let el of [search,language,year,category])el.value='';limit=9;render()}
 $('more').onclick=()=>{limit+=9;render()}
 const modal=document.querySelector('dialog')
 function buttons(){
 for(let k of ['vote','candle']){
 const done=memory[(local?'demo':'shared')+key(current,k)]
 $(k).textContent=(k==='vote'?done?'✓ Voted':'Vote to revive':done?'Candle lit':'Light a candle')+' · '+score(current,k)
 $(k).classList.toggle('lit',!!done);$(k).disabled=!!done||busy||offline
 }
 }
 function openPlot(p){
 current=p;if(p.commits)track('open',p.name);ding(330);paintCard($('picture'),p.art??8,!p.commits)
 $('meta').textContent=[years(p),p.language,p.category].filter(Boolean).join(' · ')
 for(let k of ['name','cause','skill'])$(k).textContent=p[k]
 const proof=$('receipts');proof.replaceChildren();proof.hidden=!p.commits
 $('verdict').textContent=p.commits?'THE ROAST':'SEALED RECORD'
 if(p.commits){
 const msg=document.createElement('blockquote')
 msg.textContent='“'+p.commits[0].message+'”'
 proof.append(msg)
 for(const c of p.commits){
 const a=document.createElement('a')
 a.href='https://github.com/AboubakarArisar/'+p.name+'/commit/'+c.sha
 a.target='_blank';a.rel='noopener'
 a.textContent=c.sha.slice(0,7)+' ↗  '+c.date+(c.message!==p.commits[0].message?' · '+c.message:'')
 proof.append(a)
 }
 }
 $('source').hidden=!p.dates
 if(p.dates)$('source').href='https://github.com/AboubakarArisar/'+p.name+'/commits'
 else $('source').removeAttribute('href')
 modal.querySelector('.actions').hidden=!p.dates
 $('notice').textContent=!p.dates?'Sealed for good.':statusText()
 $('next').hidden=filtered.filter(item=>!!item.dates===!!p.dates).length<2
 buttons();if(!modal.open)modal.showModal();modal.scrollTop=0
 }
 $('close').onclick=()=>modal.close()
 modal.onclick=e=>{const r=modal.getBoundingClientRect();if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()}
 $('dig').onclick=()=>{track('dig');ding(185);let pool=filtered.filter(p=>p.dates&&p!==current);if(!pool.length)pool=plots;openPlot(pool[Math.floor(Math.random()*pool.length)])}
 const statusText=()=>offline?'Voting unavailable. Reload to retry.':local?'Demo · Counts saved in this browser only.':'Community totals · One of each per browser.'
 function rank(){
 for(const b of $('rows').querySelectorAll('[data-slug]'))updateCard(b,plots.find(p=>p.name===b.dataset.slug))
 markers.forEach((b,i)=>b.classList.toggle('burning',score(plots[i],'candle')>0))
 let top=plots.filter(p=>score(p)).sort((a,b)=>score(b)-score(a)).slice(0,5)
 $('mode').textContent=statusText()
 $('rank').replaceChildren(...top.map((p,i)=>tile(p,i+1)))
 if(!top.length)$('rank').innerHTML='<a href="#plots">No votes yet. Pick the first comeback ↑</a>'
 }
 async function request(payload){
 const res=await fetch('/api/tribute',payload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{})
 if(!res.ok)throw Error()
 return res.json()
 }
 for(let kind of ['candle','vote'])$(kind).onclick=async()=>{
 const p=current;busy=true;buttons()
 try{
 if(local){counts[key(p,kind)]=1;memory.graveCounts=JSON.stringify(counts)}
 else counts=(await request({id:p.name,kind,visitor})).counts
 memory[(local?'demo':'shared')+key(p,kind)]='1'
 ding(kind==='vote'?660:520);rank()
 if(current===p)$('notice').textContent=kind==='vote'?'Vote recorded. I can feel a deadline forming.':'One less dark corner of GitHub.'
 }catch{$('notice').textContent='Couldn’t save. Try again.'}
 finally{busy=false;buttons()}
 }
 render()
 $('safe').textContent=data.links.length+' public picks from '+data.portfolio+' portfolio projects. The rest stay off the tour.'
 for(const [name,cause,url,art] of data.links)$('links').append(tile({name,cause,url,art,category:'Survivor'}))
 const m=data.metrics
 $('figures').innerHTML=[[m.median+' days','Median commit span'],[m.single,'One-day histories'],[data.portfolioNames,'Repos named after portfolios']].map(([num,label])=>'<div><strong>'+num+'</strong>'+label+'</div>').join('')
 
 $('stats').textContent=data.public+' public repos. '+data.classified+' classified. '+data.portfolioNames+' public names contain “portfolio”. JavaScript led my GitHub searches ('+data.js+'), followed by TypeScript ('+data.ts+'). Across '+m.sample+' public repos with both commit dates, the median span was '+m.median+' days and the average was '+m.mean+' days. '+m.single+' fit into one day. The busiest month for last commits was '+m.peak[0]+' ('+m.peak[1]+'). These are inclusive calendar spans, not days worked. The portfolio-to-repo ratio is '+(100*data.portfolio/(data.public+data.classified)).toFixed(1)+'%. One product can take several repos.'
 for(let [label,items] of Object.entries(data.tools))$('tools').innerHTML+='<p><b>'+label+'</b>'+items+'</p>'
 busy=true
 try{const result=await request();local=!!result.local;counts=local?JSON.parse(memory.graveCounts||'{}'):result.counts}
 catch{offline=true}
 busy=false;rank();if(current){buttons();if(current.dates)$('notice').textContent=statusText()}
}
init().catch(()=>{$('count').textContent='Archive unavailable. Reload to retry.'})
