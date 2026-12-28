// Rótulos em HTML por cima do mapa: tamanho mínimo legível, crescem ao aproximar e não se sobrepõem.
function criarRotulos(cam){
 const caixa=document.createElement("div");caixa.id="rotulos";caixa.style.cssText="position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:1";document.body.appendChild(caixa);
 const lista=[],v=new THREE.Vector3();
 function adicionar({texto,x,y,z,prioridade=1,alcance=3000,visivel}){
  const el=document.createElement("span");el.textContent=texto;
  el.style.cssText="position:absolute;left:0;top:0;display:none;white-space:nowrap;padding:3px 8px;border-radius:6px;background:#102230e6;color:#fff;border:1px solid #ffffff66;font:600 12px/1.3 system-ui;box-shadow:0 2px 6px #0006";
  caixa.appendChild(el);const rotulo={el,texto,pos:new THREE.Vector3(x,y,z),prioridade,alcance,visivel,aberto:false};lista.push(rotulo);return()=>{const i=lista.indexOf(rotulo);if(i>=0)lista.splice(i,1);el.remove()};
 }
 function atualizar(){
  const ativos=[];
  for(const r of lista){
   const d=cam.position.distanceTo(r.pos);let ok=d<r.alcance&&(!r.visivel||r.visivel());
   if(ok){v.copy(r.pos).project(cam);ok=v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1}
   if(ok){r.d=d;r.sx=(v.x+1)/2*innerWidth;r.sy=(1-v.y)/2*innerHeight;ativos.push(r)}
   else if(r.aberto){r.el.style.display="none";r.aberto=false}
  }
  ativos.sort((a,b)=>b.prioridade-a.prioridade||a.d-b.d);
  const ocupados=[];
  for(const r of ativos){
   const fonte=Math.round(Math.max(12,Math.min(17,12*Math.sqrt(900/Math.max(1,r.d))))),l=r.texto.length*fonte*.58+18,a=fonte*1.3+8;
   const x=r.sx-l/2,y=r.sy-a,livre=!ocupados.some(o=>x<o[0]+o[2]+4&&x+l+4>o[0]&&y<o[1]+o[3]+3&&y+a+3>o[1]);
   if(livre){ocupados.push([x,y,l,a]);r.el.style.display="block";r.el.style.fontSize=fonte+"px";r.el.style.transform=`translate(${Math.round(r.sx)}px,${Math.round(r.sy)}px) translate(-50%,-100%)`}
   else r.el.style.display="none";
   r.aberto=livre;
  }
 }
 return{adicionar,atualizar};
}
