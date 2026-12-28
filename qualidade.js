// Qualidade gráfica: Baixa, Média ou Alta, com deteção automática e escolha guardada neste browser.
const NIVEIS_QUALIDADE={
 baixa:{nome:"Baixa",pixel:1,sombras:false,terreno:64,raio:[1,2],detalhe:0,carros:2,peoes:0},
 media:{nome:"Média",pixel:1.25,sombras:false,terreno:128,raio:[2,2],detalhe:1,carros:3,peoes:3},
 alta:{nome:"Alta",pixel:1.75,sombras:true,terreno:256,raio:[2,3],detalhe:3,carros:4,peoes:6}
};
function detetarQualidade({nucleos=8,memoria=8,tatil=false,grafica=""}={}){
 if(/swiftshader|llvmpipe|software/i.test(grafica)||nucleos<=4||memoria<=4||tatil)return"baixa";
 return nucleos>=8&&memoria>=8?"alta":"media";
}
function lerQualidade(){
 let escolha="auto",grafica="";
 try{escolha=localStorage.getItem("lisboa3d-qualidade")||"auto"}catch{}
 try{const g=document.createElement("canvas").getContext("webgl"),i=g?.getExtension("WEBGL_debug_renderer_info");if(i)grafica=g.getParameter(i.UNMASKED_RENDERER_WEBGL)}catch{}
 const auto=detetarQualidade({nucleos:navigator.hardwareConcurrency||8,memoria:navigator.deviceMemory||8,tatil:matchMedia("(pointer:coarse)").matches,grafica});
 const id=NIVEIS_QUALIDADE[escolha]?escolha:auto;
 return{...NIVEIS_QUALIDADE[id],id,escolha:NIVEIS_QUALIDADE[escolha]?escolha:"auto",auto};
}
function seletorQualidade(atual,pai){
 const rotulo=document.createElement("label"),s=document.createElement("select");rotulo.textContent="Qualidade gráfica ";rotulo.style.cssText="font:600 13px system-ui;color:#fff";
 for(const[v,n]of[["auto","Automática ("+NIVEIS_QUALIDADE[atual.auto].nome+")"],["baixa","Baixa"],["media","Média"],["alta","Alta"]]){const o=document.createElement("option");o.value=v;o.textContent=n;s.appendChild(o)}
 s.value=atual.escolha;s.style.cssText="min-height:36px;border-radius:8px;padding:4px 8px";
 s.onchange=()=>{try{localStorage.setItem("lisboa3d-qualidade",s.value)}catch{}location.reload()};
 rotulo.appendChild(s);pai.appendChild(rotulo);
}
if(typeof module!=="undefined")module.exports={NIVEIS_QUALIDADE,detetarQualidade};
