// A scale-independent 3D train symbol, aligned with the local course on the pitched map.
// Dimensions are screen units so it remains legible from a regional view.
export function trainSymbol(g,x,y,points,pitch,color){
 let best=Infinity,ux=1,uy=0
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b.x-a.x,dy=b.y-a.y
  const len=Math.hypot(dx,dy)
  if(len<.1)continue
  const t=Math.min(1,Math.max(0,((x-a.x)*dx+(y-a.y)*dy)/(len*len)))
  const distance=Math.hypot(x-a.x-t*dx,y-a.y-t*dy)
  if(distance<best){best=distance;ux=dx/len;uy=dy/len}
 }
 const rad=pitch*Math.PI/180,cos=Math.cos(rad),sin=Math.sin(rad)
 const angle=Math.atan2(uy/cos,ux),c=Math.cos(angle),s=Math.sin(angle)
 function screen([u,v,h]){
  const depth=u*s+v*c
  const perspective=740/(740-depth*sin-h*cos)
  return [x+(u*c-v*s)*perspective,y+(depth*cos-h*sin)*perspective]
 }
 function face(fill,...pts){
  g.beginPath()
  for(const pt of pts)g.lineTo(...screen(pt))
  g.closePath();g.fillStyle=fill;g.fill()
 }
 function box(a,b,l,r,h,k,top,wall=top,end=wall){
  const side=c>=0?r:l,front=s>=0?b:a
  face(wall,[a,side,h],[b,side,h],[b,side,k],[a,side,k])
  face(end,[front,l,h],[front,r,h],[front,r,k],[front,l,k])
  face(top,[a,l,k],[a,r,k],[b,r,k],[b,l,k])
 }
 const order=s>=0?[2,1,0]:[0,1,2]
 g.save()
 g.shadowColor='#15263770';g.shadowBlur=6;g.shadowOffsetY=3
 face('#27374a66',[-112,-7,0],[10,-7,0],[10,7,0],[-112,7,0])
 g.shadowColor='transparent'
 box(-108,8,-3,3,0,3,'#30394b')
 for(const i of order){
  const b=10-i*41,a=b-38
  for(const t of [a+3,b-10])box(t,t+7,-6.5,6.5,0,4,'#15283b')
  box(a,b,-7,7,3,5,'#56697c','#304256')
  box(a,b,-7,7,5,8,color,color)
  box(a,b,-7,7,8,15,'#fafcff','#e1e8ef','#d4dce5')
  for(let j=a+3;j<b-3;j+=6)box(j,j+4.7,-7.06,7.06,9,13,'#283d59')
  if(i===0){
   box(b-.2,b+.3,-6,6,9,14,'#1e3450')
   for(const v of [-5,3])box(b,b+.5,v,v+2,6,7.6,'#fff6ad')
  }
  box(a,b,-7,7,15,16,color)
  box(a+.5,b-.5,-6.5,6.5,16,17,'#fbfdff','#bbc9d6')
  if(i===0)box(b-5,b,-6.5,6.5,16,17.2,color)
  for(const t of [a+6,b-15])box(t,t+7,-4,4,17,18,'#c8d2dc','#8599aa')
 }
 g.restore()
}
