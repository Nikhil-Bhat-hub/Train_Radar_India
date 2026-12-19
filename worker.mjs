import Pbf from 'pbf'
const host='trainradarindia.com'
const json=(body,status=200,ttl=0)=>Response.json(body,{status,headers:{'Cache-Control':ttl?'public, max-age='+ttl:'no-store','X-Content-Type-Options':'nosniff'}})
function valid(p){
  return /^\d{5,6}$/.test(p.no)&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&p.lat>=5&&p.lat<=39&&p.lon>=65&&p.lon<=99&&Number.isFinite(p.at)&&Date.now()-p.at<300000&&Date.now()-p.at>=-30000
}
// GTFS-Realtime FeedMessage.entity.vehicle, using this catalogue's numbered trip IDs.
// A provider's header timestamp is deliberately never substituted for a vehicle observation.
export function vehiclePositions(bytes){
  const items=new Map()
  function trip(tag,t,pbf){if(tag===1)t.no=pbf.readString()}
  function position(tag,t,pbf){
    if(tag===1)t.lat=pbf.readFloat()
    if(tag===2)t.lon=pbf.readFloat()
  }
  function vehicle(tag,t,pbf){
    if(tag===1)pbf.readMessage(trip,t)
    if(tag===2)pbf.readMessage(position,t)
    if(tag===5)t.at=pbf.readVarint()*1000
  }
  function entity(tag,t,pbf){
    if(tag===4)pbf.readMessage(vehicle,t)
  }
  new Pbf(bytes).readFields((tag,_,pbf)=>{
    if(tag!==2)return
    const t=pbf.readMessage(entity,{source:'GTFS Realtime'})
    if(valid(t)&&(!items.has(t.no)||t.at>items.get(t.no).at))items.set(t.no,t)
  },{})
  return [...items.values()]
}
export function fromReport(no,body){
  const d=body?.data,loc=d?.currentLocation
  if(!body?.success||!d.isLive||d.trackingMode!=='real-time'||d.trainNumber!==no||!loc)return
  const p={no,source:'RailRadar',at:Date.parse(d.lastUpdatedAt),lat:loc.lat,lon:loc.lng,label:'Provider position'}
  if(!Number.isFinite(p.lat)||!Number.isFinite(p.lon)){
    if(loc.status!=='at-station'||!loc.stationCode)return
    const stop=d.route?.find(s=>s.stationCode===loc.stationCode&&s.sequence===loc.sequence&&s.provenance==='observed')
    if(!stop)return
    p.at=Date.parse(stop.actualArrival)
    p.lat=stop.lat;p.lon=stop.lng;p.label='Reported at '+String(stop.stationName||stop.stationCode).slice(0,65)
  }
  if(Number.isFinite(d.delayMinutes))p.delay=d.delayMinutes
  return valid(p)?p:undefined
}

async function api(path,env){
  const lookup=!!env.RAILRADAR_KEY,bulk=!!env.GTFS_RT_URL
  if(path==='/api/status'){
    if(!bulk)return json({lookup,bulk},200,60)
    try{
      const url=new URL(env.GTFS_RT_URL)
      if(url.protocol!=='https:')throw Error()
      const res=await fetch(url,{headers:env.GTFS_RT_TOKEN?{Authorization:'Bearer '+env.GTFS_RT_TOKEN}:{},redirect:'error',signal:AbortSignal.timeout(8000)})
      if(!res.ok||+res.headers.get('content-length')>8000000)throw Error()
      const bytes=new Uint8Array(await res.arrayBuffer())
      if(bytes.length>8000000)throw Error()
      return json({lookup,bulk,positions:vehiclePositions(bytes)},200,45)
    }catch{return json({lookup,bulk,error:true},200,25)}
  }
  const no=path.match(/^\/api\/report\/(\d{5,6})$/)?.[1]
  if(!lookup||!no)return json({error:'Unavailable'},404)
  try{
    const r=await fetch('https://api.railradar.in/v1/trains/'+no+'/live?includeCoordinates=true',{
      headers:{Authorization:'Bearer '+env.RAILRADAR_KEY,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(9000)})
    if(r.status===429)return json({error:'Quota reached'},429)
    const p=r.ok?fromReport(no,await r.json()):null
    return p?json(p,200,60):json({error:'No recent report'},404)
  }catch{return json({error:'Provider unavailable'},503)}
}
export default {
 async fetch(req,env,ctx){
  const u=new URL(req.url)
  if(u.hostname!==host&&!(env.LOCAL_DEVELOPMENT==='1'&&['localhost','127.0.0.1','[::1]'].includes(u.hostname)))
    return new Response('Unknown host',{status:421})
  if(u.hostname===host&&u.protocol!=='https:')return Response.redirect('https://'+host+u.pathname,308)
  if(!['GET','HEAD'].includes(req.method))return new Response('Method not allowed',{status:405})
  if(!u.pathname.startsWith('/api/'))return env.ASSETS.fetch(req)
  if(req.method!=='GET'||u.search||req.headers.get('Sec-Fetch-Site')==='cross-site')return json({error:'Invalid request'},400)
  const cache=globalThis.caches?.default
  const hit=await cache?.match(req)
  if(hit)return hit
  const r=await api(u.pathname,env)
  if(cache&&r.ok)ctx.waitUntil(cache.put(req,r.clone()))
  return r
 }
}
