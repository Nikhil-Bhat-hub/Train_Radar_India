const esbuild=require('esbuild'),fs=require('fs')
const build=esbuild.buildSync({entryPoints:['app.jsx'],bundle:true,minify:true,write:false,outdir:'dist',loader:{'.gz':'binary','.webp':'dataurl','.woff2':'dataurl'},define:{'process.env.NODE_ENV':'"production"'},target:['chrome110','safari16','firefox116'],legalComments:'inline'})
const get=ext=>build.outputFiles.find(x=>x.path.endsWith(ext)).text
const html='<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#ffffff"><title>Train Radar India · Interactive railway map</title><meta name="description" content="Explore Indian railway routes, stations and timetable estimates on an interactive 2D and 3D map."><link rel="canonical" href="https://trainradarindia.com/"><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect width=%2232%22 height=%2232%22 fill=%22%23115ee4%22 rx=%229%22/%3E%3Cpath fill=%22white%22 d=%22M7 7h18v16H7z%22/%3E%3Cpath fill=%22%23115ee4%22 d=%22M9 9h14v8H9z%22/%3E%3C/svg%3E"><style>'+get('.css')+'</style></head><body><div id="root"></div><script>'+get('.js').replace(/<\/script/gi,'<\\/script')+'</script></body></html>'
fs.mkdirSync('dist',{recursive:true})
const pkgs=['inter','lucide-react','react','react-dom','scheduler','maplibre-gl','fflate','pbf']
const notices=pkgs.map(name=>{
 const folder='node_modules/'+(name==='inter'?'@fontsource-variable/inter':name)
 const license=fs.readdirSync(folder).find(n=>/^license(\.txt|\.md)?$/i.test(n))
 if(!license)throw new Error('Missing license '+name)
 return name+'\n'+fs.readFileSync(folder+'/'+license,'utf8')
}).join('\n\n')
fs.writeFileSync('dist/index.html',html+'\n<!--\n'+notices.replaceAll('-->','-- >')+'\n-->')
console.log('Built',html.length)
