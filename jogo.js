// Presidente da câmara: quadrados de 64 m sobre o mapa 3D. Grava no browser.
async function iniciarJogo({S,cam,c,alt,classes,alvo,perto}){
const L=256,Q=64,N=L*L,CHAVE="lisboa3d-cidade";
const nomes=["Olhar","Residencial","Comercial","Industrial","Estrada","Central elétrica","Bomba de água","Parque","Polícia","Bombeiros","Escola","Hospital","Lixo","Demolir"];
const preco=[0,100,100,100,200,8000,5000,1000,3000,3000,4000,8000,4000,0],manut=[0,0,0,0,10,800,500,50,500,500,600,1200,500];
const cores=[0,0x35c04a,0x2f74e8,0xf0c419,0x26262b,0xff8000,0x00cfe0,0x1d7a30,0x23238c,0xd0231c,0x9a4fc4,0xffffff,0x73502c];
const cap=[[20,60,200],[10,30,100],[15,40,90]];
const agua=new Uint8Array(N),verde=new Uint8Array(N),via=new Uint8Array(N),exist=new Uint8Array(N),T=new Uint8Array(N),nv=new Uint8Array(N),luz=new Uint8Array(N),cano=new Uint8Array(N);
// índice: coluna = oeste→este, linha = sul→norte
const idx=(x,y)=>{const a=Math.floor((x+8192)/Q),b=Math.floor((y+8192)/Q);return a<0||b<0||a>=L||b>=L?-1:b*L+a};
const cx=i=>(i%L+.5)*Q-8192,cy=i=>((i/L|0)+.5)*Q-8192;
for(let i=0;i<N;i++){let a=0,v=0;for(let r=0;r<8;r++)for(let k=0;k<8;k++){const q=(((L-1-(i/L|0))*8+r)*2048+(i%L)*8+k)*4;
 if(classes[q+2]>127)a++;else if(classes[q+1]>127)v++}agua[i]=a>16;verde[i]=v>32}
// cidade atual: plantas e ruas reais
const aviso=document.createElement("div");aviso.style.cssText="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;color:#123;padding:12px 18px;border-radius:10px;z-index:8";document.body.appendChild(aviso);
for(let a=0;a<16;a++){aviso.textContent=`A preparar o jogo… ${Math.round(a/16*100)}%`;
 await Promise.all([...Array(16).keys()].map(async b=>{const r=await fetch(`dados/m_${a}_${b}.json`);if(!r.ok)return;const t=await r.json();
  for(const e of t.b)for(let k=1;k<e.length;k+=2){const i=idx(e[k],e[k+1]);if(i>=0)exist[i]=1}
  for(const e of t.r)for(let k=1;k+3<e.length;k+=2){const n=Math.ceil(Math.hypot(e[k+2]-e[k],e[k+3]-e[k+1])/16)||1;
   for(let s=0;s<=n;s++){const i=idx(e[k]+(e[k+2]-e[k])*s/n,e[k+1]+(e[k+3]-e[k+1])*s/n);if(i>=0)via[i]=1}}}))}
aviso.remove();
let din=100000,divida=0,taxa=9,mes=0,saldo=0,pop=0,ec=0,ei=0,msg="Escolhe uma ferramenta e constrói em terreno livre.",ferr=0,pR=1,pC=1,pI=1;
const zona=t=>t>0&&t<4,livre=i=>!agua[i]&&!verde[i]&&!via[i]&&!exist[i]&&!T[i];
function viz(i,r,f){const x=i%L,y=i/L|0;let n=0;for(let b=Math.max(0,y-r);b<=Math.min(L-1,y+r);b++)for(let a=Math.max(0,x-r);a<=Math.min(L-1,x+r);a++)if(f(b*L+a))n++;return n}
// desenho
const caixa=new THREE.BoxGeometry(1,1,1),mats={},mat=k=>mats[k]||(mats[k]=new THREE.MeshLambertMaterial({color:k})),objs=new Map();
function desenhar(i){if(objs.has(i)){S.remove(objs.get(i));objs.delete(i)}const t=T[i];if(!t)return;
 const g=new THREE.Group(),x=cx(i),y=cy(i),z=alt(x,y);
 const bl=(dx,dz,l,h,f,k)=>{const m=new THREE.Mesh(caixa,mat(k));m.scale.set(l,h,f);m.position.set(x+dx,z+h/2,-y+dz);m.castShadow=m.receiveShadow=true;g.add(m)};
 bl(0,0,60,2,60,cores[t]);
 if(zona(t)&&nv[i]){const h=[9,22,55][nv[i]-1];for(const[a,b]of[[-15,-15],[15,-15],[-15,15],[15,15]]){bl(a,b,20,h,18,t==2?0x7fa6c4:t==3?0x9a9da0:0xf3e6cc);bl(a,b,22,3,20,0);g.children.at(-1).material=mat(t==1?0xb8502f:0x6b7178);g.children.at(-1).position.y=z+h+1.5}}
 if(t>4&&t!=7){bl(0,0,36,18,28,0xf0ece2);bl(18,18,8,45,8,cores[t])}
 if(t==7)for(const[a,b]of[[-16,-16],[14,-8],[-6,15],[18,18]])bl(a,b,12,14,12,0x2f6b2a);
 S.add(g);objs.set(i,g)}
function gravar(){const q=[];T.forEach((t,i)=>{if(t)q.push([i,t,nv[i]])});localStorage.setItem(CHAVE,JSON.stringify({din,divida,taxa,mes,q}))}
try{const s=JSON.parse(localStorage.getItem(CHAVE));if(s){({din,divida,taxa,mes}=s);for(const[i,t,n]of s.q){T[i]=t;nv[i]=n;desenhar(i)}}}catch(e){msg="Não consegui ler a cidade gravada."}
function construir(i){if(i<0)return;
 if(ferr==13){if(T[i]){T[i]=nv[i]=0;desenhar(i)}else return}
 else{const pode=ferr==4?!agua[i]&&!via[i]&&!T[i]:livre(i);if(!pode){msg=agua[i]?"Isso é água.":"Este quadrado já está ocupado.";return painel()}
  if(din<preco[ferr]){msg="Sem dinheiro.";return painel()}din-=preco[ferr];T[i]=ferr;nv[i]=0;desenhar(i)}
 gravar();painel()}
function propagar(fonte,tem){tem.fill(0);let c=2000;const f=[];for(let i=0;i<N;i++){if(T[i]==fonte)c+=3000;if(T[i]==fonte||exist[i]){tem[i]=1;f.push(i)}}
 for(let k=0;k<f.length;k++){const i=f[k];for(const j of[i%L?i-1:-1,i%L<L-1?i+1:-1,i-L,i+L]){if(j<0||j>=N||tem[j]||(!T[j]&&!via[j]))continue;
  if(zona(T[j])&&nv[j]){const g=cap[T[j]-1][nv[j]-1];if(g>c)continue;c-=g}tem[j]=1;f.push(j)}}}
const proc=(o,u)=>Math.max(-1,Math.min(1,(o-u)/Math.max(1,o+u)-(taxa-9)*.05));
function contas(){pop=ec=ei=0;for(let i=0;i<N;i++)if(zona(T[i])&&nv[i]){const n=cap[T[i]-1][nv[i]-1];if(T[i]==1)pop+=n;else if(T[i]==2)ec+=n;else ei+=n}
 pR=proc(ec+ei+40,.5*pop);pC=proc(.2*pop+20,ec);pI=proc(.35*pop+30,ei)}
function valor(i){let v=40;if(viz(i,5,j=>verde[j]||T[j]==7))v+=10;if(viz(i,4,j=>agua[j]))v+=10;for(let s=8;s<=12;s++)if(viz(i,12,j=>T[j]==s))v+=7;
 if(T[i]!=3)v-=Math.min(30,15*viz(i,3,j=>T[j]==3&&nv[j]));return v}
function passarMes(){mes++;propagar(5,luz);propagar(6,cano);contas();let semE=0,semR=0,custo=divida*.01;
 for(let i=0;i<N;i++){const t=T[i];custo+=manut[t]||0;if(!zona(t))continue;const p=[pR,pC,pI][t-1],estrada=viz(i,2,j=>via[j]||T[j]==4)>0,rede=luz[i]&&cano[i];
  if(!estrada)semE++;if(!rede)semR++;const v=valor(i),max=v>=75?3:v>=55?2:1,antes=nv[i];
  if(estrada&&rede&&p>0&&nv[i]<max&&Math.random()<p*.3)nv[i]++;else if(nv[i]&&(!estrada||!rede||p<-.3)&&Math.random()<.2)nv[i]--;
  if(antes!=nv[i])desenhar(i)}
 contas();saldo=pop*taxa*.2+ec*taxa*.3+ei*taxa*.25-custo;din+=saldo;
 msg=semR?`${semR} zonas sem luz ou água: liga por estrada ou constrói centrais e bombas.`:semE?`${semE} zonas longe de estradas.`:din<0?"Cofres vazios: sobe os impostos ou pede um empréstimo.":"A cidade está estável.";
 if(Math.random()<Math.min(.3,pop/20000)){const a=[];for(let i=0;i<N;i++)if(zona(T[i])&&nv[i])a.push(i);if(a.length){const i=a[Math.random()*a.length|0];
  if(viz(i,12,j=>T[j]==9))msg="Os bombeiros apagaram um incêndio.";else{nv[i]=0;desenhar(i);msg="Incêndio! Perdeste um edifício. Faltam bombeiros."}}}
 gravar();painel()}
// interface
const css=document.createElement("style");css.textContent="#i{display:none}#hud,#fer{position:fixed;left:8px;right:8px;background:#fffe;color:#123;border-radius:10px;padding:8px}#hud{top:52px;right:auto;max-width:calc(100% - 32px)}#fer{bottom:8px;display:flex;flex-wrap:wrap;gap:4px}#fer button,#hud button{border:1px solid #9ab;padding:4px 8px;margin:2px}#fer button.on{background:#2f74e8;color:#fff}";document.head.appendChild(css);
const hud=document.createElement("div"),fer=document.createElement("div");hud.id="hud";fer.id="fer";document.body.append(hud,fer);
hud.innerHTML='<div id="e"></div><div id="av"></div>';
const bt=(pai,n,f)=>{const b=document.createElement("button");b.textContent=n;b.onclick=()=>{f(b);b.blur();painel()};pai.appendChild(b);return b};
nomes.forEach((n,k)=>bt(fer,preco[k]?`${n} ${preco[k]}€`:n,()=>{ferr=k;window.pintar=k>0;cursor.visible=false}));
bt(hud,"Imposto −",()=>taxa=Math.max(0,taxa-1));bt(hud,"Imposto +",()=>taxa=Math.min(20,taxa+1));
bt(hud,"Empréstimo 50k",()=>{din+=50000;divida+=50000});
bt(hud,"Terreno livre",()=>{let m=-1,d=1e18;for(let i=0;i<N;i++){const q=(cx(i)-alvo.x)**2+(cy(i)+alvo.z)**2;if(q<d&&q>300**2&&livre(i)&&viz(i,2,livre)>18){d=q;m=i}}if(m>=0){alvo.set(cx(m),0,-cy(m));perto(600)}});
bt(hud,"Nova cidade",()=>{if(confirm("Apagar a tua cidade e começar de novo?")){localStorage.removeItem(CHAVE);location.reload()}});
const barra=v=>v>0?"▲".repeat(Math.ceil(v*3)):v<0?"▼".repeat(Math.ceil(-v*3)):"–";
function painel(){e.textContent=`Mês ${mes} · ${Math.round(din).toLocaleString("pt-PT")} € (${saldo>=0?"+":""}${Math.round(saldo)}/mês) · Pop ${pop} · Empregos ${ec+ei} · Imposto ${taxa}% · Procura R ${barra(pR)} C ${barra(pC)} I ${barra(pI)}`;av.textContent=msg;
 [...fer.children].forEach((b,k)=>b.className=k==ferr?"on":"")}
// pintar no mapa: avança pelo raio até bater no relevo
const cursor=new THREE.Mesh(caixa,new THREE.MeshBasicMaterial({transparent:true,opacity:.45,depthWrite:false}));cursor.scale.set(Q,8,Q);cursor.visible=false;S.add(cursor);
const raio=new THREE.Raycaster();
function apontar(ev){raio.setFromCamera({x:ev.clientX/innerWidth*2-1,y:1-ev.clientY/innerHeight*2},cam);const p=raio.ray.origin.clone();
 for(let k=0;k<4000;k++){p.addScaledVector(raio.ray.direction,6);if(p.y<=Math.max(0,alt(p.x,-p.z)))return idx(p.x,-p.z)}return -1}
function sobre(ev){if(!ferr)return;const i=apontar(ev);cursor.visible=i>=0;if(i<0)return;cursor.position.set(cx(i),alt(cx(i),cy(i))+4,-cy(i));
 cursor.material.color.set((ferr==13?T[i]:ferr==4?!agua[i]&&!via[i]&&!T[i]:livre(i))?0x22ff55:0xff3322);if(ev.buttons&1)construir(i)}
c.addEventListener("pointermove",sobre);c.addEventListener("pointerdown",ev=>{if(ev.button==0)sobre(ev)});
painel();setInterval(passarMes,3000);
window.jogo={livres:()=>{let n=0;for(let i=0;i<N;i++)n+=livre(i);return n},ferramenta:k=>fer.children[k].click()};
}
