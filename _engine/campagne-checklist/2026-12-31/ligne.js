const {chromium}=require('playwright'),fs=require('fs');
const N=8,H=1350,W=1080*N,F='/home/user/carousels/_engine/fonts/PlusJakartaSans-';
const ff=[600,800].map(w=>`@font-face{font-family:P;font-weight:${w};src:url(data:font/ttf;base64,${fs.readFileSync(F+w+'.ttf').toString('base64')})}`).join('');
// points [x,y,rayon] -> trace arrondi
function rd(p){let d=`M${p[0][0]} ${p[0][1]}`;for(let i=1;i<p.length-1;i++){const [a,b,c]=[p[i-1],p[i],p[i+1]],r=b[2]||0,u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-b[0],c[1]-b[1]],lu=Math.hypot(...u),lv=Math.hypot(...v);
 const cs=(u[0]*v[0]+u[1]*v[1])/lu/lv,an=Math.acos(Math.max(-1,Math.min(1,cs)));let t=r/Math.tan(an/2);t=Math.min(t,lu*.98,lv*.98);const R=t*Math.tan(an/2);const sw=(u[0]*v[1]-u[1]*v[0])<0?1:0;
 d+=`L${b[0]+u[0]/lu*t} ${b[1]+u[1]/lu*t}A${R} ${R} 0 0 ${sw} ${b[0]+v[0]/lv*t} ${b[1]+v[1]/lv*t}`}
 const e=p[p.length-1];return d+`L${e[0]} ${e[1]}`}
const S=(k)=>1080*k;
// 1. la ligne ecrit 2027
const w=180,g=54,h=400,y=392,X=i=>99+i*(w+g);
const two=x=>[[x,y+120],[x,y,89.5],[x+w,y,89.5],[x+w,y+185,80],[x,y+h,34],[x+w,y+h]];
const d=[], c=[];
c.push(rd([[-40,y+h+108],[X(0),y+h+108,60],[X(0),y+118]]));
d.push(rd(two(X(0))));
c.push(rd([[X(0)+w,y+h],[X(1)+90,y+h]]));
d.push(rd([[X(1)+89,y+h],[X(1)+w,y+h,89.5],[X(1)+w,y,89.5],[X(1),y,89.5],[X(1),y+h,89.5],[X(1)+91,y+h]]));
c.push(rd([[X(1)+90,y+h],[X(2),y+h,60],[X(2),y+118]]));
d.push(rd(two(X(2))));
c.push(rd([[X(2)+w,y+h],[X(3)-16,y+h,34],[X(3)-16,y,34],[X(3)+30,y]]));
const E1=900;
d.push(rd([[X(3)+14,y],[X(3)+w,y,40],[X(3)+40,y+h+0,40],[X(3)+40,E1,60],[1080,E1]]));
// 2 a 7. la ligne principale
const B=1000;
const m=[[1080,E1],[S(1)+150,E1,90],[S(1)+330,690,90],[S(1)+470,690,90],[S(1)+760,1080,120],[S(2)+200,1080,140],[S(2)+330,B,140],
 [S(3)+120,B,150],[S(3)+350,1225,130],[S(3)+640,1225,130],[S(3)+880,B,150],
 [S(4)+540,B]];
const lr=170; // boucle
const loop=`A${lr} ${lr} 0 1 0 ${S(4)+540-.1} ${B}`; 
const m2=[[S(4)+540,B],[S(5)+90,B,150],[S(5)+350,580,120],[S(5)+730,580,120],[S(5)+990,B,150],[S(6)+560,B],[S(7),B]];
const main=rd(m)+loop+rd(m2).replace(/^M/,'L');
// les amis : lignes paralleles
const off=[-96,-52,52,96]; const col=['#CDB2FD','#B4C3F7','#9FD3EF','#8FE2E8'];
const par=(pts,o)=>pts; // calcul dans la page
const fr=[
 {o:-52,st:[S(2)+250,1290],lab:null},
];
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:H}});
 // chemin des amis = decalage de la ligne centrale (sans boucle) + entree + sortie
 const ctr=rd([...m.slice(5),...m2.slice(1,5),[S(6)+40,B]]);
 await p.setContent('<svg xmlns="http://www.w3.org/2000/svg"><path id=c d="'+ctr+'"/></svg>');
 const pts=await p.evaluate(()=>{const c=document.getElementById('c'),L=c.getTotalLength(),o=[];for(let s=0;s<=L;s+=6){const a=c.getPointAtLength(Math.max(0,s-1)),q=c.getPointAtLength(s),b=c.getPointAtLength(Math.min(L,s+1));const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;o.push([q.x,q.y,-dy/l,dx/l])}return o});
 const OFF=[-84,-46,46,84], joinx=[S(2)+700,S(2)+470,S(2)+610,S(2)+840];
 const start=[[S(2)+455,655],[S(2)+250,775],[S(2)+330,1255],[S(2)+610,1255]];
 const endp=[[S(6)+640,640],[S(6)+830,780],[S(6)+790,1255],[S(6)+350,1255]], leave=[S(6)+250,S(6)+480,S(6)+530,S(6)+110];
 const names=['Flatmate','Classmate','Bus stop stranger','Buddy'], cities=['Prague','Lisbon','Kraków','Bologna'];
 let friends='',lab='';
 OFF.forEach((o,i)=>{const q=pts.filter(a=>a[0]>joinx[i]&&a[0]<S(6)+30).map(a=>[a[0]+a[2]*o,a[1]+a[3]*o]);const y0=B+o;
  const s=start[i],e=endp[i];const v=Math.abs(y0-s[1]);
  const head=rd([[s[0],s[1]],[s[0]+0.01,s[1]],[joinx[i],y0,50],[joinx[i]+1,y0]]);
  const A=[s,[Math.max(s[0]+20,joinx[i]-v),s[1],60],[joinx[i],y0,60],[joinx[i]+60,y0]];
  let d1=rd(A); q.filter(a=>a[0]>joinx[i]+60).forEach(a=>d1+=`L${a[0].toFixed(1)} ${a[1].toFixed(1)}`);
  const v2=Math.abs(y0-e[1]); const Z=[[S(6)+30,y0],[leave[i],y0,70],[leave[i]+v2,e[1],60],[Math.max(e[0]+0,leave[i]+v2+40),e[1]]];
  const z=Z[Z.length-1]; d1+=rd(Z).replace(/^M/,'L');
  friends+=`<path d="${d1}" stroke="${col[i]}" stroke-width="15"/>`;
  const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="17" fill="#fff" stroke="${col[i]}" stroke-width="11"/>`;
  lab+=dot(...s)+dot(...z);
  const up=i<2; lab+=`<text x="${s[0]}" y="${s[1]+(up?-36:58)}" class="n" text-anchor="middle">${names[i]}</text><text x="${z[0]+34}" y="${z[1]+12}" class="n">${cities[i]}</text>`;
 });
 const T=[['JAN','You land.','Say yes to everything in week one.'],['FEB','You find your people.','Same table, every Sunday.'],['MAR','The dip.','Everyone gets one. It goes back up.'],['APR','The detour.','Missed the train? Best weekend of the year.'],['MAY','The peak.','You give the directions now.'],['JUN','The way home.','Different cities, same group chat.']];
 let txt=''; T.forEach((t,i)=>{const low=false; txt+=`<div class="t" style="left:${S(i+1)}px;top:${low?930:110}px"><span class="m">${t[0]}</span><h2>${t[1]}</h2><p>${t[2]}</p></div>`});
 const st=(x,y,r=25)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#1E1B3A" stroke-width="11"/>`;
 const logo='data:image/png;base64,'+fs.readFileSync('/home/user/saj-assets/story/public/logo_saj.png').toString('base64');
 const html=`<style>${ff}*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;position:relative;overflow:hidden;font-family:P;background:#FAF9FE}
 .g{position:absolute;top:0;width:1080px;height:${H}px;background:linear-gradient(150deg,#B07EFC 0%,#8AA6EE 55%,#5CD9E3 100%)}svg.l{position:absolute;left:0;top:0;fill:none;stroke-linecap:round;stroke-linejoin:round}
 .n{font:600 38px P;fill:#1E1B3A}.t{position:absolute;width:1080px;padding:0 84px}.m{display:inline-block;font-weight:800;font-size:34px;letter-spacing:.06em;color:#fff;background:linear-gradient(100deg,#A873FA,#7F9CEB);border-radius:40px;padding:9px 28px 10px}
 h2{font-weight:800;font-size:106px;line-height:112px;letter-spacing:-.03em;color:#1E1B3A;margin-top:24px}p{font-weight:600;font-size:43px;line-height:58px;color:#4A4668;margin-top:18px}
 .c{position:absolute;left:84px;color:#fff;font-weight:800;font-size:124px;line-height:1;letter-spacing:-.03em}.sw{position:absolute;right:auto;left:762px;top:1184px;background:#fff;color:#141414;font-weight:600;font-size:38px;border-radius:50px;padding:20px 40px;white-space:nowrap}
 .e{position:absolute;left:${S(7)}px;width:1080px;text-align:center;color:#141414}</style>
 <div class="g" style="left:0"></div><div class="g" style="left:${S(7)}px"></div>
 <svg class="l" width="${W}" height="${H}"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="1080" y1="0" x2="${S(7)}" y2="0"><stop offset="0" stop-color="#A46DFB"/><stop offset=".5" stop-color="#7C95EE"/><stop offset="1" stop-color="#3FC9DA"/></linearGradient></defs>
 <g stroke="#fff" stroke-width="34"><g opacity=".26">${c.map(x=>`<path d="${x}"/>`).join('')}</g>${d.map(x=>`<path d="${x}"/>`).join('')}<path d="M${S(7)} ${B}H${S(7)+300}" stroke-linecap="butt"/></g>
 <g>${friends}</g><path d="${main}" stroke="url(#g)" stroke-width="34" stroke-linecap="butt"/>
 ${lab}${st(S(1)+880,1080)}${st(S(3)+495,1225)}${st(S(4)+540,B-2*lr)}${st(S(5)+540,580)}${st(S(6)+850,B)}
 <text x="${S(1)+880}" y="1160" class="n" text-anchor="middle">You are here</text><text x="${S(6)+850}" y="${B-52}" class="n" text-anchor="middle">You</text></svg>
 <div class="c" style="top:196px">Your Erasmus</div><div class="c" style="top:962px">in one line</div><div class="sw">Swipe →</div>${txt}
 <div class="e" style="top:120px"><img src="${logo}" style="height:300px;filter:brightness(0) invert(1)"></div>
 <div class="e" style="top:478px;font-weight:800;font-size:96px;line-height:104px;letter-spacing:-.03em">Your line starts<br>with a checklist</div><div class="e" style="top:738px;font-weight:600;font-size:44px;color:#fff">50 things to tick before you go. Free PDF.</div>
 <div class="e" style="top:${B-62}px"><span style="display:inline-block;background:#141414;color:#fff;font-weight:600;font-size:46px;line-height:124px;border-radius:62px;padding:0 66px">Comment CHECKLIST</span></div>`;
 fs.writeFileSync('ny.html',html); await p.setViewportSize({width:W,height:H}); await p.setContent(html); await p.evaluate(()=>document.fonts.ready);
 await p.screenshot({path:'wide.png'}); for(let i=0;i<N;i++) await p.screenshot({path:`0${i+1}.png`,clip:{x:1080*i,y:0,width:1080,height:H}});
 await b.close()})()
