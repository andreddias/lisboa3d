// Minimapa circular de Portugal continental: ponto vermelho na posição da vista, clique para lá ir, roda para ampliar.
// Só com rato.
function iniciarMinimapa({pais,posicao,irPara,abertos}){
 if(!matchMedia("(pointer:fine)").matches)return null;
 const PT=window.LisboaPortugal,T=168,cv=document.createElement("canvas"),ppp=Math.min(2,devicePixelRatio||1);
 cv.id="minimapa";cv.width=cv.height=T*ppp;cv.title="Portugal: clica para ir · roda do rato para ampliar";
 cv.style.cssText="position:fixed;left:72px;top:19vh;right:auto;bottom:auto;width:208px;height:208px;border-radius:50%;border:2px solid #fff;box-shadow:0 5px 22px #0008;background:#3f7fa8;cursor:crosshair;z-index:23;transition:opacity .18s ease,filter .18s ease";
 document.body.appendChild(cv);
 const ajustarGlobo=()=>{const pequeno=innerWidth<700,tamanho=pequeno?Math.min(190,innerWidth*.42):Math.min(208,innerWidth*.18),topo=Math.max(145,Math.round(innerHeight*.19));cv.style.left=pequeno?"12px":"72px";cv.style.top=topo+"px";cv.style.width=cv.style.height=tamanho+"px";credito.style.left=pequeno?"12px":"76px";credito.style.top=(topo+tamanho+6)+"px"};
 window.addEventListener("resize",ajustarGlobo);
 const credito=document.createElement("small");credito.textContent="Relevo: Terrain Tiles (EU-DEM, SRTM) · CAOP · Natural Earth";
 credito.style.cssText="position:fixed;left:76px;top:calc(19vh + 214px);right:auto;bottom:auto;max-width:260px;font:9px system-ui;color:#fff;text-shadow:0 1px 3px #000;z-index:23;pointer-events:none;text-align:left";document.body.appendChild(credito);
 ajustarGlobo();
 const g=cv.getContext("2d");g.scale(ppp,ppp);
 const pontos=pais.aneis.flat(),xs=pontos.map(p=>p[0]),ys=pontos.map(p=>p[1]);
 const limites=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)];
 const centroPais=[(limites[0]+limites[1])/2,(limites[2]+limites[3])/2],base=(T-12)/(limites[3]-limites[2]);
 let zoom=1;
 const vista=()=>{const p=posicao();return{p,c:zoom===1?centroPais:[p.x,p.y],e:base*zoom}};
 function desenhar(){
  const{p,c,e}=vista(),X=x=>T/2+(x-c[0])*e,Y=y=>T/2-(y-c[1])*e;
  g.clearRect(0,0,T,T);
  g.fillStyle="#c9d7a8";g.strokeStyle="#4d5c3a";g.lineWidth=1;g.beginPath();
  for(const r of pais.aneis){r.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.closePath()}
  g.fill("evenodd");g.stroke();
  g.strokeStyle="#4b86b4";g.beginPath();
  for(const r of pais.rios)r.linha.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));
  g.stroke();
  const quadrado=(x,y,lado)=>g.fillRect(X(x),Y(y+lado),Math.max(2,lado*e),Math.max(2,lado*e));
  g.fillStyle="#e0a526";quadrado(-8192,-8192,16384);
  g.fillStyle="#f4d35e";for(const k of abertos()){const[a,b]=k.split(":").map(Number);quadrado(PT.canto(a),PT.canto(b),PT.LADO)}
  g.fillStyle="#e3211c";g.strokeStyle="#fff";g.lineWidth=1.5;g.beginPath();g.arc(X(p.x),Y(p.y),4,0,7);g.fill();g.stroke();
 }
 const emLisboa=(x,y)=>Math.abs(x)<=8192&&Math.abs(y)<=8192;
 cv.addEventListener("click",ev=>{
  const{c,e}=vista(),r=cv.getBoundingClientRect(),x=c[0]+((ev.clientX-r.left)*T/r.width-T/2)/e,y=c[1]-((ev.clientY-r.top)*T/r.height-T/2)/e;
  if(emLisboa(x,y)||PT.dentro(pais.aneis,x,y)){irPara(x,y);desenhar()}
 });
 cv.addEventListener("wheel",ev=>{ev.preventDefault();zoom=Math.max(1,Math.min(32,ev.deltaY<0?zoom*2:zoom/2));desenhar()},{passive:false});
 setInterval(()=>{if(!document.hidden)desenhar()},250);desenhar();
 return{desenhar,limites};
}
