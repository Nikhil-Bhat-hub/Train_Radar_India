const sharp=require('sharp'),fs=require('fs')
const W=14*256,H=10*256
const T=new Float32Array(W*H)
async function render(){
for(let x=0;x<14;x++)for(let y=0;y<10;y++){
let img=await sharp('dem/'+(39+x)+'-'+(23+y)+'.png').removeAlpha().raw().toBuffer();
for(let i=0;i<65536;i++) T[(y*256+(i>>8))*W+x*256+i%256]=Math.max(0,img[3*i]*256+img[3*i+1]+img[3*i+2]/256-32768)
}
const land=Buffer.alloc(W*H*3)
for(let i=0;i<T.length;i++){
const h=T[i], east=(T[i+1]||h)-(T[i-1]||h),south=(T[i+W]||h)-(T[i-W]||h)
const v=Math.tanh((east+south)/540), slope=Math.min(1,Math.hypot(east,south)/360),green=Math.min(1,h/1900+slope*.54),snow=Math.max(0,Math.min(1,(h-2650)/2600))
const intensity=green*(1-snow*.63)
let rgb=[249-38*intensity,248-16*intensity,240-34*intensity+snow*11]
for(let j=0;j<3;j++)land[i*3+j]=Math.min(255,Math.max(0,rgb[j]+v*30-slope*6))
}
function draw(name,keep=()=>true){
 const f=JSON.parse(fs.readFileSync(name+'.geojson')).features
 let d='';
 function walk(a){
 if(!a.length)return;
 if(typeof a[0][0]!=='number'){a.forEach(walk);return}
 if(!a.some(([x,y])=>x>38&&x<120&&y>-7&&y<47))return
 d+='M'+a.map(([x,y])=>[((x+180)*16384/360-39*256).toFixed(1),((1-Math.asinh(Math.tan(y*Math.PI/180))/Math.PI)*8192-23*256).toFixed(1)].join(',')).join(' ')
 }
 for(const a of f)if(keep(a.properties))walk(a.geometry.coordinates)
 return d
}
let svg=str=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'">'+str+'</svg>')
const outline=draw('land')
const mask=svg('<path fill-rule="evenodd" d="'+outline+'" fill="white"/>')
const borders=draw('admin_1_states_provinces_lines',p=>p.ADM0_A3==='IND')+draw('admin_0_boundary_lines_land')
const hydro=draw('rivers_lake_centerlines',p=>p.scalerank<=6)
const lakes=draw('lakes',p=>p.scalerank<=7)
const rail=draw('railroads',p=>p.continent==='Asia'||p.continent==='asia')
console.log('paths',outline.length,borders.length,hydro.length,rail.length)
const top=svg('<path d="'+outline+'" fill="none" stroke="#9fcac7" stroke-width="1.6"/><path d="'+hydro+'" fill="none" stroke="#bcddec" stroke-width="1.9"/><path d="'+lakes+'" fill="#b5dcee"/><path d="'+borders+'" stroke="#adbdad" stroke-width="1.5" fill="none" stroke-dasharray="8,4"/>')
let base=await sharp(land,{raw:{width:W,height:H,channels:3}}).ensureAlpha().composite([{input:mask,blend:'dest-in'}]).png().toBuffer()
fs.mkdirSync('assets',{recursive:true})
await sharp({create:{width:W,height:H,channels:3,background:'#b7def3'}}).composite([{input:base},{input:top}]).webp({quality:88}).toFile('assets/map.webp')
await sharp(svg('<path d="'+rail+'" stroke="#758ba0" fill="none" stroke-width="2.1" stroke-opacity=".63"/>')).webp({lossless:true}).toFile('assets/rail.webp')
await sharp('assets/map.webp').composite([{input:'assets/rail.webp'}]).png().toBuffer().then(b=>sharp(b).resize(1250).png().toFile('testmap.png'))
}
render()
