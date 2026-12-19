import test from 'node:test'
import assert from 'node:assert/strict'
import worker,{vehiclePositions,fromReport} from './worker.mjs'
import Pbf from 'pbf'
import {buildSync} from 'esbuild'
const result=buildSync({entryPoints:['rail.js'],format:'esm',write:false,bundle:true,loader:{'.gz':'binary'}})
const rail=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
test('outside the published window we replay a matching weekday, in IST',()=>{
 const s=rail.snapshot(Date.parse('2026-12-19T10:00:00Z'))
 assert.equal(s.day%7,s.realDay%7)
 assert.equal(s.minute,930)
 assert.equal(rail.iso(s.day),'2026-09-12')
 const all=rail.timetable(s)
 assert.equal(rail.search(all,'22435').length,1)
 assert.ok(rail.search(all,'Prayagraj').find(t=>t.no==='22435'))
 assert.ok(all.find(t=>t.no==='22435').pos)
 assert.ok(all.find(t=>t.d<s.day))
 assert.equal(new Set(all.map(x=>x.id)).size,all.length)
 for(const t of all.filter(t=>t.pos))assert.ok(t.pos.every(Number.isFinite))
})
test('an observed stop is accepted, an estimate or an old position is discarded',()=>{
 const data={trainNumber:'12345',isLive:true,trackingMode:'real-time',lastUpdatedAt:new Date().toISOString(),currentLocation:{status:'at-station',stationCode:'NDLS',sequence:1},route:[{stationCode:'NDLS',sequence:1,lat:28.6,lng:77.2,provenance:'observed',actualArrival:new Date().toISOString()}]}
 const get=()=>fromReport('12345',{success:true,data})
 assert.equal(get().lat,28.6)
 data.isLive=false;assert.equal(get(),undefined)
 data.isLive=true;data.route[0].provenance='estimated';assert.equal(get(),undefined)
 data.route[0].provenance='observed';data.route[0].actualArrival='2020-01-01';assert.equal(get(),undefined)
})
test('GTFS-RT only keeps new, valid vehicle observations',()=>{
 const writer=new Pbf()
 for(const [id,age] of [['22435',47],['22436',510],['22435',22],['bad',1]]){
  writer.writeMessage(2,(_,w)=>w.writeMessage(4,(_,v)=>{
   v.writeMessage(1,(_,t)=>t.writeStringField(1,id))
   v.writeMessage(2,(_,p)=>{p.writeFloatField(1,28.6);p.writeFloatField(2,77.2)})
   v.writeVarintField(5,Math.floor(Date.now()/1000)-age)
  }))
 }
 const positions=vehiclePositions(writer.finish())
 assert.equal(positions.length,1)
 assert.equal(positions[0].no,'22435')
 assert.ok(Date.now()-positions[0].at<30000)
})
test('the only public website host is trainradarindia.com',async()=>{
 const env={ASSETS:{fetch:()=>new Response('ok')}}
 for(const name of ['www.trainradarindia.com','test.workers.dev','localhost','example.org']){
  const r=await worker.fetch(new Request('https://'+name+'/'),env)
  assert.equal(r.status,421)
 }
 const req=path=>worker.fetch(new Request('https://trainradarindia.com'+path),env)
 assert.equal(await (await req('/')).text(),'ok')
 assert.deepEqual(await (await req('/api/status')).json(),{lookup:false,bulk:false})
 assert.equal((await req('/api/report/22435')).status,404)
})
