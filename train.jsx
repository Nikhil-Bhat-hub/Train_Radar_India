import React from 'react'
export function Logo(){
 return <svg width="45" height="44" viewBox="0 0 48 44" fill="none" aria-hidden="true">
 <path d="M6 13h14l-2 3H4zm-4 7h16l-2 3H0zm4 7h8l-1 3H4z" fill="#1261df"/>
 <path d="M18 5C23 2 37 2 41 5c3 2 4 6 4 11v11c0 4-3 7-7 7H20c-5 0-7-3-6-8l2-14c.4-3 1-6 2-7Z" fill="#105fe6"/>
 <path d="M20 13c0-1 .6-2 2-2h16c1 0 2 1 2 2v7c-6 2-15 2-21 0z" fill="white"/>
 <path d="M25 7h10" stroke="white" strokeWidth="2.1" strokeLinecap="round"/>
 <path d="m20 32-7 9h5l6-8m13-1 7 9h-5l-6-8" fill="#1155c8"/>
 <path d="M20 38h17" stroke="#125ddd" strokeWidth="2.4"/>
 <circle cx="21" cy="27" r="2.1" fill="white"/><circle cx="38" cy="27" r="2.1" fill="white"/>
 </svg>
}
export function Train({k}){
 const [main,dark,light]=[['#2967bf','#112d67','#f6fbff'],['#ed3935','#84241d','#fff2da'],['#2797d4','#174b8c','#d4f1fe'],['#168978','#0d473f','#e9f4ea'],['#ea8016','#92361d','#fff2d5']][k]
 const s='paint'+k
 const paint=a=>'url(#'+s+a+')'
 return <svg width="86" height="58" viewBox="0 0 110 72" aria-hidden="true">
 <defs>
 <linearGradient id={s+'s'} x2=".05" y2="1"><stop stopColor="#ebf1f4"/><stop offset=".17" stopColor="#bac4ce"/><stop offset=".42" stopColor={light}/><stop offset="1" stopColor="#778899"/></linearGradient>
 <linearGradient id={s+'f'} x1=".2" x2=".5" y2="1"><stop stopColor="white"/><stop offset=".65" stopColor={light}/><stop offset="1" stopColor="#9ba8bb"/></linearGradient>
 <linearGradient id={s+'c'} x2=".3" y2="1"><stop stopColor={main}/><stop offset="1" stopColor={dark}/></linearGradient>
 <linearGradient id={s+'g'} x1="0" y1="0" x2=".9" y2=".8"><stop stopColor="#0f1c2f"/><stop offset=".48" stopColor="#445e73"/><stop offset=".54" stopColor="#263447"/><stop offset="1" stopColor="#111b29"/></linearGradient>
 <linearGradient id={s+'m'}><stop stopColor="white" stopOpacity="0"/><stop offset=".19" stopColor="white"/></linearGradient>
 <mask id={s+'mask'}><rect width="110" height="72" fill={paint('m')}/></mask>
 </defs>
 <g mask={paint('mask')}>
 <path d="M0 47 96 58 58 67 0 51Z" fill="#abb6c3" opacity=".4"/>
 <path d="M0 44 61 60 94 53 96 58 59 64 0 48" fill="#253347"/>
 {[10,19,32,48,56].map(x=><circle key={x} cx={x} cy={45+x*.26} r={1.9+x*.045} fill="#182331"/>)}
 {k===0?<g>
 <path d="M0 24 65 6 Q78 5 88 12 Q99 22 104 44 C106 52 102 56 95 58 L71 63 0 45Z" fill={paint('s')} stroke="#a1adbb" strokeWidth=".8"/>
 <path d="M0 28 66 11 Q80 7 89 17 L97 32 97 41 74 43 59 27 0 35Z" fill={paint('c')}/>
 <path d="m0 39 58 4q6 1 13 10l28-3-5 7-22 5L0 44" fill={paint('c')}/>
 <path d="M70 9Q88 7 94 22L104 45Q106 56 96 57L79 60Q72 60 68 50L61 25Q59 12 70 9" fill={paint('f')}/>
 <path d="M63 15Q69 8 83 11Q93 14 98 32C89 36 77 36 70 34Z" fill={paint('g')}/>
 <path d="M67 17Q78 14 89 17M71 31l10-13" stroke="white" opacity=".32" strokeWidth="2"/>
 <path d="m69 34 11 9 17-1 3-10q-16 5-31 2" fill="#1b334b"/>
 <path d="m74 37 7 2 1 2-6-1zm23-2-4 3v2l4-2z" fill="#fff9cf"/>
 <path d="M69 50q13 6 35-2c1 6-3 9-10 10l-15 3q-7 0-10-11" fill="#21488b"/>
 <path d="m81 54 19-3-3 5-15 3" fill="#132843"/>
 <circle cx="89" cy="47" r="2" fill="#df9f31"/>
 </g>:<g>
 <path d="M0 24 56 11 83 9 99 15 99 54 69 62 0 45Z" fill={paint('s')}/>
 <path d="M27 17 35 7 53 15M36 7H25" stroke="#425368" fill="none" strokeWidth="1.7"/>
 <path d="m0 25 62-14 7 5-6 40L0 42" fill={paint('c')}/>
 <path d="M63 15 91 13 100 18 100 53 68 60 62 55Z" fill={k===2?paint('f'):main}/>
 <path d="M64 18 97 17 98 32 65 33Z" fill="#e1e2ce"/>
 <path d="m65 20 14-1v11l-13 1zm17-1 13-.5 1 11-14 1z" fill={paint('g')}/>
 <path d="M0 35 62 36 100 34v5l-36 3L0 38Z" fill={k===2?main:'#ffe5a3'}/>
 <path d="m0 41 64 9 36-5v9l-34 8L0 45" fill={paint('s')}/>
 <path d="m66 49 34-4v10l-34 7Z" fill="#243241"/>
 <path d="m68 55 29-5" stroke="#a4b3bc" strokeWidth="2.7" strokeDasharray="2 2"/>
 <path d="M0 24 21 20 22 45 0 42ZM34 17 36 12 59 8 91 9 100 16 66 17 59 13Z" fill={paint('s')}/>
 <path d="M40 22 51 20 52 31 40 32ZM54 20l6-2 1 13h-7" fill={paint('g')}/>
 <path d="m30 23 6-1v10h-6Zm-6 1 4-1v9h-4" fill={dark}/>
 <path d="m22 21 1 26m16-30 1 30M53 19v29" stroke="#152c40" opacity=".55"/>
 <circle cx="81" cy="36" r="3.6" fill="#314254"/><circle cx="81" cy="36" r="2.3" fill="#fffce7"/>
 <path d="M68 44h6m17-1h6M72 14h13" stroke="#fff9de" strokeWidth="2.5"/>
 <path d="m79 51 8-1v6l-8 1" fill="#101c2c"/>
 </g>}
 {[2,7,13,20,28,37,48].filter(x=>k===0||x<20).map(x=><path key={x} d={'M'+x+' '+(29-.207*x)+'l'+(3+x*.08)+' -.7v'+(5+.14*x)+'h-'+(3+x*.08)+'z'} fill={paint('g')}/>)}
 </g></svg>
}
