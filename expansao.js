// Terreno fora de Lisboa: blocos de 4×4 km carregados à volta da vista.
// Costa, fronteira e rios vêm de dados/portugal.json; o relevo vem dos "Terrain Tiles" abertos da AWS,
// pedidos pelo browser. Se não responderem, o terreno fica plano e o jogo continua.
function iniciarExpansao({S,pais,altLisboa}){
 const PT=window.LisboaPortugal,GR=window.LisboaGrelha,C=PT.C,LADO=PT.LADO,MEIO=PT.MEIO,V=C+1,Z=11,PLANO=3,TRANSICAO=600;
 const URL_RELEVO="https://s3.amazonaws.com/elevation-tiles-prod/terrarium/";
 const alturas=new Map(),mascaras=new Map(),malhas=new Map(),mosaicosRelevo=new Map(),ouvintes=[];
 let abertos=new Set(),ocupado=false,avisado=false,versao=0;
 const mascara=(kx,ky)=>{const k=GR.chave(kx,ky);if(!mascaras.has(k))mascaras.set(k,PT.mascara(pais,kx,ky));return mascaras.get(k)};

 function mosaicoRelevo(tx,ty){
  const k=tx+"/"+ty;
  if(!mosaicosRelevo.has(k))mosaicosRelevo.set(k,new Promise((ok,erro)=>{
   const img=new Image(),limite=setTimeout(()=>erro(new Error("tempo esgotado")),10000);img.crossOrigin="anonymous";
   img.onload=()=>{clearTimeout(limite);try{const cv=document.createElement("canvas");cv.width=cv.height=256;const g=cv.getContext("2d",{willReadFrequently:true});g.drawImage(img,0,0);ok(g.getImageData(0,0,256,256).data)}catch(e){erro(e)}};
   img.onerror=()=>{clearTimeout(limite);erro(new Error("sem resposta"))};
   img.src=URL_RELEVO+Z+"/"+k+".png";
  }));
  return mosaicosRelevo.get(k);
 }
 // altitude em metros dos 65×65 vértices do bloco
 async function lerRelevo(kx,ky){
  const x0=PT.canto(kx),y0=PT.canto(ky),cantos=[[0,0],[1,0],[0,1],[1,1]].map(([a,b])=>PT.geografico(x0+a*LADO,y0+b*LADO));
  const n=256*2**Z,pixeis=new Float64Array(V*V*2),precisos=new Set();
  for(let l=0;l<V;l++)for(let k=0;k<V;k++){
   const u=k/C,v=l/C,m=c=>(cantos[0][c]*(1-u)+cantos[1][c]*u)*(1-v)+(cantos[2][c]*(1-u)+cantos[3][c]*u)*v;
   const lat=m(0)*Math.PI/180,px=(m(1)+180)/360*n,py=(1-Math.asinh(Math.tan(lat))/Math.PI)/2*n;
   pixeis[(l*V+k)*2]=px;pixeis[(l*V+k)*2+1]=py;precisos.add(Math.floor(px/256)+"/"+Math.floor(py/256));
  }
  const dados=new Map(await Promise.all([...precisos].map(async t=>[t,await mosaicoRelevo(...t.split("/").map(Number))])));
  const h=new Float32Array(V*V);
  for(let i=0;i<V*V;i++){
   const px=Math.floor(pixeis[i*2]),py=Math.floor(pixeis[i*2+1]),d=dados.get((px>>8)+"/"+(py>>8)),o=((py&255)*256+(px&255))*4;
   h[i]=d[o]*256+d[o+1]+d[o+2]/256-32768;
  }
  return h;
 }
 // junta o relevo à terra/mar e suaviza a passagem para o terreno de Lisboa
 function ajustar(kx,ky,bruto){
  const m=mascara(kx,ky),h=new Float32Array(V*V),x0=PT.canto(kx),y0=PT.canto(ky);
  for(let l=0;l<V;l++)for(let k=0;k<V;k++){
   const cel=m[Math.min(C-1,l)*C+Math.min(C-1,k)],x=x0+k*PT.Q,y=y0+l*PT.Q;
   let z=bruto?bruto[l*V+k]:PLANO;
   if(cel===PT.FORA)z=bruto&&z<=.5?-4:bruto?z:PLANO;else z=Math.max(z,.8);
   const d=Math.max(Math.abs(x),Math.abs(y))-MEIO;
   if(d<TRANSICAO){const w=Math.max(0,d/TRANSICAO),perto=altLisboa(Math.max(-MEIO,Math.min(MEIO,x)),Math.max(-MEIO,Math.min(MEIO,y)));z=perto*(1-w)+z*w}
   h[l*V+k]=z;
  }
  return h;
 }
 function alt(x,y){
  const kx=PT.blocoDe(x),ky=PT.blocoDe(y),h=alturas.get(GR.chave(kx,ky));
  if(!h){const d=Math.max(Math.abs(x),Math.abs(y))-MEIO;if(d>=TRANSICAO)return PLANO;
   const w=Math.max(0,d/TRANSICAO);return altLisboa(Math.max(-MEIO,Math.min(MEIO,x)),Math.max(-MEIO,Math.min(MEIO,y)))*(1-w)+PLANO*w}
  const fx=Math.max(0,Math.min(C-.001,(x-PT.canto(kx))/PT.Q)),fy=Math.max(0,Math.min(C-.001,(y-PT.canto(ky))/PT.Q)),i=fx|0,j=fy|0,a=fx-i,b=fy-j,v=(i,j)=>h[j*V+i];
  return(v(i,j)*(1-a)+v(i+1,j)*a)*(1-b)+(v(i,j+1)*(1-a)+v(i+1,j+1)*a)*b;
 }
 function textura(kx,ky){
  const m=mascara(kx,ky),h=alturas.get(GR.chave(kx,ky)),aberta=abertos.has(GR.chave(kx,ky));
  const cv=document.createElement("canvas");cv.width=cv.height=C;const g=cv.getContext("2d"),img=g.createImageData(C,C);
  for(let l=0;l<C;l++)for(let k=0;k<C;k++){
   const cel=m[l*C+k],o=((C-1-l)*C+k)*4,z=h[l*V+k];
   let cor=cel===PT.RIO?[70,105,130]:cel===PT.FORA?(z<0?[70,105,130]:[132,136,138]):z>900?[150,140,122]:z>400?[146,148,104]:[142,158,100];
   if(aberta&&cel===PT.TERRA)cor=[172,170,132];
   // ligeira variação por quadrícula, para se perceber o movimento em terreno vazio
   const v=cel===PT.RIO?0:((k*73+l*151+kx*31+ky*17)%11+11)%11-5;
   img.data.set([cor[0]+v,cor[1]+v,cor[2]+v,255],o);
  }
  g.putImageData(img,0,0);const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;return t;
 }
 function criarMalha(kx,ky){
  const h=alturas.get(GR.chave(kx,ky)),geo=new THREE.PlaneGeometry(LADO,LADO,C,C);geo.rotateX(-Math.PI/2);
  const p=geo.attributes.position;
  for(let k=0;k<p.count;k++){const i=Math.round((p.getX(k)+LADO/2)/PT.Q),j=Math.round((LADO/2-p.getZ(k))/PT.Q);p.setY(k,h[j*V+i])}
  geo.computeVertexNormals();
  const malha=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:textura(kx,ky)}));
  malha.position.set(PT.canto(kx)+LADO/2,0,-(PT.canto(ky)+LADO/2));malha.receiveShadow=true;
  if(abertos.has(GR.chave(kx,ky))){ // contorno da zona aberta
   const pontos=[],beira=(i,j)=>pontos.push(new THREE.Vector3(i*PT.Q-LADO/2,h[j*V+i]+3,LADO/2-j*PT.Q));
   for(let i=0;i<C;i++)beira(i,0);for(let j=0;j<C;j++)beira(C,j);for(let i=C;i>0;i--)beira(i,C);for(let j=C;j>=0;j--)beira(0,j);
   malha.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pontos),new THREE.LineBasicMaterial({color:0xffd166})));
  }
  return malha;
 }
 function retirar(k){const m=malhas.get(k);if(!m)return;S.remove(m);m.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});malhas.delete(k)}
 async function carregarAlturas(kx,ky){
  const k=GR.chave(kx,ky);if(alturas.has(k))return;
  let bruto=null;
  try{bruto=await lerRelevo(kx,ky)}catch(e){if(!avisado){avisado=true;console.warn("Relevo indisponível, terreno plano:",e.message)}}
  alturas.set(k,ajustar(kx,ky,bruto));for(const f of ouvintes)f(kx,ky);
 }
 // mar e terreno distante, por baixo de tudo
 const mar=new THREE.Mesh(new THREE.PlaneGeometry(80000,80000),new THREE.MeshLambertMaterial({color:0x3f7fa8}));mar.rotation.x=-Math.PI/2;mar.position.y=-6;S.add(mar);
 // carrega um bloco de cada vez, do mais próximo para o mais distante
 function atualizar(alvo,dist){
  mar.position.x=alvo.x;mar.position.z=alvo.z;
  const ci=PT.blocoDe(alvo.x),cj=PT.blocoDe(-alvo.z),r=dist<2500?2:3,quer=new Map();
  for(let i=ci-r;i<=ci+r;i++)for(let j=cj-r;j<=cj+r;j++)if(!GR.deLisboa(i,j))quer.set(GR.chave(i,j),[i,j,Math.hypot(i-ci,j-cj)]);
  for(const k of[...malhas.keys()])if(!quer.has(k))retirar(k);
  if(ocupado)return;
  const falta=[...quer].filter(([k])=>!malhas.has(k)).sort((a,b)=>a[1][2]-b[1][2])[0];if(!falta)return;
  const[k,[kx,ky]]=falta,pedida=versao;ocupado=true;
  carregarAlturas(kx,ky).then(()=>{if(pedida===versao&&!malhas.has(k)){const m=criarMalha(kx,ky);malhas.set(k,m);S.add(m)}}).catch(e=>console.error(e)).finally(()=>ocupado=false);
 }
 function definirAbertos(blocos){
  const novos=new Set(blocos.map(([a,b])=>GR.chave(a,b)));
  for(const k of new Set([...novos,...abertos]))if(novos.has(k)!==abertos.has(k))retirar(k);
  abertos=novos;versao++;
  for(const[a,b]of blocos)carregarAlturas(a,b);
 }
 return {alt,atualizar,definirAbertos,abertos:()=>abertos,aoCarregarAlturas:f=>ouvintes.push(f),blocosCarregados:()=>malhas.size};
}
