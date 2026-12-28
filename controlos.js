// Controlos sempre visíveis da câmara, guia em 3 passos e beliscar para ampliar.
function iniciarControlos({zoom,repor,inicio,norte,angulo,ajuda}){
 const nav=document.createElement("nav");nav.id="controlos-vista";nav.setAttribute("aria-label","Controlos da vista");
 nav.style.cssText="position:fixed;left:8px;bottom:"+(location.search.includes("jogo")?136:86)+"px;z-index:13;display:grid;grid-template-columns:repeat(4,40px);gap:5px";
 const botao=(texto,nome,f)=>{const b=document.createElement("button");b.type="button";b.textContent=texto;b.title=nome;b.setAttribute("aria-label",nome);
  b.style.cssText="width:40px;height:40px;padding:0;border-radius:9px;border:1px solid #ffffff66;background:#102b42ee;color:#fff;font:700 18px system-ui;box-shadow:0 2px 8px #0005;cursor:pointer";
  b.onclick=()=>{f();b.blur()};nav.appendChild(b);return b};
 botao("+","Aproximar",()=>zoom(.75));botao("−","Afastar",()=>zoom(1/.75));
 const bussola=botao("","Virar a vista para norte",norte),agulha=document.createElement("span");
 agulha.innerHTML='<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M13 2 L18 13 L8 13 Z" fill="#ff5a4f"/><path d="M13 24 L18 13 L8 13 Z" fill="#e8eef4"/></svg>';
 agulha.style.cssText="display:block;line-height:0;margin:auto;width:26px";bussola.appendChild(agulha);
 botao("?","Ajuda",ajuda);
 botao("↺","Repor a inclinação e o zoom",repor);botao("⌂","Voltar ao início (Terreiro do Paço)",inicio);
 if(document.documentElement.requestFullscreen)botao("⛶","Ecrã inteiro",()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{}));
 document.body.appendChild(nav);
 return{atualizar(){agulha.style.transform=`rotate(${angulo()}rad)`}};
}
function beliscar(alvo,zoom){
 const dedos=new Map();let anterior=0;
 const distancia=()=>{const[a,b]=[...dedos.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
 alvo.style.touchAction="none";
 alvo.addEventListener("pointerdown",e=>{if(e.pointerType==="touch"){dedos.set(e.pointerId,[e.clientX,e.clientY]);if(dedos.size===2)anterior=distancia()}});
 alvo.addEventListener("pointermove",e=>{if(!dedos.has(e.pointerId))return;dedos.set(e.pointerId,[e.clientX,e.clientY]);if(dedos.size===2){const d=distancia();if(d>0&&anterior>0)zoom(anterior/d);anterior=d}});
 for(const t of["pointerup","pointercancel"])alvo.addEventListener(t,e=>dedos.delete(e.pointerId));
}
// Guia: cada passo avança quando o jogador o faz (ou em «Seguinte»).
function abrirGuia({canvas,final}={}){
 document.getElementById("guia")?.remove();
 const passos=[
  ["Olhar","Arrasta o mapa com o botão esquerdo (ou com um dedo) para olhar à volta."],
  ["Aproximar","Usa a roda do rato, o beliscar de dois dedos ou os botões + e −."],
  ["Andar","Usa W, A, S, D ou as setas para te deslocares."]];
 if(final)passos.push(["O teu objetivo",""]);
 const el=document.createElement("section");el.id="guia";el.setAttribute("role","dialog");el.setAttribute("aria-label","Guia rápido");
 el.style.cssText="position:fixed;left:50%;top:40%;transform:translateX(-50%);z-index:40;width:min(360px,calc(100vw - 24px));box-sizing:border-box;padding:16px;border-radius:14px;background:#102230f5;color:#fff;box-shadow:0 12px 40px #0008;font:14px/1.45 system-ui";
 const n=document.createElement("small"),t=document.createElement("h2"),p=document.createElement("p"),barra=document.createElement("div");
 t.style.cssText="margin:4px 0;font-size:18px";barra.style.cssText="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap";el.append(n,t,p,barra);document.body.appendChild(el);
 let i=0,arrasto=false,espera=0;
 const botao=(texto,principal,f)=>{const b=document.createElement("button");b.type="button";b.textContent=texto;b.style.cssText="padding:8px 14px;border-radius:8px;border:1px solid #ffffff55;font:600 13px system-ui;cursor:pointer;background:"+(principal?"#2b86d0":"transparent")+";color:#fff";b.onclick=()=>{b.blur();f()};barra.appendChild(b)};
 function fechar(){clearTimeout(espera);el.remove();removeEventListener("keydown",tecla);canvas?.removeEventListener("pointerdown",premir);canvas?.removeEventListener("pointermove",mover);removeEventListener("pointerup",largar);removeEventListener("wheel",roda);try{localStorage.setItem("lisboa3d-ajuda-v1","1")}catch{}}
 function mostrar(){
  barra.replaceChildren();n.textContent=`Passo ${i+1} de ${passos.length}`;t.textContent=passos[i][0];const ultimo=i===passos.length-1;
  p.textContent=final&&ultimo?final.objetivo():passos[i][1];
  if(final&&ultimo){botao("Fechar",false,fechar);botao("Ir para o primeiro destino sugerido",true,()=>{fechar();final.destino()})}
  else{botao("Saltar",false,fechar);botao(ultimo?"Concluir":"Seguinte",true,()=>ultimo?fechar():avancar())}
 }
 function avancar(){clearTimeout(espera);espera=0;if(i<passos.length-1){i++;mostrar()}else fechar()}
 const feito=passo=>{if(i===passo&&!espera)espera=setTimeout(avancar,700)};
 const tecla=e=>{if(/^(Key[WASD]|Arrow)/.test(e.code))feito(2)},premir=()=>arrasto=true,mover=()=>{if(arrasto)feito(0)},largar=()=>arrasto=false,roda=()=>feito(1);
 addEventListener("keydown",tecla);canvas?.addEventListener("pointerdown",premir);canvas?.addEventListener("pointermove",mover);addEventListener("pointerup",largar);addEventListener("wheel",roda);
 mostrar();
}
