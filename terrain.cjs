const fs=require('fs'), sharp=require('sharp');
const jobs=[];
for(let x=39;x<53;x++)for(let y=23;y<33;y++)jobs.push([x,y]);
fs.mkdirSync('dem',{recursive:true});
async function fetchTile(){
while(jobs.length){
 let [x,y]=jobs.shift(), file='dem/'+x+'-'+y+'.png';
 if(fs.existsSync(file))continue;
 for(let n=0;n<3;n++)try{
 let r=await fetch('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/6/'+x+'/'+y+'.png',{signal:AbortSignal.timeout(18000)});
 if(!r.ok)throw Error(r.status);fs.writeFileSync(file,Buffer.from(await r.arrayBuffer())); break;
 }catch(e){if(n==2)console.log(e.message,file)}
}}
Promise.all(Array.from({length:5},fetchTile)).then(()=>console.log('DEM tiles',fs.readdirSync('dem').length))
