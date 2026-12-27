// Posições em tempo real dos autocarros da Carris Metropolitana (só esta operadora).
function iniciarTempoReal({S,alt,converter,botao}){
 const URLS=["https://api.carrismetropolitana.pt/v2/vehicles","https://api.carrismetropolitana.pt/vehicles"];
 const grupo=new THREE.Group();S.add(grupo);
 const geo=new THREE.BoxGeometry(9,3.2,3),mat=new THREE.MeshBasicMaterial({color:0x00d26a});
 const meshes=new Map();let ligado=false,temporizador,pedido=0;
 async function pedir(){
  for(const url of URLS){
   try{const r=await fetch(url,{cache:"no-store"});if(!r.ok)continue;const d=await r.json();if(Array.isArray(d))return d}catch(e){}
  }
  throw new Error("indisponível");
 }
 async function atualizar(){
  const meu=++pedido;
  try{
   const dados=await pedir();if(!ligado||meu!==pedido)return;
   const vistos=new Set(),agora=Date.now();
   for(const v of dados){
    const lat=Number(v.lat),lon=Number(v.lon),t=Number(v.timestamp);
    if(!Number.isFinite(lat)||!Number.isFinite(lon))continue;
    if(t&&agora-(t<1e12?t*1000:t)>180000)continue; // posição com mais de 3 minutos
    const[x,y]=converter(lat,lon);if(Math.abs(x)>8100||Math.abs(y)>8100)continue;
    let m=meshes.get(v.id);if(!m){m=new THREE.Mesh(geo,mat);meshes.set(v.id,m);grupo.add(m)}
    m.position.set(x,alt(x,y)+3,-y);m.rotation.y=(90-(Number(v.bearing)||0))*Math.PI/180;vistos.add(v.id);
   }
   for(const[id,m]of meshes)if(!vistos.has(id)){grupo.remove(m);meshes.delete(id)}
   b.textContent="Tempo real CM: "+vistos.size+" autocarros";
  }catch(e){if(ligado&&meu===pedido){grupo.clear();meshes.clear();b.textContent="Tempo real CM: indisponível"}}
  if(ligado&&meu===pedido)temporizador=setTimeout(atualizar,20000);
 }
 const b=botao("Tempo real CM: desligado",()=>{
  ligado=!ligado;clearTimeout(temporizador);pedido++;
  if(ligado){b.textContent="Tempo real CM: a ligar…";atualizar()}
  else{grupo.clear();meshes.clear();b.textContent="Tempo real CM: desligado"}
 });
}
