import React,{useState as state,useEffect as effect,useMemo as memo,useRef as ref} from 'react'
import {createRoot} from 'react-dom/client'
import {Map as MapIcon,TrainFront,Bookmark,CircleHelp,Clock3,Layers,Maximize,Box,LocateFixed,Scan,ChevronRight,ChevronDown,ArrowRight,SlidersHorizontal,Route,Info,MapPin,Crosshair,X,Search,Check,Plus,Minus,Radio,Pause,Play,RotateCcw,ArrowLeft,ExternalLink,Minimize,Navigation,CalendarDays,PanelLeftClose} from 'lucide-react'
import {stops,colors,groups,numbers,trains,featured,search,timetable,dayLabel,iso,snapshot,clock} from './rail'
import {createRadar} from './map'
import {Logo,Train} from './train'
import './style.css'

const fmt=n=>n.toLocaleString('en-IN')
const ntes='https://enquiry.indianrail.gov.in/ntes/'
const readSaved=()=>{try{return new Set(JSON.parse(localStorage.trainRadar||'[]'))}catch{return new Set()}}
const IconButton=({title,children,...props})=><button type="button" title={title} aria-label={title} {...props}>{children}</button>
const Dot=({k})=><i className="dot" style={{background:colors[k]}}/>
function Row({t,select,hover}){
 const short=s=>({NZM:'H. Nizamuddin',CSMT:'Mumbai',SBC:'Bengaluru',SDAH:'Sealdah',RKMP:'Rani Kamlapati',SMVB:'Bengaluru',MMCT:'Mumbai',TVC:'Trivandrum'}[s[0]]||s[1])
 return <button className="row" onClick={()=>select(t)} onMouseEnter={()=>hover(t.id)} onMouseLeave={()=>hover('')}>
  <Train k={t.type}/><div className="summary"><span className="num" style={{color:colors[t.type]}}><Dot k={t.type}/>{t.no}{t.report?' • Reported':t.d?'':''}</span>
   <strong>{t.name}</strong><small title={t.from[1]+' to '+t.to[1]}><span>{short(t.from)}</span><ArrowRight/><span>{short(t.to)}</span></small></div>
  <ChevronRight className="chevron"/></button>
}
function Detail({train:t,back,save,saved,radar,report,lookup,busy,follow,onFollow}){
 const [riding,ride]=state(false),[fix,gps]=state('')
 effect(()=>{
  if(!riding)return
  let active=true
  const id=navigator.geolocation.watchPosition(p=>{
   if(!active)return
   const c=p.coords
   if(c.longitude<65||c.longitude>99||c.latitude<5||c.latitude>39){gps('Device outside the India map.');ride(false);return}
   gps('Device accuracy ±'+Math.ceil(c.accuracy)+' m · '+new Date(p.timestamp).toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata'})+' IST')
   radar.current.ride([c.longitude,c.latitude])
  },()=>{gps('GPS unavailable. Check location permissions.');ride(false)},{enableHighAccuracy:true,timeout:20000,maximumAge:3000})
  return()=>{active=false;navigator.geolocation.clearWatch(id);radar.current?.ride(null)}
 },[riding])
 const from=t.from[1],to=t.to[1],total=t.distance
 const live=!!t.report
 return <section className="detail panel">
 <div className="mobileHandle"/><div className="dtHead"><button onClick={back}><ArrowLeft/>Back</button><span>Train details</span><IconButton title={saved?'Remove from saved':'Save train'} className={saved?'saved':''} onClick={save}><Bookmark fill={saved?'currentColor':'none'}/></IconButton></div>
 <div className="detailScroll"><div className="hero"><Train k={t.type}/><div><span className="num" style={{color:colors[t.type]}}><Dot k={t.type}/>{t.no}</span><h2>{t.name}</h2></div></div>
 <div className="endpoints"><span>{from}</span><ArrowRight/><span>{to}</span></div>
 <div className="infoCard">
 <b>{live?'Latest report':t.pos?'Timetable estimate':'Scheduled service'}</b>
 {live?<><p>{t.report.source} · {new Date(t.report.at).toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata'})} IST</p><p>{t.report.label||'Reported coordinates'}{t.report.delay!=null?' · '+t.report.delay+' min delay':''}</p></>:t.pos?<><p>{t.halt?'At ':'Next stop '}{stops[t.t[t.i]][1]} · {clock(t.t[t.i+1])}</p>
 {total>0&&<><div className="track"><i style={{width:Math.min(100,t.km/total*100)+'%'}}/></div><small>{fmt(Math.floor(t.km))} of {fmt(total)} km · {dayLabel(t.d)} departure</small></>}</>:<p>No estimated position at this time.</p>}
 </div>
 <div className="pair"><button onClick={()=>{ride(false);if(follow)onFollow();radar.current.fit(t)}}><Route/>Full route</button>
 {t.pos&&<button className={follow?'active':''} onClick={()=>{ride(false);onFollow()}}><Crosshair/>{follow?'Following':'Follow train'}</button>}</div>
 {navigator.geolocation&&<div className="ride"><button onClick={()=>{if(follow)onFollow();gps(riding?'':'Waiting for your device…');ride(!riding)}}><Navigation/>{riding?'Stop using my GPS':'On board? Follow my GPS'}</button>
 <small>{fix||'Your device only. No public location sharing.'}</small></div>}
 {lookup&&<button className="lookup" disabled={busy} onClick={report}><Radio/>{busy?'Checking report…':'Check latest location'}</button>}
 <a className="verify" href={ntes} target="_blank" rel="noopener noreferrer">Check running status on NTES <ExternalLink/></a>
 <div className="schedule"><h3>Timetable <span>{t.t.length/4} stops</span></h3>
 <p>{t.days===127?'Daily':['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].filter((_,i)=>t.days&(1<<i)).join(' · ')} · IST</p>
 {Array.from({length:t.t.length/4},(_,index)=>{
  let i=index*4,s=stops[t.t[i]],day=1+Math.floor(t.t[i+1]/1440)
  return <button key={i} className={'stop '+(!live&&t.i===i?'upcoming':'')} onClick={()=>{if(follow)onFollow();radar.current.center([s[2],s[3]],11)}}>
   <span><b>{s[1]}</b><small>{s[0]} · Day {day}</small></span>
   <span>{clock(t.t[i+(i===0?2:1)])}{i!==0&&i<t.t.length-4&&<small>Dep {clock(t.t[i+2])}</small>}</span>
  </button>
 })}
 </div>
 </div></section>
}
function App(){
 const [now,setNow]=state(Date.now),[time,changeTime]=state(null),[playing,play]=state(false)
 const [tab,setTab]=state('map'),[selected,choose]=state(null),[query,type]=state(''),[saved,star]=state(readSaved),[expanded,expand]=state(false)
 const [filter,setFilter]=state(null),[menu,open]=state(''),[layers,setLayers]=state({tracks:true,labels:true}),[three,tilt]=state(false)
 const [hover,over]=state(''),[message,say]=state(''),[user,locate]=state(null),[soft,software]=state(false),[limited,limit]=state(false)
 const [lookup,allow]=state(false),[busy,loading]=state(false),[reports,receive]=state({}),[feed,setFeed]=state(false),[liveOnly,setLive]=state(false),[follow,track]=state(false)
 const [count,more]=state(45),[big,full]=state(false),[collapsed,hide]=state(false)
 const radar=ref(),el=ref(),canvas=ref(),input=ref(),latest=ref(),modal=ref(),listEl=ref()
 const snap=snapshot(now),sim={...snap,minute:time??snap.minute}
 effect(()=>{const id=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(id)},[])
 effect(()=>{if(playing){const id=setInterval(()=>changeTime(t=>((t??Math.floor(snap.minute))+1)%1440),1000);return()=>clearInterval(id)}},[playing])
 effect(()=>{if(message){let id=setTimeout(()=>say(''),4200);return()=>clearTimeout(id)}},[message])
 effect(()=>{
  if(location.protocol==='file:')return
  let closed=false,id
  async function update(){
   try{
    let r=await fetch('/api/status',{cache:'no-store',signal:AbortSignal.timeout(11000)})
    if(!r.ok)return
    let d=await r.json()
    if(closed)return
    allow(!!d.lookup);setFeed(!!d.bulk)
    if(d.bulk){
     if(d.error)limit(true)
     if(d.positions)receive(prev=>({...prev,...Object.fromEntries(d.positions.map(p=>[p.no,p]))}))
     id=setTimeout(update,60000)
    }
   }catch{if(!closed)id=setTimeout(update,90000)}
  }
  update();return()=>{closed=true;clearTimeout(id)}
 },[])
 const all=memo(()=>{
  const result=timetable(sim)
  if(time!==null)return result
  const seen=new Set()
  return result.map(t=>{
   let r=reports[t.no]
   if(!r||now-r.at>300000||seen.has(t.no))return t
   seen.add(t.no)
   return {...t,pos:[r.lon,r.lat],report:r,id:t.id}
  }).sort((a,b)=>+!!b.report-+!!a.report)
 },[Math.floor(sim.minute*6),sim.day,reports,time!==null])
 const current=selected&&(all.find(t=>t.id===selected.id)||all.find(t=>t.no===selected.no))
 const matches=memo(()=>{
  let a=all.filter(t=>(filter===null||filter===t.type)&&(!liveOnly||t.report)&&(tab!=='saved'||saved.has(t.no)))
  return search(a,query)
 },[all,filter,tab,saved,query,liveOnly])
 const active=memo(()=>matches.filter(t=>t.pos),[matches])
 const overview=tab==='map'&&!query
 const shown=overview?featured(active):matches.slice(0,count)
 const numReports=all.filter(t=>t.report).length
 const mapList=memo(()=>{
  let first=featured(active),a=new Set(first.map(t=>t.id))
  const rank=t=>t.report?-10:(Number(t.no)*15485863%7919)/[16,34,22,1,1][t.type]
  return [...first,...active.filter(t=>!a.has(t.id)).sort((a,b)=>rank(a)-rank(b))]
 },[active])
 const close=()=>{open('');over('')}
 const back=()=>{choose(null);track(false);close();radar.current?.reset()}
 function navigate(to){back();type('');setTab(to);expand(to!=='map');setFilter(null);setLive(false);hide(false)}
 function select(t){close();choose(t);track(false);hide(false);input.current?.blur();radar.current.fit(t)}
 function searchInput(s){type(s);choose(null);track(false);close();expand(!!s);hide(false);if(tab==='saved'&&s)setTab('all')}
 function resetMap(){back();if(tab==='map'){type('');expand(false)}}
 function save(){
  const next=new Set(saved)
  if(next.has(current.no))next.delete(current.no);else next.add(current.no)
  star(next)
  try{localStorage.trainRadar=JSON.stringify([...next])}catch{say('Saved for this session only.')}
 }
 function locationToggle(){
  close()
  if(user){locate(null);return}
  if(!navigator.geolocation)return say('Location is unavailable on this device.')
  say('Finding your location…')
  navigator.geolocation.getCurrentPosition(({coords:{longitude,latitude}})=>{
   if(longitude<65||longitude>99||latitude<5||latitude>39)return say('Your location is outside the rail map.')
   locate([longitude,latitude]);track(false);radar.current.center([longitude,latitude],10);say('')
  },()=>say('Location unavailable. Check your browser permissions.'),{timeout:12000})
 }
 async function checkReport(){
  if(busy)return
  const no=current.no
  loading(true)
  try{
   const res=await fetch('/api/report/'+no,{signal:AbortSignal.timeout(12500)})
   if(!res.ok)return say(res.status===429?'Lookup limit reached. Try again later.':'No recent verified report for this train. Check NTES.')
   const p=await res.json()
   if(p.no!==no||!Number.isFinite(p.at))throw Error()
   receive(old=>({...old,[no]:p}));play(false);changeTime(null);say('Latest report received.')
   if(latest.current.current?.no===no)radar.current.center([p.lon,p.lat],9)
  }catch{say('Could not reach the live service. Try again later.')}finally{loading(false)}
 }
 latest.current={select,current,blank(){close();input.current?.blur();if(!current&&tab==='map'&&!query)expand(false)},
 key(e){
   if(e.key==='/'&&document.activeElement!==input.current&&menu!=='help'){e.preventDefault();hide(false);requestAnimationFrame(()=>input.current?.focus())}
   if(e.key==='Escape'){if(menu){close();return}if(current)back();else if(query)searchInput('');else navigate('map');input.current?.blur()}
 }}
 effect(()=>{
  radar.current=createRadar(el.current,canvas.current,{select:t=>latest.current.select(t),blank:()=>latest.current.blank(),pitch:tilt,tiles:()=>limit(true),offline:()=>software(true)})
  const key=e=>latest.current.key(e)
  const change=()=>full(!!document.fullscreenElement)
  document.addEventListener('keydown',key);document.addEventListener('fullscreenchange',change)
  return()=>{radar.current.destroy();document.removeEventListener('keydown',key);document.removeEventListener('fullscreenchange',change)}
 },[])
 effect(()=>{radar.current.update({...layers,list:mapList,selected:current,hover,user})
  if(follow&&current?.pos)radar.current.center(current.pos,Math.max(8,radar.current.zoomLevel()))
 },[layers,mapList,current,hover,user,follow])
 effect(()=>{more(45);listEl.current?.scrollTo(0,0)},[query,filter,tab,liveOnly])
 effect(()=>{if(menu==='help')modal.current.showModal();else modal.current.close()},[menu])
 const toggle=k=>open(menu===k?'':k)
 const modes=[['map',MapIcon,'Radar map'],['all',TrainFront,'All trains'],['saved',Bookmark,'Saved']]
 const pick=k=>{setFilter(k===filter?null:k);close();if(current)back()}
 return <main>
 <header>
  <button className="brand" onClick={()=>navigate('map')}><Logo/><span>Train Radar <em>India</em></span></button>
  <nav aria-label="Main navigation">{modes.map(([k,I,label])=><button key={k} className={tab===k?'active':''} aria-current={tab===k?'page':undefined} onClick={()=>navigate(k)}><I/>{label}{k==='saved'&&saved.size>0&&<sup>{saved.size}</sup>}</button>)}</nav>
  <div className="utilities"><span className="clock"><Clock3/>{clock(snap.minute)}<span>IST</span></span>
  <IconButton title="About the map" onClick={()=>open('help')}><CircleHelp/></IconButton></div>
 </header>
 <div className="stage">
 <div className="basemap" ref={el} aria-label="Interactive map of Indian rail services"/><canvas className="overlay" ref={canvas}/>
 {['layers','filters','time'].includes(menu)&&<div className="dismiss" onClick={close}/>}
 <aside className={(expanded?'expanded ':'')+(current?'details ':'')+(collapsed?'collapsed ':'')}>
  <div className="searchBar panel">
   <Search/><input ref={input} aria-label="Search trains and stations" placeholder="Search train, number or station" value={query} onChange={e=>searchInput(e.target.value)} onFocus={()=>{close();hide(false)}} onKeyDown={e=>{if(e.key==='Enter'&&query&&matches.length)select(matches[0])}}/>
   {query?<IconButton title="Clear search" onClick={()=>{searchInput('');radar.current.reset()}}><X/></IconButton>:<kbd>/</kbd>}
  </div>
  {current?<Detail key={current.id} train={current} back={back} save={save} saved={saved.has(current.no)} radar={radar} report={checkReport} lookup={lookup} busy={busy} follow={follow} onFollow={()=>track(!follow)}/>:
  <section className={'panel list '+(overview?'short':'long')}>
   <button className="mobileHandle" aria-label="Toggle train list" onClick={()=>expand(!expanded)}/>
   <div className="title">
    <button onClick={()=>innerWidth<780?expand(!expanded):hide(!collapsed)}>
     <h1>{query?'Search results':tab==='saved'?'Saved trains':overview?(liveOnly?'Reported trains':'On the map'):'All trains'}</h1>
     <span className="count">{fmt(overview?active.length:matches.length)}</span><ChevronDown className="titleChevron"/></button>
    <IconButton className={filter!==null||menu==='filters'||liveOnly?'filter chosen':'filter'} title="Filter trains" onClick={()=>toggle('filters')}><SlidersHorizontal/></IconButton>
    {menu==='filters'&&<div className="popover filterMenu">
      <h3>Train type</h3>{['All types',...groups].map((n,i)=>{let k=i===0?null:i-1;return <button key={n} onClick={()=>pick(k)}>{i>0?<Dot k={k}/>:<TrainFront/>}{n}{k===filter&&<Check/>}</button>})}
      {(feed||numReports>0)&&<button onClick={()=>{setLive(!liveOnly);close()}}>Recent reports only {liveOnly&&<Check/>}</button>}
    </div>}
   </div>
   <div className="rows" ref={listEl}>
    {shown.map(t=><Row key={t.id} t={t} select={select} hover={over}/>)}
    {shown.length===0&&<div className="empty">{tab==='saved'&&!saved.size?<><Bookmark/><b>No saved trains yet</b><p>Open a train and tap the bookmark to save it here.</p></>:<><Search/><b>No matching trains</b><p>Try another name, station or number.</p></>}<button onClick={()=>navigate('all')}>Browse all trains</button></div>}
    {!overview&&matches.length>count&&<button className="more" onClick={()=>more(count+60)}>Show more trains <ChevronDown/></button>}
   </div>
   {overview&&active.length>0&&<button className="more" onClick={()=>{setTab('all');expand(true);close()}}>View all trains <ArrowRight/></button>}
  </section>}
 </aside>
 <div className="topTools tools">
  <div className="view panel">{[false,true].map(k=><button key={String(k)} className={three===k?'active':''} aria-pressed={three===k} onClick={()=>{close();if(k&&soft)return say('Enable WebGL in your browser to use 3D terrain.');radar.current.three(k)}}>{k?<Box/>:<MapIcon/>}{k?'3D':'2D'}</button>)}</div>
  <IconButton className={'panel '+(menu==='layers'?'chosen':'')} title="Map layers" onClick={()=>toggle('layers')}><Layers/></IconButton>
  {menu==='layers'&&<div className="popover layerMenu"><h3>Map layers</h3>{[['tracks','Railway lines'],['labels','Place names']].map(([k,n])=><button key={k} role="switch" aria-checked={layers[k]} onClick={()=>setLayers({...layers,[k]:!layers[k]})}>{n}<i className={layers[k]?'on':''}/></button>)}</div>}
 </div>
 <div className="sideTools tools">
  {document.fullscreenEnabled&&<IconButton className="panel full" title={big?'Exit full screen':'Full screen'} onClick={()=>big?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>say('Full screen unavailable.'))}>{big?<Minimize/>:<Maximize/>}</IconButton>}
  <IconButton className="panel" title="Fit India" onClick={resetMap}><Scan/></IconButton>
  <IconButton className={'panel '+(user?'chosen':'')} title={user?'Hide my location':'Find my location'} onClick={locationToggle}><LocateFixed/></IconButton>
  <div className="zoom panel"><IconButton title="Zoom in" onClick={()=>radar.current.zoom(1)}><Plus/></IconButton><IconButton title="Zoom out" onClick={()=>radar.current.zoom(-1)}><Minus/></IconButton></div>
 </div>
 <div className="timeArea">
 {menu==='time'&&<div className="popover timeMenu">
  <h3>Timetable replay <IconButton title="About positions" onClick={()=>open('help')}><Info/></IconButton></h3>
  <p>Estimated positions from the September 2026 timetable. Actual running times can differ.</p>
  <div className="timeInfo">{dayLabel(snap.day)} 2026 <b>{clock(sim.minute)} IST</b></div>
  <input type="range" min={0} max={1439} value={Math.floor(sim.minute)} aria-label="Time of day" onChange={e=>{play(false);changeTime(+e.target.value)}}/>
  <div className="pair"><button onClick={()=>{if(time===null)changeTime(Math.floor(sim.minute));play(!playing)}}>{playing?<Pause/>:<Play/>}{playing?'Pause':'Play 60×'}</button>
  <button onClick={()=>{play(false);changeTime(null)}}><RotateCcw/>Use IST</button></div>
 </div>}
 <button className="timeButton panel" onClick={()=>toggle('time')}><Clock3/>{numReports?fmt(numReports)+' reported · rest estimated':time!==null?clock(time)+' · Replay':'Timetable estimates'}<ChevronDown/></button>
 </div>
 {!current&&<div className="legend panel">{groups.map((n,k)=><button className={filter===k?'chosen':''} aria-pressed={filter===k} key={k} onClick={()=>pick(k)}><Dot k={k}/>{n}</button>)}</div>}
 <div className="attribution">{(soft||limited)&&<button onClick={()=>open('help')}>{soft?'2D only':'Map details limited'} · </button>}<a target="_blank" rel="noreferrer" href="https://openfreemap.org/">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noreferrer">OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a> · <button onClick={()=>open('help')}>Credits</button></div>
 {message&&<div className="toast" role="status">{message}</div>}
 </div>
 <dialog ref={modal} onCancel={close} onClick={e=>{if(e.target===modal.current)close()}}>
 <section><div className="aboutTitle"><h2>About Train Radar India</h2><IconButton title="Close help" onClick={close}><X/></IconButton></div>
 <h3>Where are the trains?</h3>
 <p>By default the map replays a September 2026 timetable for the same weekday and Indian Standard Time. Positions are estimates between scheduled stops. This replay cannot show actual delays, cancellations or diversions.</p>
 <p>{lookup||feed?'Recent reports replace estimates when available. Reports expire after five minutes. Other trains remain estimated.':'No live railway feed is connected.'} Check <a href={ntes} target="_blank" rel="noreferrer">Indian Railways NTES</a> before travelling.</p>
 <h3>Explore the map</h3><p>Search by name, number or station. Zoom in to separate trains that overlap. Select a train to see its approximate route and stops. Use the clock control to replay another time. Saved trains stay in this browser.</p>
 <p>3D uses WebGL and online terrain. Open a train and choose 3D to see an enlarged model. Drag with the right mouse button or two fingers to tilt. Location access is optional. Your position stays in this browser, though online map providers receive the map area you view.</p>
 <h3>Data and maps</h3>
 <p>{fmt(trains.length)} services and {fmt(stops.length)} stations from <a href="https://github.com/Neo2308/indianrailways-gtfs" target="_blank" rel="noreferrer">P. Radha Krishna’s GTFS</a>, August 2026. Coverage is incomplete. This is an independent project.</p>
 <p>Overview and rail lines from Natural Earth. <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noreferrer">Terrain by Mapzen</a> via AWS. MapLibre, OpenFreeMap, OpenMapTiles and © OpenStreetMap contributors. Rail lines are illustrative and may differ from current tracks.</p>
 </section></dialog>
 </main>
}
createRoot(document.getElementById('root')).render(<App/>)
