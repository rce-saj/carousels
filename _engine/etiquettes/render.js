// SAJ carousels, label style (real photo + white label + gradient label).
// node render.js spec.json OUT  ->  OUT/ig/01.png...  OUT/tt/01.jpg...  Exit 1 when a rule is broken (nothing to show yet).
// The look lives here and only here: the agent writes the spec, never the CSS. See LISEZMOI.txt.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),cp=require('child_process');
const [,,specFile,OUT]=process.argv;
const spec=JSON.parse(fs.readFileSync(specFile,'utf8')),dir=path.dirname(path.resolve(specFile));
const W=1080,H=1350,X=98,Y=80,ENG=path.join(__dirname,'..');
const url=f=>'file://'+f,bad=[],say=(w,t)=>bad.push(`${w}: ${t}`);

// ---------- texts ----------
const n=spec.slides.length+2,all=[spec.cover,...spec.slides,spec.end];
const texts=all.flatMap((s,i)=>[...s.title,...(s.small?[s.small]:[])].map(t=>[`image ${i+1}`,t])).concat([['end label',spec.end.label]]);
const EXP={link:/^Link in bio$/,save:/^Save it for later$/,comment:/^Comment /,send:/^Send it to /};
if(!EXP[spec.end.cta]?.test(spec.end.label))say('end label',`"${spec.end.label}" does not match cta "${spec.end.cta}"`);
if(/link in bio|save it|comment|send it/i.test([spec.end.small,...spec.end.title].join(' ')))say(`image ${n}`,'a second call to action: only the label may ask something');
if(spec.slides.length<3||spec.slides.length>7)say('spec','3 to 7 ideas, one per image');
all.forEach((s,i)=>{if(s.title.length!=2)say(`image ${i+1}`,'the title needs two lines')});
if(spec.cover.small)say('image 1','no small line on the cover');
for(const[w,t]of texts){if(/\s[-–—]\s|[–—]|\w-\w/.test(t))say(w,`dash in "${t}"`);if(/^\s*0?\d{1,2}[.):]?\s*$|^\s*0\d\b/.test(t))say(w,`numbered title "${t}"`);if(/\p{Extended_Pictographic}/u.test(t))say(w,`emoji on the image "${t}"`)}
const seen={};all.forEach((s,i)=>{if(seen[s.photo])say(`image ${i+1}`,'same photo as image '+seen[s.photo]);seen[s.photo]=i+1});
const cap=spec.captions||{};
for(const k of['instagram','tiktok']){const c=cap[k];if(!c){say('captions',k+' missing');continue}
  if(/[–—]|\s-\s/.test(c))say('captions',k+': dash');
  if((c.match(/#\w+/g)||[]).length>5)say('captions',k+': more than 5 hashtags');
  const m=c.match(/\p{Emoji_Modifier_Base}(?!\u{1F3FB})/gu);if(m)say('captions',`${k}: ${m.join(' ')} must be in light beige, like 👇🏻`)}
const norm=s=>(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
if(!cap.tiktok_title)say('captions','tiktok_title missing');
else{if(cap.tiktok_title.length>90)say('captions','tiktok_title over 90 characters');if(norm(cap.tiktok).includes(norm(cap.tiktok_title)))say('captions','the TikTok title is repeated in the description')}

// ---------- images ----------
const st='fill="none" stroke="#141414" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"',svg=p=>`<svg viewBox="0 0 24 24">${p}</svg>`;
const ICON={link:{ig:`<path d="M10.2 13.8a4.6 4.6 0 0 0 6.9.5l3-3a4.6 4.6 0 0 0-6.5-6.5l-1.7 1.7M13.8 10.2a4.6 4.6 0 0 0-6.9-.5l-3 3a4.6 4.6 0 0 0 6.5 6.5l1.7-1.7" ${st}/>`},
 save:{ig:`<polygon points="20 21 12 13.44 4 21 4 3 20 3" ${st}/>`,tt:`<path d="M5.6 2.6h12.8c1 0 1.7.7 1.7 1.7v16.1c0 1-1.1 1.6-1.9 1l-5.5-3.7a1.3 1.3 0 0 0-1.4 0l-5.5 3.7c-.8.6-1.9 0-1.9-1V4.3c0-1 .7-1.7 1.7-1.7z" ${st}/>`},
 comment:{ig:`<path d="M20.656 17.008a9.993 9.993 0 1 0-3.59 3.615L22 22Z" ${st}/>`,tt:`<path d="M12 2.6C6.2 2.6 1.6 6.4 1.6 11.2c0 4.7 4.5 8.3 10.1 8.5v2.3c0 .5.5.8.9.6 4.9-2.3 9.8-6.2 9.8-11.4 0-4.8-4.6-8.6-10.4-8.6z" ${st}/><g fill="#141414"><circle cx="7.6" cy="11.2" r="1.3"/><circle cx="12" cy="11.2" r="1.3"/><circle cx="16.4" cy="11.2" r="1.3"/></g>`},
 send:{ig:`<path d="M22 3 9.2 10.1M22 3l-7.2 18.5-5.600-11.400L2 3Z" ${st}/>`,tt:`<path d="M13.500 4v4.300C6.500 8.700 3 13 2.200 19.500c2.800-3.700 6.300-5.300 11.300-5.300v4.300L22 11.200Z" ${st}/>`}};
const css=`@font-face{font-family:J;font-weight:600;src:url(${url(ENG+'/fonts/PlusJakartaSans-600.ttf')})}@font-face{font-family:J;font-weight:800;src:url(${url(ENG+'/fonts/PlusJakartaSans-800.ttf')})}
*{box-sizing:border-box;margin:0;padding:0}body{font-family:J;-webkit-font-smoothing:antialiased}
.s{position:absolute;top:0;width:${W}px;height:${H}px;overflow:hidden}.ph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.v{position:absolute;left:0;right:0}.vt{top:0;height:460px;background:linear-gradient(rgba(16,20,28,.5),rgba(16,20,28,.34) 45%,rgba(16,20,28,0))}.vb{bottom:0;height:620px;background:linear-gradient(rgba(16,20,28,0),rgba(16,20,28,.38) 45%,rgba(16,20,28,.56))}
.logo{position:absolute;height:156px;filter:drop-shadow(0 1px 5px rgba(15,15,30,.6))}
.bk{position:absolute;display:flex;flex-direction:column}.bk.l{left:${X}px;align-items:flex-start}.bk.r{right:${X}px;align-items:flex-end}
.bk span{display:inline-block;background:#fff;color:#141414;white-space:nowrap}
.t{height:108px}.t span{height:109px;line-height:101px;font-size:84px;font-weight:800;letter-spacing:-.035em;padding:0 24px}
.bk .g{color:#fff;background:linear-gradient(rgba(30,70,160,.36),rgba(30,70,160,.36)),linear-gradient(100deg,#B07EFC 0%,#8AA6EE 55%,#5CD9E3 100%)}
.bk i{height:14px}.bk .p{height:64px}.bk .p span{height:65px;line-height:60px;font-size:45px;font-weight:600;color:#2B2738;padding:0 24px}
.cta{position:absolute;display:flex;align-items:center;gap:16px;background:#fff;color:#141414;font-weight:800;font-size:54px;letter-spacing:-.03em;line-height:78px;height:86px;padding:0 24px;white-space:nowrap}.cta svg{width:50px;height:50px;overflow:visible}`;
const esc=s=>s.replace(/'/g,'’').replace(/&/g,'&amp;').replace(/</g,'&lt;');
const blk=(s,side,top)=>`<div class="bk ${side}" style="top:${top}px"><div class="t"><span>${esc(s.title[0])}</span></div><div class="t"><span class="g">${esc(s.title[1])}</span></div>${s.small?`<i></i><div class="p"><span>${esc(s.small)}</span></div>`:''}</div>`;
const logo=p=>`<img class="logo" style="${p}" src="${url(ENG+'/assets/logo_white.png')}">`;
const photo=s=>`<img class="ph" data-f="${path.basename(s.photo)}" src="${url(path.resolve(dir,s.photo))}" style="object-position:${(s.x??.5)*100}% ${(s.y??.5)*100}%;transform-origin:${(s.x??.5)*100}% ${(s.y??.5)*100}%;transform:scale(${s.zoom||1})${s.flip?' scaleX(-1)':''}">`;
const html=net=>all.map((raw,i)=>{const s={...raw,...(raw[net]||{})},tt=net=='tt',last=i==n-1;let b;
  if(i==0){let at=s.at||'tl';if(tt)at=at=='bl'?'tl':at;const top=at[0]=='t';
    b=`<div class="v ${top?'vb':'vt'}"></div>`+(s.nologo?'':logo({tl:`right:${X}px;top:${H-Y-156}px`,tr:`left:${X}px;top:${H-Y-156}px`,bl:`right:${X}px;top:${tt?Y:206}px`}[at]))+blk(s,at[1],top?Y:H-Y-217)}
  else if(last)b='<div class="v vt"></div>'+logo(`right:${X}px;top:${Y}px`)+blk(s,'l',Y)+`<div class="cta" style="right:${X}px;top:${tt?1105:H-Y-86}px">${svg(ICON[s.cta][net]||ICON[s.cta].ig)}${esc(s.label)}</div>`;
  else b=blk(s,'l',s.at=='bottom'?(tt?1180:H-Y)-217-(s.small?79:0):Y);
  return `<section class="s" style="left:${i*W}px">${photo(s)}${b}</section>`}).join('');
const measure=()=>{const o=[];document.querySelectorAll('.bk').forEach(b=>{const q=[...b.querySelectorAll('.t span')],w=()=>q.map(e=>e.getBoundingClientRect().width),d=w()[0]-w()[1];
   if(Math.abs(d)<40){const k=d<0?0:1;q[k].style.letterSpacing=(-2.94+Math.abs(d)/q[k].textContent.length)+'px'}});
  document.querySelectorAll('.s').forEach((s,i)=>{const L=i*1080,say=t=>o.push(`image ${i+1}: ${t}`),q=[...s.querySelectorAll('.t span')],w=q.map(e=>e.getBoundingClientRect().width-48),r=Math.min(...w)/Math.max(...w);
   if(r<.78)say(`title lines too different in width (${r.toFixed(2)}, 0.78 needed): rewrite "${q.map(e=>e.textContent).join(' / ')}"`);
   for(const e of s.querySelectorAll('.bk span,.cta,.logo')){const b=e.getBoundingClientRect();if(b.left-L<97||L+1080-b.right<97)say(`too long: "${e.textContent||'logo'}"`)}
   const lg=s.querySelector('.logo'),B=lg&&lg.getBoundingClientRect();if(B)for(const e of s.querySelectorAll('.bk span')){const b=e.getBoundingClientRect();if(b.left<B.right+20&&b.right>B.left-20&&b.top<B.bottom&&b.bottom>B.top)say(`"${e.textContent}" touches the logo: shorter line`)}
   const p=s.querySelector('.ph');if(!p.naturalWidth)say('photo not found');else if(Math.min(p.naturalWidth/1080,p.naturalHeight/1350)<1)say(`photo too small (${p.naturalWidth}x${p.naturalHeight})`)});return o};
(async()=>{const br=await chromium.launch();
 await Promise.all(['ig','tt'].map(async net=>{const d=path.join(OUT,net);fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true});
  const pg=await br.newPage({viewport:{width:W*n,height:H},deviceScaleFactor:1}),f=path.join(OUT,`_${net}.html`);
  fs.writeFileSync(f,`<!doctype html><meta charset=utf8><style>${css}</style><body>${html(net)}`);
  await pg.goto(url(path.resolve(f)));await pg.evaluate(()=>document.fonts.ready);
  for(const t of await pg.evaluate(measure))say(net,t);
  for(let i=0;i<n;i++)await pg.screenshot({path:`${d}/${String(i+1).padStart(2,'0')}.png`,clip:{x:i*W,y:0,width:W,height:H}});
  await pg.close();fs.unlinkSync(f)}));
 await br.close();
 cp.execFileSync('python3',['-c',`import sys,glob,os
from PIL import Image
for f in glob.glob(sys.argv[1]+'/tt/*.png'):Image.open(f).convert('RGB').save(f[:-3]+'jpg',quality=95,subsampling=0);os.remove(f)
for f in glob.glob(sys.argv[1]+'/ig/*.png'):Image.open(f).convert('RGB').save(f,optimize=True)`,OUT]);
 console.log(bad.length?'TO FIX\n  '+bad.join('\n  '):`OK, ${n} images for Instagram and TikTok in ${OUT}`);process.exit(bad.length?1:0)})();
