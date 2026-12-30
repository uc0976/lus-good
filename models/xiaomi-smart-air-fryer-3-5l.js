// 3D 模型：xiaomi-smart-air-fryer-3-5l
// 照官方照片的外觀做的示意模型，不是官方模型。沒有放品牌商標；背面和內部看不清楚的地方是推測的。
// 形狀全部在瀏覽器裡用 Three.js 畫出來。glb 只是一個看不見的方塊，讓檢視器知道大小。單位是公尺。
const SAY={
 zh:['照外觀做的示意模型，不是實品。按下面的按鈕拉出炸籃。','炸籃一拉出來就會停止加熱。側邊這排洞，就是湯會漏出來的地方。'],
 en:['An unofficial model based on how the air fryer looks, for illustration only. Press the button to pull out the basket.','Pulling out the basket stops the heating. These side holes are where soup would leak out.'],
 han:['照外觀做的示意模型，毋是實品。揤下跤的鈕仔，共炸籃搝出來看覓。','炸籃一下搝出來就會停止加熱。邊仔這排空，就是湯會漏出來的所在。'],
 poj:['Chiàu gōa-koan chò ê sī-ì bô͘-hêng, m̄-sī si̍t-phín. Chhi̍h ē-kha ê liú-á, kā chà-nâ giú--chhut-lâi khòaⁿ-māi.','Chà-nâ chi̍t-ē giú--chhut-lâi tō ē thêng-chí ka-jia̍t. Piⁿ-á chit pâi khang, tō sī thng ē lāu--chhut-lâi ê só͘-chāi.'],
 hl:['照外觀做ê示意模型，m̄是實品。揤下跤ê鈕仔，kā炸籃搝出來看māi。','炸籃一下搝出來tō ē停止加熱。邊仔這排空，tō是湯ē漏出來ê所在。']};
const say=k=>Object.fromEntries(Object.entries(SAY).map(([l,t])=>[l,t[k]]));
export const info={tab:'氣炸鍋',name:'氣炸鍋（示意，非實品）',bg:'#d8c6ae',ink:'#2b2118',sh:.75,pad:.06,fit:.84,start:-24,el:21,face:-38,dur:1900,sl:['拉出來','推回去','拉出多少'],say:v=>say(v<.3?0:1)};

export function rig(w,{T,C,clamp,ease}){
 w.clear();
 const A=.125,B=.132,EN=3.9,TP=Math.PI*2,V=(x,y,z)=>new T.Vector3(x,y,z);
 // ── 形狀工具 ──
 const oval=(d,N=220)=>Array.from({length:N},(_,i)=>{const t=i/N*TP,c=Math.cos(t),s=Math.sin(t),a=A-d,b=B-d,r=(Math.abs(c/a)**EN+Math.abs(s/b)**EN)**(-1/EN);return[r*c,r*s]});
 const square=(h,r,k=12)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([x,z],q)=>Array.from({length:k+1},(_,i)=>{const a=(q+i/k)*Math.PI/2;return[x*(h-r)+r*Math.cos(a),z*(h-r)+r*Math.sin(a)]}));
 // 夾角小的面磨順，夾角大的邊保持俐落
 const smooth=(g,deg=38)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=p.count,F=[],H=new Map(),K=[],a=V(),b=V(),c=V(),cs=Math.cos(deg*Math.PI/180);
  for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);const f=b.sub(a).cross(c.sub(a)).clone();f.u=f.clone().normalize();F.push(f);
   for(let j=0;j<3;j++){const k=[p.getX(i+j),p.getY(i+j),p.getZ(i+j)].map(x=>Math.round(x*1e6)).join();K.push(k);H.has(k)?H.get(k).push(f):H.set(k,[f])}}
  const N=new Float32Array(n*3);for(let i=0;i<n;i++){const f=F[i/3|0];a.set(0,0,0);for(const o of H.get(K[i]))if(o.u.dot(f.u)>cs)a.add(o);a.normalize();if(!a.lengthSq())a.copy(f.u);a.toArray(N,i*3)}
  g.setAttribute('normal',new T.BufferAttribute(N,3));return g};
 // 一圈一圈往上疊：rings=[[內縮,高度],…]
 const loft=(plan,rings)=>{const R=rings.map(([d,y])=>plan(d).map(([x,z])=>[x,y,z])),n=R[0].length,P=R.flat(2),I=[];
  for(let k=0;k<R.length-1;k++)for(let i=0;i<n;i++){const j=(i+1)%n,a=k*n,b=a+n;I.push(a+i,b+i,b+j,a+i,b+j,a+j)}
  P.push(0,rings[0][1],0,0,rings.at(-1)[1],0);const e=R.length*n,t=e-n;for(let i=0;i<n;i++){const j=(i+1)%n;I.push(e,i,j,e+1,t+j,t+i)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);return smooth(g)};
 const round=(y0,y1,r0,r1,k=10)=>[...Array.from({length:k+1},(_,i)=>{const q=i/k*Math.PI/2;return[r0*(1-Math.sin(q)),y0+r0*(1-Math.cos(q))]}),...Array.from({length:k+1},(_,i)=>{const q=i/k*Math.PI/2;return[r1*(1-Math.cos(q)),y1-r1+r1*Math.sin(q)]})];
 // 平面圖往上長高，邊緣帶一點倒角
 const up=(pts,y0,y1,bev=0,holes=[])=>{const s=new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z)));s.holes=holes.map(h=>new T.Path(h.map(([x,z])=>new T.Vector2(x,-z))));
  const g=new T.ExtrudeGeometry(s,{depth:y1-y0-2*bev,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:3});g.rotateX(-Math.PI/2);g.translate(0,y0+bev,0);return smooth(g)};
 // 機身正面在 x 位置有多突出
 const front=x=>B*(1-Math.abs(x/A)**EN)**(1/EN);
 // ── 材質 ──
 const mat=(color,roughness,o={})=>new T.MeshPhysicalMaterial({color,roughness,...o});
 const white=mat('#f3f3f1',.3,{clearcoat:.5,clearcoatRoughness:.18}),gray=mat('#85868a',.5),pale=mat('#dcdcd9',.45),line=mat('#a9aaa8',.6),dark=mat('#2f3134',.62),cave=mat('#1c1d1f',.8,{side:T.DoubleSide}),coat=mat('#3a3c40',.5,{metalness:.25}),steel=mat('#b9bbbd',.3,{metalness:.9}),rubber=mat('#26282a',.75);
 const root=new T.Group(),drawer=new T.Group();root.add(drawer);w.add(root);
 const add=(g,m,to=root,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;to.add(o);return o};
 // ── 機身 ──
 const Y0=.0335,Y1=.146,CUT=.08,CR=.0105,H=.2945;

 // 底部繞機身一圈的組合線
 add(up(oval(.0008),Y0-.0006,Y0-.0002),mat('#8f908e',.7)).castShadow=false;
 // 上蓋：四周一圈深色凹縫，中間微微鼓起
 add(up(oval(.0032),H-.001,H+.0003),dark);
 add(loft(oval,[[.0062,H-.0005],[.0056,H],[.0056,H+.0018],...Array.from({length:18},(_,i)=>{const q=(i+1)/18*Math.PI/2;return[.0056+.075*(1-Math.cos(q)),H+.0018+.0112*Math.sin(q)]})]),white);
 for(const x of[-.075,.075])for(const z of[-.08,.08])add(new T.CylinderGeometry(.0125,.0115,.009,32),pale,root,x,.0045,z);
 const part=(d0,d1,keep)=>{const cut=d=>{const p=oval(d,440),k=p.findIndex((q,i)=>keep(q)&&!keep(p.at(i-1)));return[...p.slice(k),...p.slice(0,k)].filter(keep)};return[...cut(d0),...cut(d1).reverse()]};
 // 沿著機身正面的弧線掃出一片：cut 是從哪裡開始，cols 是每一欄離端點多遠，sec 給那一欄的截面 [往內多深,高度]
 const sweep=(cut,cols,sec)=>{const p=oval(0,1600),k=p.findIndex((q,i)=>q[1]>cut&&p.at(i-1)[1]<=cut),f=[...p.slice(k),...p.slice(0,k)].filter(q=>q[1]>cut),L=[0];for(let i=1;i<f.length;i++)L.push(L[i-1]+Math.hypot(f[i][0]-f[i-1][0],f[i][1]-f[i-1][1]));
  const len=L.at(-1),P=[],I=[],at=(q,d)=>{let i=1;while(i<f.length-1&&L[i]<q)i++;const t=(q-L[i-1])/(L[i]-L[i-1]),a=f[i-1],b=f[i],l=L[i]-L[i-1],nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;return[a[0]+(b[0]-a[0])*t+nx*d,a[1]+(b[1]-a[1])*t+nz*d]};
  const S=cols(len),R=S.map(q=>sec(Math.min(q,len-q)).map(([d,y])=>{const[x,z]=at(q,d);return[x,y,z]})),n=R[0].length;R.flat().forEach(q=>P.push(...q));
  for(let c=0;c<R.length-1;c++)for(let i=0;i<n;i++){const j=(i+1)%n,a=c*n,b=a+n;I.push(a+i,b+j,b+i,a+i,a+j,b+j)}
  for(const[c,f]of[[0,1],[R.length-1,0]]){const m=[0,1,2].map(k=>R[c].reduce((t,q)=>t+q[k],0)/n),e=P.length/3;P.push(...m);for(let i=0;i<n;i++){const a=c*n+i,b=c*n+(i+1)%n;f?I.push(e,b,a):I.push(e,a,b)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);return smooth(g)};
 const bend=(q,r)=>q<r?r-Math.sqrt(Math.max(0,r*r-(r-q)**2)):0;
 // 機身是一整塊，沒有接縫；前面留一個圓角開口給炸籃
 {const ov=(t,d)=>{const c=Math.cos(t),z=Math.sin(t),a=A-d,b=B-d,q=(Math.abs(c/a)**EN+Math.abs(z/b)**EN)**(-1/EN);return[q*c,q*z]};
  let t0=0,t1=Math.PI/2;for(let i=0;i<50;i++){const m=(t0+t1)/2;ov(m,0)[1]<CUT?t0=m:t1=m}
  const M=3000,LT=[0];for(let i=1,p=ov(t0,0);i<=M;i++){const q=ov(t0+(Math.PI-2*t0)*i/M,0);LT.push(LT[i-1]+Math.hypot(q[0]-p[0],q[1]-p[1]));p=q}
  const len=LT[M],ang=q=>{let a=0,b=M;while(b-a>1){const m=a+b>>1;LT[m]<=q?a=m:b=m}return t0+(Math.PI-2*t0)*(a+(q-LT[a])/(LT[b]-LT[a]))/M};
  const e=Array.from({length:29},(_,i)=>CR*(1-Math.cos(i/28*Math.PI/2))),qs=[...e,...Array.from({length:120},(_,i)=>CR+(len-2*CR)*(i+1)/121),...e.map(q=>len-q).reverse()],mid=(Y0+Y1)/2;
  const cols=[...qs.map(q=>{const h=bend(Math.min(q,len-q),CR);return[ang(q),Y0+h,Y1-h]}),...Array.from({length:201},(_,i)=>[Math.PI-t0+(Math.PI+2*t0)*i/200,mid,mid])];
  const lo=[[.12,.005],...round(.005,.0335,.0278,.0001,14).slice(0,15),[.0013,Y0-.0006],[.0013,Y0-.0001]],hi=[...round(.2,H,.0001,.0024,8).slice(9),[.12,H]],P=[],I=[],n=lo.length+1+hi.length+1;
  for(const[t,a,b]of cols)for(const[d,y]of[...lo,[0,a],[0,b],...hi]){const[x,z]=ov(t,d===.0013?d*Math.min(1,(a-Y0)/CR):d);P.push(x,y,z)}      // 開口那段不挖溝，底線直接接到前蓋的縫
  for(let i=0;i<cols.length;i++){const j=(i+1)%cols.length;for(let k=0;k<n-1;k++){if(k===lo.length)continue;const a=i*n+k,c=j*n+k;I.push(a,a+1,c+1,a,c+1,c)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);add(smooth(g),white);
  const E=cols.slice(0,qs.length),loop=[...E.map(c=>[c[0],c[1]]),...E.map(c=>[c[0],c[2]]).reverse()],Q=[],J=[];loop.forEach(([t,y])=>{const u=ov(t-1e-4,0),v=ov(t+1e-4,0),c=ov(t,0),l=Math.hypot(v[0]-u[0],v[1]-u[1]);for(const d of[0,.0085])Q.push(c[0]-(v[1]-u[1])/l*d,y,c[1]+(v[0]-u[0])/l*d)});
  for(let i=0;i<loop.length;i++){const j=(i+1)%loop.length;J.push(i*2,j*2,j*2+1,i*2,j*2+1,i*2+1)}
  const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(Q,3));f.setIndex(J);const wm=white.clone();wm.side=T.DoubleSide;add(smooth(f),wm).castShadow=false}
 add(up(part(.002,.004,([,z])=>z<CUT-.002),Y0+.002,Y1-.002),white).castShadow=false;       // 襯裡
 add(up(part(.0076,.009,([,z])=>z<CUT-.002),Y0+.0004,Y1-.0004),cave);
 for(const y of[Y0-.0011,Y1+.0001])add(up(oval(.0074),y,y+.001),cave);
 // ── 正面：電源符號、旋鈕（中間是圓螢幕）──
 const cv=document.createElement('canvas');cv.width=cv.height=512;const g2=cv.getContext('2d'),tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
 let shown=null;const screen=open=>{if(shown===open)return;shown=open;g2.fillStyle='#000';g2.fillRect(0,0,512,512);g2.textAlign='center';g2.textBaseline='middle';g2.fillStyle=g2.strokeStyle='#fff';
   if(open){g2.fillRect(206,196,34,120);g2.fillRect(272,196,34,120)}else{g2.font='600 116px "DIN Alternate","Roboto Condensed",system-ui,sans-serif';g2.fillText('00:15',256,248);g2.font='500 58px system-ui,sans-serif';g2.fillText('180°C',256,352);
    g2.lineWidth=7;g2.lineCap='round';for(const q of[14,28,42]){g2.beginPath();g2.arc(256,164,q,-2.3,-.84);g2.stroke()}g2.beginPath();g2.arc(256,164,5,0,7);g2.fill()}tx.needsUpdate=true};
 const DY=.2165,knob=new T.Group();knob.position.set(0,DY,B);root.add(knob);
 const turn=(p,m,deg)=>{const g=new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),96);g.rotateX(Math.PI/2);return add(smooth(g,deg),m,knob)};
 turn([[.0268,-.001],[.0268,.0015],[.0275,.002],[.0275,.0155],[.0271,.0166],[.0262,.0170],[.0252,.0168],[0,.0168]],pale,25);
 const glass=add(new T.CircleGeometry(.0253,72),new T.MeshPhysicalMaterial({color:'#08090a',roughness:.12,emissive:'#ffffff',emissiveMap:tx,emissiveIntensity:1.15}),knob,0,0,.01695);glass.castShadow=false;
 {const p=new T.Group();p.position.set(0,.2615,B+.0001);p.scale.setScalar(.66);root.add(p);for(const g of[new T.TorusGeometry(.0083,.00022,8,72),new T.TorusGeometry(.0043,.00028,8,48,Math.PI*1.68).rotateZ(Math.PI*.66),new T.CapsuleGeometry(.00028,.0040,4,8).translate(0,.0036,0)])add(g,line,p).castShadow=false}
 // ── 背面：散熱口和電線 ──
 {const rr=(w,h,q,x=0,y=0,P=T.Shape)=>{const s=new P();s.absarc(x+w-q,y+h-q,q,0,Math.PI/2);s.absarc(x-w+q,y+h-q,q,Math.PI/2,Math.PI);s.absarc(x-w+q,y-h+q,q,Math.PI,Math.PI*1.5);s.absarc(x+w-q,y-h+q,q,Math.PI*1.5,TP);s.closePath();return s};
  const b=new T.Group();b.rotation.y=Math.PI;b.position.set(0,.215,-B);root.add(b);const f=rr(.033,.0255,.004);for(let i=0;i<9;i++)f.holes.push(rr(.0014,.0165,.0014,(i-4)*.0066,-.004,T.Path));
  add(smooth(new T.ExtrudeGeometry(f,{depth:.0014,bevelEnabled:true,bevelSize:.0005,bevelThickness:.0005,bevelOffset:-.0005,bevelSegments:2,curveSegments:10})),mat('#a9aaa8',.5),b,0,0,-.0002);
  add(new T.ShapeGeometry(rr(.031,.0235,.003)),cave,b,0,0,.0004).castShadow=false;
  add(new T.CapsuleGeometry(.0014,.055,6,16).rotateZ(Math.PI/2),mat('#a9aaa8',.5),b,0,.0185,.0016)}
 const zb=-B,cord=mat('#efefec',.5);add(up(square(.0095,.0038).map(([x,z])=>[x+Math.sign(x)*.0095,z]),-.003,.0085,.0018).rotateX(-Math.PI/2),cord,root,0,.047,zb);       // 電線出口：寬的圓角長方形
 add(new T.TubeGeometry(new T.CatmullRomCurve3([V(0,.047,zb-.004),V(0,.045,zb-.022),V(-.003,.018,zb-.037),V(-.016,.0045,zb-.046),V(-.036,.006,zb-.050),V(-.058,.0135,zb-.050),V(-.066,.0135,zb-.050)]),110,.0036,14),cord);
 // 有接地的三插頭：兩片扁的，加一根圓的
 {const p=new T.Group();p.position.set(-.064,.0135,zb-.050);root.add(p);const h=add(up(square(.0128,.006),0,.024,.0025),cord,p);h.rotation.z=Math.PI/2;
  add(new T.CylinderGeometry(.0078,.0052,.013,28).rotateZ(Math.PI/2),cord,p,.004,0,0);
  for(const z of[-.00635,.00635])add(new T.BoxGeometry(.017,.0064,.0015),steel,p,-.032,-.004,z);
  add(new T.CapsuleGeometry(.0024,.016,8,20).rotateZ(Math.PI/2),steel,p,-.0325,.0065,0)}
 // ── 抽屜：前蓋、把手、炸籃 ──
 for(const[D0,TK,BV,G,ct,mt]of[[0,.009,.0032,.0011,.0013,white],[.0052,.003,.0004,.00015,.0002,line]]){add(sweep(CUT+ct,len=>{const e=Array.from({length:37},(_,i)=>CR*(1-Math.cos(i/36*Math.PI/2)));return[...e,...Array.from({length:110},(_,i)=>CR+(len-2*CR)*(i+1)/111),...e.map(q=>len-q).reverse()]},q=>{
   const o=bend(q,CR),k=bend(q,BV)*.98,b=BV-k,y0=Y0+(D0?G:.0006)+o,y1=Y1-G-o,c=[];for(const[d,y,a]of[[k+b,y0+b,3],[k+b,y1-b,2],[TK-k-b,y1-b,1],[TK-k-b,y0+b,0]])for(let i=0;i<=6;i++){const t=(a-i/6)*Math.PI/2;c.push([D0+d+b*Math.cos(t),y+b*Math.sin(t)])}return c}),mt,drawer)}
 // 把手：一條圓角截面從前蓋長出來，彎下去，越往下越往外斜，中間沒有接點
 {const HB=.037,HT=Y1-.0013,HI=.1262,HL=Y0+.0011,HR=.0185,TT=.0098,TR=.013,IR=.019,X1=HB,X0=HB-TT,mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],bow=(c,y,r,t)=>[c+r*Math.sin(t*Math.PI/2),y+r*Math.cos(t*Math.PI/2)],pr=[];
  for(let i=0;i<8;i++)pr.push([mix([-.004,HT],[X1-TR,HT],i/8),mix([-.004,HI],[X0-IR,HI],i/8)]);
  for(let i=0;i<28;i++)pr.push([bow(X1-TR,HT-TR,TR,i/28),bow(X0-IR,HI-IR,IR,i/28)]);
  for(let i=0;i<20;i++)pr.push([mix([X1,HT-TR],[X1,HL+HR],i/20),mix([X0,HI-IR],[X0,HL+HR],i/20)]);
  for(let i=0;i<=24;i++){const y=HL+HR*(1-Math.sin(i/24*Math.PI/2));pr.push([[X1,y],[X0,y],i/24*Math.PI/2])}
  const lean=([z,y])=>[z+.17*Math.max(0,HT-y)*ease(clamp(z/.026)),y],P=[],I=[],bv=.0034;let n=0;
  for(const[o0,i0,f=0]of pr){const o=lean(o0),q=lean(i0),th=Math.hypot(o[0]-q[0],o[1]-q[1]);n=0;
   for(const[sx,sv,a]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let k=0;k<=7;k++,n++){const t=(a+k/7)*Math.PI/2,m=bv*(1-Math.abs(Math.cos(t))),x=sx*(HR-m)*Math.cos(f),v=(sv*(th/2-bv)+bv*Math.sin(t))/th+.5;P.push(x,q[1]+(o[1]-q[1])*v+m*Math.sin(f),q[0]+(o[0]-q[0])*v)}}
  for(let c=0;c<pr.length-1;c++)for(let k=0;k<n;k++){const m=(k+1)%n,a=c*n,b=a+n;I.push(a+k,b+m,b+k,a+k,a+m,b+m)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);add(smooth(g,50),white,drawer,0,0,B)}
 // 炸籃：一整個殼。下半截縮小一圈，中間的台階用來卡住烤盤
 const W=.098,RR=.035,TH=.0022,S1=.1375,IN=.012,SH=.069;
 {const sq=d=>square(W-d,Math.max(.002,RR-d)),arc=(d,y,r,a0,a1)=>Array.from({length:9},(_,i)=>{const a=(a0+(a1-a0)*i/8)*Math.PI/2;return[d-r*Math.cos(a),y+r*Math.sin(a)]}),lo=SH-TH;
  add(loft(sq,[...arc(IN+.009,.0405+.009,.009,-1,0),...arc(IN-.0025,lo-.0025,.0025,2,1),...arc(.0035,lo+.0035,.0035,-1,0),[0,S1],[TH,S1],...arc(TH+.0015,SH+.0015,.0015,0,-1),...arc(IN+TH-.0012,SH-.0012,.0012,1,2),...arc(IN+TH+.007,.0427+.007,.007,0,-1)]),coat,drawer)}
 // 側邊的透氣孔：斜斜的小凸片，一邊貼著籃壁，另一邊翹起來，開口朝後
 {const L=.0225,WD=.0088,HH=.0036,LP=.0007,NU=12,NV=36,surf=(f,nu)=>{const P=[],I=[];for(let a=0;a<=nu;a++)for(let b=0;b<=NV;b++)P.push(...f(a/nu,b/NV*2-1));for(let a=0;a<nu;a++)for(let b=0;b<NV;b++){const q=a*(NV+1)+b,r=q+NV+1;I.push(q,q+1,r+1,q,r+1,r)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);return smooth(g,50)};
  const top=v=>HH*Math.sqrt(Math.max(0,1-v**4)),hood=surf((u,v)=>[top(v)*Math.sin(u*Math.PI/2),v*L,-WD*Math.sqrt(Math.max(0,1-v*v))*(1-u)],NU),lip=surf((u,v)=>[Math.max(0,top(v)-LP*u),v*L,0],1),gap=surf((u,v)=>[Math.max(0,top(v)-LP)*(1-u),v*L,-.0003],1),slit=surf((u,v)=>[0,v*L*.93,-.0034*Math.sqrt(Math.max(0,1-v*v))*(1-u)],1);
  const skin=coat.clone(),hole=mat('#08090a',.95,{side:T.DoubleSide});skin.side=T.DoubleSide;
  for(const q of[-1,1])for(let i=0;i<6;i++)for(const[g,m,x]of[[hood,skin,0],[lip,skin,0],[gap,hole,0],[slit,hole,-TH-.0001]]){const o=add(g,m,drawer,q*(W+x),.1045,(i-2.5)*.0185-.004);o.rotation.x=.3;o.scale.set(q,1,-1)}}
 add(up(square(W+.0018,RR+.0018),S1-.001,S1+.0014,.0006,[square(W-TH,RR-TH)]),coat,drawer);
 add(up(square(W+.0004,RR+.0004),S1+.0010,S1+.0018,0,[square(W-TH+.0006,RR-TH+.0006)]),steel,drawer);
 // 前蓋和炸籃之間的蓋板
 {const zz=CUT+.006,o=oval(.0085,440).filter(([,z])=>z>zz),i=square(W+.001,RR+.001).filter(([,z])=>z>zz).sort((a,b)=>a[0]-b[0]);o.sort((a,b)=>b[0]-a[0]);const pill=(x,L,h)=>{const z=(front(x)+W-.0075)/2,t=Math.atan((front(x-.001)-front(x+.001))/.002)*.8,q=[];for(let k=0;k<24;k++){const a=k/24*TP,u=(Math.cos(a)>0?1:-1)*L+h*Math.cos(a),v=h*Math.sin(a);q.push([x+u*Math.cos(t)+v*Math.sin(t),z-u*Math.sin(t)+v*Math.cos(t)])}return q};
  add(up([...o,...i],S1-.003,S1+.0008,.0005,[-.078,-.052,-.030,.030,.052,.078].map(x=>pill(x,.0055,.0032))),gray,drawer);add(up([...o,...i],S1-.0075,S1-.0068),cave,drawer)}
 // 炸盤
 const holes=[];for(let k=0;k<6;k++){const r=.022+k*.0115,n=Math.round(r*620);for(let i=0;i<n;i++){const a=i/n*TP+k*.3,x=r*Math.cos(a),z=r*Math.sin(a);if(Math.max(Math.abs(x),Math.abs(z))<.081&&Math.hypot(x,z)<.1)holes.push(Array.from({length:14},(_,j)=>[x+.0025*Math.cos(j/14*TP),z+.0025*Math.sin(j/14*TP)]))}}
 add(up(square(.0948,.0318),SH,SH+.003,.0006,holes),coat,drawer);
 {const g=new T.LatheGeometry([[.0205,0],[.0200,.0016],[.0185,.0022],[.0168,.0016],[.0155,-.0012],[0,-.0012]].map(q=>new T.Vector2(...q)),56);add(smooth(g),coat,drawer,0,SH+.0032,0)}
 // 炸盤上的食物
 let sd=11;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
 for(const[x,z,r]of[[-.045,-.038,.021],[.006,-.05,.019],[.05,-.03,.022],[-.02,.002,.02],[.032,.018,.02],[-.056,.024,.02],[-.008,.05,.021],[.052,.056,.017]]){
  const g=new T.IcosahedronGeometry(1,14),p=g.attributes.position,v=V(),f=Array.from({length:9},(_,i)=>[V(rnd()-.5,rnd()-.5,rnd()-.5).normalize().multiplyScalar(i<3?2.2:i<6?7:16),rnd()*6,i<3?.09:i<6?.035:.014]),col=[],c0=new T.Color('#b8691f'),c1=new T.Color('#e6ab52'),c=new T.Color();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);let d=0;for(const[k,o,a]of f)d+=Math.sin(v.dot(k)+o)*a;v.multiplyScalar(1+d);p.setXYZ(i,v.x*r,v.y*r*.62,v.z*r*.8);c.copy(c0).lerp(c1,clamp(.55+d*3)).toArray(col,i*3)}
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));add(smooth(g,60),new T.MeshStandardMaterial({vertexColors:true,roughness:.85}),drawer,x,SH+.003+r*.55,z).rotation.y=rnd()*6}
 // ── 動畫：v=0 關著，v=1 拉出來 ──
 w.userData.peel=v=>{const s=ease(v);drawer.position.z=.158*s;root.position.z=-.06*s;screen(v>.03);C.zoom=1-.13*s;C.updateProjectionMatrix()};
 w.userData.peel(0);
}
export const glb="Z2xURgIAAADsAgAAKAIAAEpTT057ImFzc2V0Ijp7InZlcnNpb24iOiIyLjAifSwic2NlbmUiOjAsInNjZW5lcyI6W3sibm9kZXMiOlswXX1dLCJub2RlcyI6W3sibWVzaCI6MH1dLCJtZXNoZXMiOlt7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjB9LCJpbmRpY2VzIjoxLCJtYXRlcmlhbCI6MH1dfV0sIm1hdGVyaWFscyI6W3sibmFtZSI6InNpemUifV0sImFjY2Vzc29ycyI6W3siYnVmZmVyVmlldyI6MCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjgsInR5cGUiOiJWRUMzIiwibWluIjpbLTAuMTI1LDAsLTAuMTUwMDAwMDA1OTYwNDY0NDhdLCJtYXgiOlswLjEyNSwwLjMwNzUwMDAwNDc2ODM3MTYsMC4xNTAwMDAwMDU5NjA0NjQ0OF19LHsiYnVmZmVyVmlldyI6MSwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjM2LCJ0eXBlIjoiU0NBTEFSIn1dLCJidWZmZXJWaWV3cyI6W3siYnVmZmVyIjowLCJieXRlTGVuZ3RoIjo5Nn0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjk2LCJieXRlTGVuZ3RoIjo3Mn1dLCJidWZmZXJzIjpbeyJieXRlTGVuZ3RoIjoxNjh9XX0gICCoAAAAQklOAAAAAL4AAAAAmpkZvgAAAL4AAAAAmpkZPgAAAL6kcJ0+mpkZvgAAAL6kcJ0+mpkZPgAAAD4AAAAAmpkZvgAAAD4AAAAAmpkZPgAAAD6kcJ0+mpkZvgAAAD6kcJ0+mpkZPgAAAQADAAAAAwACAAQABgAHAAQABwAFAAAABAAFAAAABQABAAIAAwAHAAIABwAGAAAAAgAGAAAABgAEAAEABQAHAAEABwADAA==";
