import maplibregl from 'maplibre-gl'
import base from './assets/map.webp'
import lines from './assets/rail.webp'
import {colors,route,stops} from './rail'
import {trainSymbol} from './model'

const coords=[[39.375,45.0890356],[118.125,45.0890356],[118.125,-5.6159858],[39.375,-5.6159858]]
const cities=[
 ['New Delhi',77.21,28.61],['Mumbai',72.88,19.08],['Kolkata',88.36,22.57],['Chennai',80.27,13.08],['Bengaluru',77.59,12.97],['Hyderabad',78.49,17.38],['Ahmedabad',72.58,23.03],['Jaipur',75.79,26.91],['Lucknow',80.95,26.85],['Nagpur',79.09,21.15],['Bhopal',77.41,23.26],['Patna',85.13,25.61],['Guwahati',91.74,26.14],['Kochi',76.27,9.97],['Srinagar',74.79,34.08],['Bhubaneswar',85.82,20.29],['Pune',73.85,18.52],['Chandigarh',76.78,30.74],['Visakhapatnam',83.22,17.69],['Goa',73.82,15.5],['Varanasi',82.97,25.32],['Jodhpur',73.02,26.23],['Raipur',81.63,21.25],['Ranchi',85.3,23.35],['Thiruvananthapuram',76.94,8.52],['Surat',72.83,21.17],['Amritsar',74.87,31.63],['Indore',75.86,22.72],['Kanpur',80.34,26.45],['Madurai',78.12,9.92],['Gwalior',78.18,26.22],['Jabalpur',79.93,23.18],['Kota',75.85,25.21],['Jammu',74.86,32.73],['Dehradun',78.03,30.31],['Udaipur',73.71,24.59],['Agra',78.01,27.18],['Rajkot',70.8,22.3],['Kozhikode',75.78,11.25],['Mysuru',76.64,12.3],['Dibrugarh',94.91,27.47],['Imphal',93.93,24.81],['Vijayawada',80.65,16.51],['Coimbatore',76.96,11.01],['Gaya',85,24.8],['Prayagraj',81.84,25.45],['Gorakhpur',83.37,26.76],
]
const areas=[['PAKISTAN',67.2,29.3],['NEPAL',84.5,28.6],['CHINA',95,34],['MYANMAR',96.8,20.2],['BHUTAN',90.4,27.65],['SRI LANKA',80.7,6.7],['BANGLADESH',90.8,23.92],['Arabian Sea',66.8,14.5],['Bay of Bengal',88.6,14.3]]
const imageSource=url=>({type:'image',url,coordinates:coords})
const layer=(id,type,sourceLayer,paint,minzoom=6,filter)=>({id,type,source:'osm','source-layer':sourceLayer,minzoom,paint,...(filter?{filter}:{})})
const alpha=['interpolate',['linear'],['zoom'],6,0,7,1]
const style={version:8,glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
 sources:{base:imageSource(base),lines:imageSource(lines),osm:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},
 layers:[
  {id:'bg',type:'background',paint:{'background-color':'#b7def3'}},
  {id:'base',type:'raster',source:'base',paint:{'raster-fade-duration':0}},
  {id:'tracks',type:'raster',source:'lines',paint:{'raster-opacity':['interpolate',['linear'],['zoom'],4,.92,5,.65,6,.35,6.7,0],'raster-fade-duration':0}},
  {id:'paper',type:'background',paint:{'background-color':'#f7f6ef','background-opacity':['interpolate',['linear'],['zoom'],6,0,7,1]}},
  layer('soil','fill','water',{'fill-color':'#b7def3','fill-opacity':alpha}),
  layer('parks','fill','park',{'fill-color':'#c8e7c1','fill-opacity':.32},7),
  layer('trees','fill','landcover',{'fill-color':'#cee7c4','fill-opacity':.39},7,['in','class','wood','grass']),
  layer('res','fill','landuse',{'fill-color':'#eeece4','fill-opacity':.85},8,['in','class','residential','commercial','industrial']),
  layer('rivers','line','waterway',{'line-color':'#acdaee','line-width':1.8},8),
  layer('roads','line','transportation',{'line-color':'#fff','line-width':['interpolate',['linear'],['zoom'],7,.5,13,2,17,11]},8,['!in','class','rail','transit','path','track']),
  layer('highways','line','transportation',{'line-color':'#dfc691','line-width':['interpolate',['linear'],['zoom'],7,.55,13,1.3,17,6]},7,['in','class','primary','trunk','motorway']),
  layer('rail','line','transportation',{'line-color':'#8294a2','line-width':['interpolate',['linear'],['zoom'],6,.8,10,1.9,16,5]},6,['==','class','rail']),
  layer('ties','line','transportation',{'line-color':'white','line-width':['interpolate',['linear'],['zoom'],10,.8,16,2.5],'line-dasharray':[3,3]},10,['==','class','rail']),
  layer('building','fill-extrusion','building',{'fill-extrusion-color':'#dcdcd6','fill-extrusion-height':['coalesce',['get','render_height'],5],'fill-extrusion-base':['coalesce',['get','render_min_height'],0],'fill-extrusion-opacity':.87},13),
  {...layer('places','symbol','place',{'text-color':'#536174','text-halo-color':'#fffeff','text-halo-width':1.5},7,['in','class','city','town','village','suburb','neighbourhood']),layout:{'text-field':['coalesce',['get','name:en'],['get','name']],'text-font':['Noto Sans Regular'],'text-size':['match',['get','class'],'city',16,'town',14,12]}},
  {...layer('streets','symbol','transportation_name',{'text-color':'#6c7175','text-halo-color':'white','text-halo-width':1},13),layout:{'symbol-placement':'line','text-field':['coalesce',['get','name:en'],['get','name']],'text-font':['Noto Sans Regular'],'text-size':11}}
 ]}
const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:620
const icon=new Path2D('M-3.5 -7H3.5Q6 -7 6 -4.5V3Q6 5 4 5L6 7.5H3.6L2 5.3H-2L-3.6 7.5H-6L-4 5Q-6 5 -6 3V-4.5Q-6 -7 -3.5 -7Z')
function badge(g,x,y,color,r){
 g.save();g.translate(x,y);g.scale(r/14,r/14)
 g.shadowColor='rgba(37,55,87,.32)';g.shadowBlur=5;g.shadowOffsetY=2
 g.fillStyle='white';g.beginPath();g.arc(0,0,14,0,Math.PI*2);g.fill();g.shadowColor='transparent'
 g.fillStyle=color;g.beginPath();g.arc(0,0,12.2,0,Math.PI*2);g.fill()
 g.fillStyle='white';g.fill(icon);g.fillStyle=color
 g.beginPath();g.roundRect(-4.3,-4.7,8.6,4.5,1);g.fill()
 for(let u of [-3.3,3.3]){g.beginPath();g.arc(u,2.5,1.1,0,Math.PI*2);g.fill()}
 g.restore()
}
export function createRadar(el,overlay,events){
 const mobile=()=>innerWidth<780
 let opts={},marks=[],hover=null,selectedLine=[],raf,dead=false,ready=false,rider=null
 const ctx=overlay.getContext('2d')
 const width=()=>el.clientWidth,height=()=>el.clientHeight
 const left=()=>mobile()?0:Math.min(innerWidth*.3,392)
 function home(){
  const size=Math.min((width()-left()-24)/30.6,(height()-(mobile()?160:65))/31)
  return {center:[81.8,21.45],zoom:Math.max(2.8,Math.log2(360*size/512)-(mobile()?.075:.025)),offset:[left()/2,mobile()?-14:-12],pitch:0,bearing:0}
 }
 let map
 try{
  map=new maplibregl.Map({container:el,style,zoom:4,center:[81,22],minZoom:2.65,maxZoom:17,attributionControl:false,renderWorldCopies:false,maxPitch:68,canvasContextAttributes:{preserveDrawingBuffer:true},dragRotate:true})
 }catch(e){events.offline();map=fallback(el,draw,events)}
 function redraw(){if(!raf&&!dead)raf=requestAnimationFrame(()=>{raf=null;draw()})}
 function draw(){
  const g=ctx,w=width(),h=height(),dpr=Math.min(devicePixelRatio,2),z=map.getZoom()
  if(!w||!h)return
  if(overlay.width!==Math.round(w*dpr)||overlay.height!==Math.round(h*dpr)){
   overlay.width=Math.round(w*dpr);overlay.height=Math.round(h*dpr)
  }
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h)
  if(map.paint)map.paint(g,opts)
  g.lineCap=g.lineJoin='round'
  const used=[]
  function label(name,x,y,size,kind){
   const big=kind===1,sea=kind===3,small=kind===2
   g.font=(sea?'italic 500 ':big?'660 ':'550 ')+size+'px Inter,Arial,sans-serif'
   g.textAlign=(small||sea)?'center':'left';g.textBaseline='middle'
   g.lineWidth=3.5;g.strokeStyle=small?'#ffffff88':'#fffffff2'
   g.fillStyle=big?'#34445a':small?'#88918f':sea?'#5288a5':'#536273'
   if(!sea)g.strokeText(name,x,y)
   g.fillText(name,x,y)
  }
  const inside=(x,y,r=0)=>x>=-r&&y>=-r&&x<w+r&&y<h+r
  if(opts.labels&&(z<7.1||map.paint)){
   areas.forEach(([n,lon,lat],i)=>{
    const {x,y}=map.project([lon,lat]); if(!inside(x,y,50))return
    if((i<7&&z<3.8)||x<50||x>w-50||i===6)return
    label(i<7?n.split('').join('\u200a'):n,x,y,i<7?11:14,i<7?2:3)
   })
   let limit=z<3.75?11:z<4.4?18:z<4.85?24:z<5.2?30:48
   cities.slice(0,limit).forEach(([n,lon,lat],i)=>{
    const {x,y}=map.project([lon,lat]);if(!inside(x,y,60))return
    let font=i<6?14:12,len=n.length*font*.55,tx=(['Mumbai','Goa','Kochi','Ahmedabad','Jaipur','Bengaluru','Srinagar','Jodhpur'].includes(n)?x-len-6:x+6)
    if(used.some(([l,t,r,b])=>l<tx+len&&r>tx&&y>t-10&&y<b+10))return
    if(opts.selected&&[opts.selected.from,opts.selected.to].some(s=>Math.hypot(lon-s[2],lat-s[3])<.28))return
    used.push([Math.min(tx,x)-2,y-8,Math.max(tx+len,x)+2,y+8])
    g.beginPath();g.arc(x,y,3,0,7);g.fillStyle='#596878';g.strokeStyle='white';g.lineWidth=2;g.stroke();g.fill()
    label(n,tx,y,font,i<6?1:0)
   })
  }
  const chosen=opts.selected
  if(chosen&&selectedLine.length){
   g.beginPath();selectedLine.forEach((v,i)=>{const {x,y}=map.project(v);i?g.lineTo(x,y):g.moveTo(x,y)})
   g.lineWidth=7;g.strokeStyle='white';g.stroke();g.lineWidth=4;g.strokeStyle='#1665e5';g.stroke()
   for(let i=0;i<chosen.t.length;i+=4){
    const s=stops[chosen.t[i]],{x,y}=map.project([s[2],s[3]])
    if(!inside(x,y,5))continue
    g.fillStyle='white';g.strokeStyle='#1656bf';g.lineWidth=2;g.beginPath();g.arc(x,y,i===0||i===chosen.t.length-4?5:3,0,7);g.fill();g.stroke()
    if((z<7||z>10.5)&&(z>=7.2||i===0||i===chosen.t.length-4)){
     const len=s[1].length*7,tx=x+len+90>w?x-len-15:x+9
     if(!used.some(([l,u,r,b])=>l<tx+len&&r>tx&&y>u&&y<b+18)){
      label(s[1],tx,y-9,12,1)
      used.push([tx,y-17,tx+len,y])
     }
    }
   }
  }
  if(rider||opts.user){
   const {x,y}=map.project(rider||opts.user)
   for(const [r,c] of [[20,'#2277fd30'],[9,'white'],[6,'#0d73ff']]){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()}
   label('You',x+13,y,13,1)
  }
  marks=[]
  const gap=mobile()?41:z<5.2?54:46
  const active=chosen?[chosen]:opts.list||[]
  for(const t of active){
   if(!t.pos)continue
   const {x,y}=map.project(t.pos)
   if(!inside(x,y,10))continue
   const hi=chosen||opts.hover===t.id
   if(!hi&&(marks.some(p=>(x-p.x)**2+(y-p.y)**2<gap**2)||used.some(([l,u,r,b])=>x>l-14&&x<r+14&&y>u-14&&y<b+14)))continue
   marks.push({t,x,y,hi})
  }
  for(let {t,x,y,hi} of marks.reverse()){
   const big=hi||hover===t.id
   const c=colors[t.type]
   if(chosen&&map.getPitch()>25&&z>=8){
    trainSymbol(g,x,y,selectedLine.map(p=>map.project(p)),map.getPitch(),c)
   }else{
    if(big){g.fillStyle=c+'30';g.beginPath();g.arc(x,y,28,0,Math.PI*2);g.fill()}
    badge(g,x,y,c,big?19:mobile()?12.5:14.8)
   }
   if(t.report){g.beginPath();g.arc(x+10,y-10,5,0,7);g.fillStyle='#0ac879';g.fill();g.strokeStyle='white';g.lineWidth=2;g.stroke()}
   if(hover===t.id||chosen){
    g.font='bold 12px Inter,Arial';g.textAlign='center';g.textBaseline='middle'
    const name=chosen?t.no:t.no+'  '+t.name,tw=g.measureText(name).width+18
    const lx=Math.min(w-tw/2-8,Math.max(x,tw/2+8)),ly=y>70?y-36:y+36
    g.fillStyle='#16273d';g.beginPath();g.roundRect(lx-tw/2,ly-13,tw,26,7);g.fill();g.fillStyle='white';g.fillText(name,lx,ly)
   }
  }
 }
 const hit=p=>marks.slice().reverse().find(m=>(m.x-p.x)**2+(m.y-p.y)**2<20**2)
 map.on('click',e=>{let m=hit(e.point);if(m)events.select(m.t);else events.blank()})
 map.on('mousemove',e=>{const m=hit(e.point);map.getCanvas().style.cursor=m?'pointer':'';if(hover!==m?.t.id){hover=m?.t.id;redraw()}})
 map.on('pitchend',()=>events.pitch(map.getPitch()>5))
 map.on('move',redraw);map.on('resize',redraw);map.on('render',redraw)
 map.on('error',e=>{
  if(!e.sourceId||e.sourceId==='osm'){
   events.tiles()
   if(!map.paint&&map.getLayer('paper'))map.setPaintProperty('paper','background-opacity',0)
  }
 })
 function toggle(){
  if(!ready||map.paint)return
  for(let id of ['rail','ties','tracks','places','streets']){
   const show=['places','streets'].includes(id)?opts.labels:opts.tracks
   if(map.getLayer(id))map.setLayoutProperty(id,'visibility',show?'visible':'none')
  }
 }
 map.on('style.load',()=>{ready=true;toggle()})
 map.jumpTo(home());map.easeTo({...home(),duration:0})
 const resize=new ResizeObserver(()=>{map.resize();redraw()});resize.observe(el)
 document.fonts.ready.then(redraw)
 const offset=()=>[left()/2,mobile()?-70:0]
 return {
  update(next){let prev=opts;opts=next
   if(next.selected?.no!==prev.selected?.no)selectedLine=next.selected?route(next.selected.t):[]
   if(next.tracks!==prev.tracks||next.labels!==prev.labels)toggle()
   redraw()
  },
  fit(t){
   const a=route(t.t),xs=a.map(p=>p[0]),ys=a.map(p=>p[1])
   map.fitBounds([[Math.min(...xs),Math.min(...ys)],[Math.max(...xs),Math.max(...ys)]],{maxZoom:10,padding:{left:left()+52,top:mobile()?126:90,right:mobile()?80:146,bottom:mobile()?Math.ceil(height()*.4)+28:82},duration,bearing:0,pitch:0,linear:true})
  },
  center(pos,zoom){map.easeTo({center:pos,zoom:zoom??map.getZoom(),offset:offset(),duration})},
  zoomLevel(){return map.getZoom()},
  ride(pos){rider=pos;if(pos)map.easeTo({center:pos,zoom:Math.max(11,map.getZoom()),offset:offset(),duration});redraw()},
  zoom(delta){map.easeTo({zoom:map.getZoom()+delta,duration:280})},
  reset(){map.easeTo({...home(),duration})},
  three(on){
   if(on&&ready&&!map.paint&&!map.getSource('terrain')){
    map.addSource('terrain',{type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],tileSize:256,maxzoom:13,encoding:'terrarium'})
   }
   if(ready&&!map.paint)map.setTerrain(on?{source:'terrain',exaggeration:1.6}:null)
   const center=opts.selected?.pos||map.unproject([width()/2+left()/2,height()/2])
   map.easeTo({center,pitch:on?54:0,bearing:on?-18:0,offset:offset(),zoom:on?Math.max(map.getZoom(),opts.selected?.pos?11:5.65):map.getZoom(),duration})
  },
  destroy(){dead=true;resize.disconnect();cancelAnimationFrame(raf);map.remove()}
 }
}

// Software map for older devices and browsers with WebGL disabled.
function fallback(el,draw,events){
 let z=4,center=[81,22],pitch=0,handlers={},drag
 const w=()=>el.clientWidth,h=()=>el.clientHeight
 const baseImg=new Image(),railImg=new Image()
 baseImg.onload=railImg.onload=()=>requestAnimationFrame(draw);baseImg.src=base;railImg.src=lines
 const xy=([x,y])=>[x,180/Math.PI*Math.asinh(Math.tan(y*Math.PI/180))]
 const ll=([x,y])=>[x,180/Math.PI*Math.atan(Math.sinh(y*Math.PI/180))]
 const scale=()=>512*(2**z)/360
 const proj=a=>{let [x,y]=xy(a),[u,v]=xy(center);return {x:w()/2+(x-u)*scale(),y:h()/2+(v-y)*scale()}}
 const un=([x,y])=>{let [u,v]=xy(center);return ll([u+(x-w()/2)/scale(),v-(y-h()/2)/scale()])}
 const emit=(k,e)=>handlers[k]?.(e)
 const point=e=>({x:e.clientX-el.getBoundingClientRect().x,y:e.clientY-el.getBoundingClientRect().y})
 el.onpointerdown=e=>{drag=point(e);el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{let p=point(e);if(drag){center=un([w()/2+drag.x-p.x,h()/2+drag.y-p.y]);drag=p;draw()}else emit('mousemove',{point:p})}
 el.onpointerup=el.onpointercancel=()=>drag=null
 el.onclick=e=>emit('click',{point:point(e)})
 el.onwheel=e=>{e.preventDefault();z=Math.max(2.8,Math.min(8,z-.003*e.deltaY));draw()}
 function go(o){z=Math.max(2.8,Math.min(8,o.zoom??z));center=o.center||center;if(o.offset)center=un([w()/2-o.offset[0],h()/2-o.offset[1]]);draw()}
 return {paint(g,options){let p=proj(coords[0]),q=proj(coords[2]);for(let i of [baseImg,options.tracks&&railImg])if(i?.complete)g.drawImage(i,p.x,p.y,q.x-p.x,q.y-p.y)},
 project:proj,unproject:un,on(k,f){handlers[k]=f},getCanvas:()=>el,getZoom:()=>z,getPitch:()=>pitch,resize(){},remove(){},jumpTo:go,easeTo:go,
 fitBounds([[a,b],[c,d]],{padding:p}){go({center:[(a+c)/2,(b+d)/2],zoom:Math.log2(Math.max(1,Math.min((w()-p.left-p.right)/(c-a+.1),(h()-p.top-p.bottom)/(d-b+.1)))*360/512),offset:[(p.left-p.right)/2,(p.top-p.bottom)/2]})}}
}
