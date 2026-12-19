import {gunzipSync,strFromU8} from 'fflate'
import gz from './assets/rail.gz'

export const {stops,services,paths,start,end}=JSON.parse(strFromU8(gunzipSync(gz)))
export const groups=['Vande Bharat','Rajdhani','Shatabdi','Express','Other']
export const colors=['#1769eb','#e8434d','#8b52dc','#098975','#da7a0a']
const aliases={NDLS:'New Delhi',MMCT:'Mumbai Central',BCT:'Mumbai Central',CSMT:'Mumbai CSMT',SBC:'KSR Bengaluru',MAS:'Chennai Central',SMVB:'SMVT Bengaluru',HWH:'Howrah',NZM:'Hazrat Nizamuddin',PRYJ:'Prayagraj',BNC:'Bengaluru Cantt',SDAH:'Sealdah',SC:'Secunderabad',MGR:'Munger',BSB:'Varanasi',TVC:'Thiruvananthapuram',SVDK:'Katra',RKMP:'Rani Kamlapati',JP:'Jaipur',PNBE:'Patna',PUNE:'Pune',MAO:'Madgaon',CNB:'Kanpur Central',LKO:'Lucknow',ADI:'Ahmedabad',AGC:'Agra Cantt',GNC:'Gandhinagar Capital',BPL:'Bhopal',BDTS:'Bandra Terminus',YPR:'Yesvantpur',BSBS:'Banaras',RNC:'Ranchi',MYS:'Mysuru',DLI:'Old Delhi',GKP:'Gorakhpur'}
const expand={EXP:'Express',EXPRES:'Express',EX:'Express',SPL:'Special',PASS:'Passenger',PSGR:'Passenger',SF:'Superfast',SUP:'Superfast',MAIL:'Mail',INT:'Intercity',IC:'Intercity',DURNTO:'Duronto',SHTBDI:'Shatabdi',RAJDHNI:'Rajdhani',RAJ:'Rajdhani'}
for(const s of stops){
 s.push(s[1])
 s[1]=aliases[s[0]]||s[1].replace(/ Junction$| Jn\.?$/i,'').replace(/ Jn\.$/i,'').replace(/\b(?:Cstm|Csmt|Smt|Jnu|Bsb|Ksr|Cant)\b/g,v=>v.toUpperCase())
}
const codes=new Set(stops.map(s=>s[0]))
const norm=x=>x.toLowerCase().replace(/[^a-z0-9]/g,'')
const priority=['22436','22435','20901','20902','20607','20608','22439','22440','20171','20172','12951','12952','12301','12302','22221','22222','12001','12002','12009','12010','12027','12028','12007','12008','12627','12628','12259','12260','12953','12954','12841','12842','12615','12616','12723','12724']
const names={'12951':'Mumbai Rajdhani','12952':'Mumbai Rajdhani','12301':'Howrah Rajdhani','12302':'Howrah Rajdhani','12001':'Bhopal Shatabdi','12002':'Bhopal Shatabdi','12009':'Ahmedabad Shatabdi','12010':'Ahmedabad Shatabdi','12627':'Karnataka Express','12628':'Karnataka Express','12615':'Grand Trunk Express','12616':'Grand Trunk Express','12259':'Duronto Express','12260':'Duronto Express','12841':'Coromandel Express','12842':'Coromandel Express'}
export const trains=services.map(([no,raw,days,first,last,t])=>{
 const from=stops[t[0]], to=stops[t.at(-4)]
 let type=/VANDE\s*BH|VANDE B|\bVB\b|VANDE EXP/.test(raw)?0:/RAJDH|RAJDN|TEJAS RAJ|\bRAJ\b/.test(raw)?1:/SHATAB|SHTBD|SHATABD|SHATBD|SHTAB/.test(raw)?2:/EXP|SF\b|MAIL|DUR[AO]?N|SUP|\bEX\b|TEJAS/.test(raw)?3:4
 let name=raw.split(' ').map(k=>expand[k]||((codes.has(k)&&k.length<=4)||k.length<3||/EMU|^AC$|^DEMU/.test(k)?k:k[0]?.toUpperCase()+k.slice(1).toLowerCase())).join(' ')
 if(type==0)name='Vande Bharat Express'
 if(type==1)name='Rajdhani Express'
 if(type==2)name=raw.startsWith('JAN ')?'Jan Shatabdi':'Shatabdi Express'
 name=names[no]||name
 if(type===4&&/\bMEMU\b/.test(raw))name='MEMU Passenger'
 let rank=priority.indexOf(no)
 return {no,name,days,first,last,t,from,to,type,rank:rank<0?100+Number(no):rank,search:norm([no,name,raw,from[0],from[1],from[4],to[0],to[1],to[4]].join(' ')),distance:t.at(-1)}
}).sort((a,b)=>a.rank-b.rank)
export const numbers=new Map(trains.map(x=>[x.no,x]))
export const clock=n=>String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(Math.floor(n%60)).padStart(2,'0')
export const iso=day=>new Date(day*86400000).toISOString().slice(0,10)
export const dayLabel=day=>new Date(day*86400000).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'})
export function snapshot(now){
 const ist=now/60000+330
 const realDay=Math.floor(ist/1440)
 // Keep the day of week and IST clock, even outside the feed's published window.
 const first=Date.UTC(+start.slice(0,4),+start.slice(4,6)-1,+start.slice(6,8))/86400000
 const last=Date.UTC(+end.slice(0,4),+end.slice(4,6)-1,+end.slice(6,8))/86400000
 const day=realDay>=first&&realDay<=last?realDay:first+7+((realDay-first)%7+7)%7
 return {day,minute:ist%1440,realDay}
}
export function path(a,b){
 const via=paths[Math.min(a,b)+'-'+Math.max(a,b)]||[]
 return [a,...(a>b?via.slice().reverse():via),b].map(i=>stops[i].slice(2,4))
}
export function route(t){
 const coords=[]
 for(let i=4;i<t.length;i+=4)coords.push(...path(t[i-4],t[i]).slice(i===4?0:1))
 return coords
}
function point(coords,f){
 if(f<=0)return coords[0]
 let d=0,dist=coords.map(([x,y],i)=>{if(i)d+=Math.hypot((x-coords[i-1][0])*Math.cos(y*Math.PI/180),y-coords[i-1][1]);return d})
 let i=dist.findIndex(v=>v>=f*d)
 if(i<1)return coords.at(-1)
 let ratio=(f*d-dist[i-1])/(dist[i]-dist[i-1])
 return coords[i].map((v,j)=>coords[i-1][j]+ratio*(v-coords[i-1][j]))
}
export function timetable({day,minute}){
 const all=[]
 for(const train of trains){
  const {t,first,last,days}=train
  let runs=0
  for(let n=0;n<=Math.floor(t.at(-3)/1440);n++){
   const d=day-n,m=minute+n*1440
   if(d<first||d>last||!(days&(1<<((d+4)%7)))||m<t[2]||m>=t.at(-3))continue
   let i=4
   while(i<t.length-4&&t[i+2]<m)i+=4
   let f=Math.min(1,Math.max(0,(m-t[i-2])/Math.max(.01,t[i+1]-t[i-2])))
   let pos=point(path(t[i-4],t[i]),f)
   all.push({...train,id:train.no+'-'+d,d,pos,i,km:t[i-1]+f*(t[i+3]-t[i-1]),halt:f>=1})
   runs++
  }
  if(!runs)all.push({...train,id:train.no})
 }
 return all
}
const stations=stops.map(s=>norm(s[0]+' '+s[1]+' '+s[4]))
export function search(all,term){
 const q=norm(term.replace(/bangalore/ig,'bengaluru').replace(/bombay/ig,'mumbai').replace(/calcutta/ig,'howrah'))
 if(!q)return all
 let matched=new Set()
 if(q.length>1&&!/^\d+$/.test(q))stations.forEach((s,i)=>{if(s.includes(q))matched.add(i)})
 let res=all.filter(a=>/^\d+$/.test(q)?a.no.includes(q):a.search.includes(q)||matched.size&&a.t.some((v,i)=>i%4===0&&matched.has(v)))
 const score=a=>a.no===q?0:a.no.startsWith(q)?1:a.pos&&a.search.includes(q)?2:a.pos?3:4
 return res.sort((a,b)=>score(a)-score(b))
}
export function featured(list){
 const group=groups.map((_,i)=>list.filter(t=>t.type===i))
 const local=group[4].find(t=>t.from[0]!==t.to[0]&&!t.no.startsWith('0')&&t.name.length<21&&t.from[1].length+t.to[1].length<24)
 const picked=[group[0][0],group[1][0],group[2][0],group[3][0],local||group[4][0],group[0][1],...list].filter(Boolean)
 return [...new Set(picked)].slice(0,5)
}
