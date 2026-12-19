export function Island({ completed }: { completed: string[] }) {
  return <svg className="island" viewBox="0 0 800 450" role="img" aria-label="אי קסום עם יער, בית ונחל">
    <defs><linearGradient id="land" x2="0" y2="1"><stop stopColor="#d7dfad"/><stop offset="1" stopColor="#a9c49a"/></linearGradient><filter id="shadow"><feGaussianBlur stdDeviation="13"/></filter></defs>
    <ellipse cx="408" cy="377" rx="297" ry="35" fill="#b5d5ca" opacity=".45" filter="url(#shadow)"/>
    <path d="M88 299Q66 227 180 207Q208 130 316 166Q403 104 503 158Q624 129 657 214Q743 225 717 300Q697 379 421 389Q175 394 88 299" fill="#90b59b"/>
    <path d="M88 279Q66 207 180 187Q208 110 316 146Q403 84 503 138Q624 109 657 194Q743 205 717 280Q697 359 421 369Q175 374 88 279" fill="url(#land)"/>
    <path d="M507 153Q441 212 503 255T479 359" fill="none" stroke="#91c8cc" strokeWidth="45"/>
    <path d="M502 160Q452 214 508 252T490 352" fill="none" stroke="#b9e0dc" strokeWidth="4" strokeDasharray="18 15"/>
    <path d="M185 290Q279 334 333 266T473 280T613 237" fill="none" stroke="#f6edce" strokeWidth="21" strokeLinecap="round"/>
    {[ [182,190,1], [235,153,.85], [140,239,.7], [587,177,.85], [634,202,.65], [306,161,.65] ].map(([x,y,s],i)=><g key={i} transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0V75" stroke="#9d8360" strokeWidth="10" strokeLinecap="round"/><ellipse cy="-4" rx="31" ry="46" fill={i%2?'#537b59':'#638c61'}/><path d="M-12-20Q-23 0-13 13" fill="none" stroke="#89a575" strokeWidth="5" strokeLinecap="round"/></g>)}
    <g transform="translate(344 213)"><rect x="-36" y="0" width="73" height="61" rx="5" fill={completed.includes('bet')?'#faf0ce':'#c7bc9c'}/><path d="M-50 3L0-43 50 3Z" fill={completed.includes('bet')?'#cc7e61':'#acaa8d'}/><path d="M-9 61V30Q0 17 10 30V61" fill="#7e8060"/><rect x="19" y="17" width="11" height="13" rx="3" fill="#f7d57b"/></g>
    {completed.includes('gimel')&&<g transform="translate(502 278) rotate(-15)"><rect x="-40" y="-17" width="80" height="34" rx="4" fill="#b78459"/>{[-28,-14,0,14,28].map(x=><path key={x} d={`M${x}-14v28`} stroke="#e6bf85" strokeWidth="3"/>)}</g>}
    <g transform="translate(218 280)"><ellipse cy="5" rx="21" ry="18" fill="#fff6e5"/><ellipse cx="-8" cy="-19" rx="6" ry="19" fill="#fff6e5" transform="rotate(-13)"/><ellipse cx="9" cy="-20" rx="6" ry="19" fill="#fff6e5" transform="rotate(13)"/><circle cx="-7" cy="1" r="2" fill="#354d40"/><circle cx="7" cy="1" r="2" fill="#354d40"/><path d="M-2 7h4" stroke="#ce9b8a" strokeWidth="3" strokeLinecap="round"/></g>
    {[ [285,320],[400,305],[608,279],[166,285],[560,322] ].map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}><path d="M0 0v12" stroke="#719662" strokeWidth="2"/><circle r="5" fill={i%2?'#faf0c3':'#e8ad8c'}/><circle r="2" fill="#c29b4c"/></g>)}
    <g fill="#fffdf4" opacity=".85"><path d="M92 107q-22-22-42 0-25-6-29 12h105q-5-18-34-12"/><path d="M694 93q-22-22-42 0-25-6-29 12h105q-5-18-34-12"/></g>
    <g fill="#e2b457"><path d="m386 70 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/><path d="m664 156 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/></g>
  </svg>;
}

