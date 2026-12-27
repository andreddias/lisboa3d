// Sistemas urbanos: trânsito, iluminação e indicadores de qualidade de vida.
function iniciarSistemasUrbanos({S,alt,cidade}){
 const dados=cidade.dados(),{T,nv,via,agua,exist,luz,cano,cx,cy,L,Q,N}=dados;
 const ui=document.createElement("section");ui.id="sistemas-urbanos";
 ui.innerHTML='<style>#sistemas-urbanos{position:fixed;right:8px;top:8px;z-index:12;width:min(310px,calc(100vw - 32px));max-height:42vh;overflow:auto;background:#fffd;color:#142536;border-radius:10px;padding:9px;font:12px system-ui;box-shadow:0 2px 12px #0003}#sistemas-urbanos summary{font-weight:700;cursor:pointer;font-size:13px}#sistemas-urbanos .linha{display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px solid #ccd4da}#sistemas-urbanos small{display:block;color:#465766;margin-top:5px}#sistemas-urbanos .bom{color:#176b37}#sistemas-urbanos .medio{color:#93620b}#sistemas-urbanos .mau{color:#a52c2c}@media(max-width:700px){#sistemas-urbanos{top:auto;bottom:82px;right:8px;width:min(245px,calc(100vw - 24px));max-height:34vh;padding:7px}}#sistemas-urbanos summary{padding:5px}</style><details><summary>Gestão urbana e mobilidade</summary><div id="su-metricas"></div><small id="su-nota"></small></details>';
 document.body.appendChild(ui);
 // no PC o painel fica por baixo dos botões do topo, para não os tapar
 const barraTopo=document.getElementById("m");
 const arrumar=()=>{if(innerWidth<=700){ui.style.top=ui.style.maxHeight="";return}
  const fundo=Math.max(0,...[...barraTopo.querySelectorAll(":scope>button")].map(b=>b.getBoundingClientRect().bottom));
  ui.style.top=Math.ceil(fundo+8)+"px";ui.style.maxHeight="calc(100vh - "+Math.ceil(fundo+140)+"px)"};
 new ResizeObserver(arrumar).observe(barraTopo);addEventListener("resize",arrumar);
 const metrics=ui.querySelector("#su-metricas"),nota=ui.querySelector("#su-nota");
 const controlos=document.createElement("div");controlos.style.cssText="display:flex;flex-wrap:wrap;gap:4px;margin-top:7px";ui.appendChild(controlos);
 const alternar=(nome,grupo)=>{const b=document.createElement("button");b.type="button";b.textContent=nome+" ✓";b.style.cssText="border:1px solid #9aabb7;border-radius:6px;padding:5px 7px;background:#fff;color:#142536;font:11px system-ui";b.onclick=()=>{grupo.visible=!grupo.visible;b.textContent=nome+(grupo.visible?" ✓":" ×")};controlos.appendChild(b)};
 const mat=(color)=>new THREE.MeshLambertMaterial({color});
 const posteGeo=new THREE.CylinderGeometry(.35,.5,8,6),bracoGeo=new THREE.BoxGeometry(3,.35,.35),lampGeo=new THREE.SphereGeometry(1.1,8,6);
 const postes=new THREE.Group(),semaforos=new THREE.Group();S.add(postes,semaforos);
 const verdeM=mat(0x24b45b),vermelhoM=mat(0xe33c32),posteM=mat(0x343b40),amareloM=mat(0xf1c94b);
 alternar("Semáforos",semaforos);alternar("Iluminação",postes);
 const luzes=[],sinais=[];
 const commuters=[],commutersGroup=new THREE.Group();S.add(commutersGroup);
 alternar("Agentes pendulares",commutersGroup);
 const commuterGeo=new THREE.BoxGeometry(5.2,1.8,2.5),commuterMaterial=mat(0xffd166);
 let ultimoMovimento=0;
 function eEstrada(i){return i>=0&&i<N&&(via[i]||T[i]===4||T[i]===14)}
 function estradaProxima(origem){
  const ox=origem%L,oy=origem/L|0;let melhor=-1,dist=1e9;
  for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
   const x=ox+dx,y=oy+dy;if(x<0||y<0||x>=L||y>=L)continue;
   const i=y*L+x;if(eEstrada(i)){const d=dx*dx+dy*dy;if(d<dist){dist=d;melhor=i}}
  }
  return melhor;
 }
 // carros que percorrem as rotas casa-trabalho calculadas pela simulação
 let rotasDesenhadas=null;
 function construirCommuters(t){
  commutersGroup.clear();commuters.length=0;rotasDesenhadas=t?.rotas||null;
  if(!t?.rotas?.length)return;
  const total=t.rotas.reduce((s,r)=>s+r.viagens,0),maximo=60;
  for(const r of t.rotas){
   const n=Math.max(1,Math.min(6,Math.round(r.viagens/total*maximo)));
   const ida=r.celulas.concat(r.celulas.slice(0,-1).reverse()),pontos=ida.map(i=>({x:cx(i),y:cy(i),i})),acumulado=[0];let comprimento=0;
   for(let k=1;k<pontos.length;k++){comprimento+=Math.hypot(pontos[k].x-pontos[k-1].x,pontos[k].y-pontos[k-1].y);acumulado.push(comprimento)}
   for(let k=0;k<n&&commuters.length<maximo&&comprimento>1;k++){
    const carro=new THREE.Mesh(commuterGeo,commuterMaterial);commutersGroup.add(carro);
    commuters.push({pessoa:carro,pontos,acumulado,comprimento,distancia:k*comprimento/n,velocidade:11,carga:t.carga,capacidade:t.capacidadeVia});
   }
  }
 }
 function atualizarCommuters(dt){
  for(const a of commuters){
   let k=0;while(k<a.acumulado.length-2&&a.acumulado[k+1]<a.distancia)k++;
   const lentidao=1+.15*Math.pow(a.carga[a.pontos[k].i]/a.capacidade,4);
   a.distancia=(a.distancia+dt*a.velocidade/Math.min(5,lentidao))%a.comprimento;
   const p=a.pontos[k],q=a.pontos[k+1],seg=Math.max(.001,a.acumulado[k+1]-a.acumulado[k]),t=Math.max(0,Math.min(1,(a.distancia-a.acumulado[k])/seg));
   const x=p.x+(q.x-p.x)*t,y=p.y+(q.y-p.y)*t;
   a.pessoa.position.set(x,alt(x,y)+2,-y);
   a.pessoa.rotation.y=Math.atan2(q.y-p.y,q.x-p.x);
  }
 }
 let fase=0,ultimo=0,ultimoCalculo=0,infraHash=-1,indice={satisfacao:62,poluicao:18,criminalidade:20,congestionamento:15,necessidades:50};
 const perto=(i,raio,fn)=>{const x=i%L,y=i/L|0;let n=0;for(let yy=Math.max(0,y-raio);yy<=Math.min(L-1,y+raio);yy++)for(let xx=Math.max(0,x-raio);xx<=Math.min(L-1,x+raio);xx++)if(fn(yy*L+xx))n++;return n};
 function construirInfraestrutura(){
  postes.clear();semaforos.clear();luzes.length=0;sinais.length=0;
  let nPostes=0,nSem=0;
  for(let i=0;i<N;i++){
   if(!(via[i]||T[i]===4))continue;
   const x=cx(i),y=cy(i),z=alt(x,y);
   if(nPostes<220&&i%7===0){
    const p=new THREE.Group(),base=new THREE.Mesh(posteGeo,posteM);base.position.y=4;p.add(base);
    const braco=new THREE.Mesh(bracoGeo,posteM);braco.position.set(1.1,7.3,0);p.add(braco);
    const lamp=new THREE.Mesh(lampGeo,amareloM);lamp.position.set(2.4,7.1,0);p.add(lamp);
    p.position.set(x,z,-y);postes.add(p);
    if(nPostes<45){const luz=new THREE.PointLight(0xffdca0,0,85,2);luz.position.set(x+2.4,z+7,-y);postes.add(luz);luzes.push(luz)}
    nPostes++;
   }
   const x0=i%L,y0=i/L|0;
   const e=(x0>0&&(via[i-1]||T[i-1]===4))+(x0<L-1&&(via[i+1]||T[i+1]===4))+(y0>0&&(via[i-L]||T[i-L]===4))+(y0<L-1&&(via[i+L]||T[i+L]===4));
   if(e>=3&&nSem<90){
    const g=new THREE.Group(),mastro=new THREE.Mesh(new THREE.CylinderGeometry(.35,.45,7,6),posteM);mastro.position.y=3.5;g.add(mastro);
    const caixa=new THREE.Mesh(new THREE.BoxGeometry(2.2,5,1.3),posteM);caixa.position.set(0,6.1,0);g.add(caixa);
    const a=new THREE.Mesh(new THREE.SphereGeometry(.55,8,6),vermelhoM),b=new THREE.Mesh(new THREE.SphereGeometry(.55,8,6),verdeM);
    a.position.set(0,7.4,.72);b.position.set(0,4.9,.72);g.add(a,b);g.position.set(x,z,-y);semaforos.add(g);
    g.userData={a,b};sinais.push({x,y});nSem++;
   }
  }
  nota.textContent=nSem+" semáforos em cruzamentos da rede viária; "+nPostes+" pontos de iluminação. Indicadores são estimativas da simulação."
 }
 function calcular(){
  let habitantes=0,edificios=0,industria=0,comercio=0,estradas=0,parques=0,policia=0,escolas=0,saude=0,zonasSemServico=0,semEnergia=0,semAgua=0,semSaude=0,semSeguranca=0,hash=0,empregos=0;
  for(let i=0;i<N;i++){
   if(T[i]===4||T[i]===14||via[i]){estradas++;hash=(hash+Math.imul(i+1,31))>>>0;}
   if(T[i]===7)parques++;
   if(T[i]===8)policia++;
   if(T[i]===10)escolas++;
   if(T[i]===11)saude++;
   if(T[i]===3){industria++;if(nv[i])empregos+=window.LisboaSimulacao.capacidade(3,nv[i])}
   if(T[i]===2||T[i]===15){comercio++;if(nv[i])empregos+=window.LisboaSimulacao.capacidade(2,nv[i])}
   if((T[i]===1||T[i]===2||T[i]===3||T[i]===15)&&nv[i]){edificios++;habitantes+=T[i]===1?[20,60,200][nv[i]-1]:0;
    if(!perto(i,2,j=>via[j]||T[j]===4||T[j]===14))zonasSemServico++;
    if(!luz[i])semEnergia++;
    if(!cano[i])semAgua++;
    if(!perto(i,cidade.raio("saude",6),j=>T[j]===11))semSaude++;
    if(!perto(i,cidade.raio("seguranca",6),j=>T[j]===8))semSeguranca++;
   }
  }
  const trafegoAtual=cidade.trafego();if((trafegoAtual?.rotas||null)!==rotasDesenhadas)construirCommuters(trafegoAtual);
  let verdeScore=Math.min(20,parques/Math.max(1,edificios)*180),servicos=Math.min(18,(policia+escolas+saude)*1.5);
  const densidadeIndustrial=Math.min(35,industria/Math.max(1,edificios)*120);
  const carga=cidade.trafego()?.congestionamento||0;
  const coberturaPolicia=100-semSeguranca/Math.max(1,edificios)*100;
  const criminalidade=Math.max(4,Math.min(95,58-coberturaPolicia*.42+habitantes/Math.max(1,policia+1)*.018));
  const poluicao=Math.max(3,Math.min(95,8+densidadeIndustrial+Math.max(0,industria-comercio)*.12));
  const acesso=100-zonasSemServico/Math.max(1,edificios)*100;
  const energia=100-semEnergia/Math.max(1,edificios)*100,aguaCoberta=100-semAgua/Math.max(1,edificios)*100,saudeCoberta=100-semSaude/Math.max(1,edificios)*100;
  const necessidades=Math.max(0,Math.min(100,(acesso+energia+aguaCoberta+saudeCoberta+coberturaPolicia)/5));
  const satisfacao=Math.round(Math.max(0,Math.min(100,58+verdeScore+servicos-(poluicao*.22)-(criminalidade*.18)-(carga*.2)-(100-necessidades)*.18)));
  const capacidade=window.LisboaUrbanismo?.calcularCapacidades?.({T,nv,via})||{};
  const procura={agua:habitantes,energia:habitantes*.8+empregos*.5,saude:habitantes*.025,educacao:habitantes*.12,seguranca:habitantes*.02,bombeiros:edificios*.15,residuos:habitantes*.8,transportes:Math.round(habitantes*.62+empregos*.48)};
  const capacidadeServico={};for(const k of Object.keys(procura)){const instalada=capacidade[k]||0,necessaria=procura[k];capacidadeServico[k]={instalada,procura:Math.round(necessaria),cobertura:necessaria>0?Math.round(Math.min(100,instalada/necessaria*100)):100,utilizacao:instalada>0?Math.round(Math.min(100,necessaria/instalada*100)):necessaria>0?100:0}}
  indice={satisfacao,capacidadeServico,qualidadeVida:Math.round((satisfacao+necessidades)/2),poluicao:Math.round(poluicao),criminalidade:Math.round(criminalidade),congestionamento:Math.round(carga),necessidades:Math.round(necessidades),acesso:Math.round(acesso),energia:Math.round(energia),agua:Math.round(aguaCoberta),saude:Math.round(saudeCoberta),seguranca:Math.round(coberturaPolicia),habitantes,empregos,deslocacoesDiarias:Math.round(habitantes*.62+empregos*.48),agentesPendulares:commuters.length,edificios,estradas,parques,policia,escolas,saudeUnidades:saude,industria,comercio};
  if(hash!==infraHash){infraHash=hash;construirInfraestrutura()}
  const linha=(nome,v,unidade="",classe)=>'<div class="linha"><span>'+nome+'</span><b class="'+(classe|| (v>=65?"bom":v>=35?"medio":"mau"))+'">'+v+unidade+'</b></div>';
  metrics.innerHTML=linha("Satisfação",satisfacao,"%")+linha("Qualidade de vida",indice.qualidadeVida,"%")+linha("Necessidades cobertas",Math.round(necessidades),"%")+linha("Acesso rodoviário",Math.round(acesso),"%")+linha("Eletricidade",Math.round(energia),"%")+linha("Água",Math.round(aguaCoberta),"%")+linha("Cobertura de saúde",Math.round(saudeCoberta),"%")+linha("Cobertura policial",Math.round(coberturaPolicia),"%")+linha("Congestionamento estimado",Math.round(carga),"%",carga>65?"mau":carga>35?"medio":"bom")+linha("Poluição estimada",Math.round(poluicao),"%",poluicao>60?"mau":poluicao>30?"medio":"bom")+linha("Criminalidade estimada",Math.round(criminalidade),"%",criminalidade>60?"mau":criminalidade>30?"medio":"bom")+linha("Habitantes",habitantes)+linha("Empregos estimados",empregos)+linha("Deslocações/dia estimadas",indice.deslocacoesDiarias)+linha("Agentes pendulares visíveis",commuters.length)+linha("Edifícios ativos",edificios)+linha("Parques",parques)+linha("Serviços de segurança",policia)+Object.entries(capacidadeServico).map(([k,v])=>linha("Capacidade "+({agua:"água",energia:"energia",saude:"saúde",educacao:"educação",seguranca:"polícia",bombeiros:"bombeiros",residuos:"resíduos",transportes:"transportes"}[k]||k),v.cobertura,"%")).join("");\n  const notaCapacidade=document.createElement("small");notaCapacidade.textContent="Capacidade instalada estimada a partir dos equipamentos construídos e da rede viária carregada; a procura é simulada. Equipamentos públicos reais ainda não inventariados podem não estar contabilizados.";metrics.appendChild(notaCapacidade);
  window.metricasUrbanas=indice;
  return indice;
 }
 function atualizar(tempo){
  const dt=ultimoMovimento?Math.min(.1,(tempo-ultimoMovimento)/1000):0;ultimoMovimento=tempo;if(dt>0)atualizarCommuters(dt);
  if(tempo-ultimo>700){fase=(fase+1)%24;ultimo=tempo;
   semaforos.children.forEach(g=>{g.userData.a.material=fase%8<4?vermelhoM:verdeM;g.userData.b.material=fase%8<4?verdeM:vermelhoM});
   const ciclo=(Math.sin(tempo/120000*Math.PI*2)+1)/2,noite=ciclo<.2;luzes.forEach(l=>l.intensity=noite?1.1:0);
  }
  if(tempo-ultimoCalculo>5000){calcular();ultimoCalculo=tempo}
 }
 calcular();
 function sinalAberto(x,y){
  let menor=45,proximo=null;
  for(const s of sinais){const d=Math.hypot(s.x-x,s.y-y);if(d<menor){menor=d;proximo=s}}
  return proximo?fase%8>=4:null;
 }
 window.sistemasUrbanos={atualizar,calcular,indicadores:()=>indice,sinalAberto};
}
