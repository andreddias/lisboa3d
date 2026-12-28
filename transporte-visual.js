// Linhas de transporte com espessura visível (uma faixa por modo) e legenda de cores.
const CORES_MODO={bus:0xe6b422,tram:0xd94b35,metro:0xe34b9b,train:0x3c6f9e};
const NOMES_MODO={bus:"Autocarros",tram:"Elétricos",metro:"Metro",train:"Comboios"};
function criarFaixas(alt){
 const modos={},larguras={bus:.7,tram:.9,metro:1.3,train:1.4},alturas={bus:2,tram:2.3,metro:2.6,train:2.9};
 function juntar(modo,forma){
  const m=modos[modo]||(modos[modo]={p:[],l:[]}),pontos=[];
  for(let i=0;i<forma.length;i++){ // pontos a cada 40 m, no máximo, para a linha seguir o relevo
   const a=forma[i],b=forma[i+1];pontos.push(a);if(!b)break;
   const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/40);for(let k=1;k<n;k++)pontos.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);
  }
  for(let i=0;i+1<pontos.length;i++){
   const a=pontos[i],b=pontos[i+1],dx=b[0]-a[0],dy=b[1]-a[1],c=Math.hypot(dx,dy);if(c<.1)continue;
   const nx=dy/c,nz=dx/c,h=alturas[modo]||2,A=[a[0],alt(a[0],a[1])+h,-a[1]],B=[b[0],alt(b[0],b[1])+h,-b[1]];
   for(const[q,s]of[[A,1],[A,-1],[B,1],[A,-1],[B,-1],[B,1]]){m.p.push(...q);m.l.push(nx*s,nz*s)}
  }
 }
 const materiais={};
 function malha(modo){
  const m=modos[modo],g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(m.p,3));g.setAttribute("lado",new THREE.Float32BufferAttribute(m.l,2));
  const mat=materiais[modo]=new THREE.ShaderMaterial({uniforms:{largura:{value:4},cor:{value:new THREE.Color(CORES_MODO[modo]||0x777777)}},side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
   vertexShader:"attribute vec2 lado;uniform float largura;void main(){vec3 p=position;p.xz+=lado*largura;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}",
   fragmentShader:"uniform vec3 cor;void main(){gl_FragColor=vec4(cor,1.0);}"});
  const o=new THREE.Mesh(g,mat);o.frustumCulled=false;return o;
 }
 const ajustar=dist=>{const base=Math.max(2.8,Math.min(45,dist*.0048));for(const k in materiais)materiais[k].uniforms.largura.value=base*(larguras[k]||1)};
 return{juntar,malha,ajustar,modos:()=>Object.keys(modos)};
}
function legendaTransportes(modos,emJogo){
 const el=document.createElement("div");el.id="legenda-transportes";el.setAttribute("aria-label","Legenda dos transportes");
 el.style.cssText="position:fixed;left:8px;bottom:"+(emJogo?96:46)+"px;z-index:11;display:flex;flex-wrap:wrap;gap:10px;padding:6px 10px;border-radius:9px;background:#fffffff0;color:#142536;font:600 12px system-ui;box-shadow:0 2px 10px #0003";
 for(const m of modos){
  const item=document.createElement("span"),traco=document.createElement("i");
  traco.style.cssText="display:inline-block;width:20px;height:6px;border-radius:3px;margin-right:5px;vertical-align:middle;background:#"+(CORES_MODO[m]||0x777777).toString(16).padStart(6,"0");
  item.append(traco,NOMES_MODO[m]||m);el.appendChild(item);
 }
 document.body.appendChild(el);return el;
}
