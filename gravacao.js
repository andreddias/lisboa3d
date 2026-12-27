// Gravação da cidade: IndexedDB, com localStorage como recurso e como origem das gravações antigas.
(function(root){
  const FORMATO="lisboa3d-cidade",VERSAO=2,MAX_TEXTO=20e6;

  function validar(s){
    const n=Number.isFinite,int=Number.isInteger;
    if(!s||typeof s!=="object"||!n(s.din)||!n(s.divida)||!n(s.taxa)||!int(s.mes)||s.mes<0||!Array.isArray(s.q))throw new Error("O ficheiro não é uma cidade do Lisboa 3D.");
    if(!s.q.every(e=>Array.isArray(e)&&int(e[0])&&e[0]>=0&&int(e[1])&&e[1]>=1&&e[1]<=17&&int(e[2])&&e[2]>=0&&e[2]<=3))throw new Error("A cidade gravada tem construções inválidas.");
    if(s.blocos!==undefined&&!(Array.isArray(s.blocos)&&s.blocos.every(b=>Array.isArray(b)&&int(b[0])&&int(b[1]))))throw new Error("A cidade gravada tem zonas inválidas.");
    return s;
  }
  const exportar=estado=>JSON.stringify({formato:FORMATO,versao:VERSAO,estado});
  function importar(texto){
    if(texto.length>MAX_TEXTO)throw new Error("Ficheiro demasiado grande.");
    let d;try{d=JSON.parse(texto)}catch{throw new Error("O ficheiro não é JSON válido.")}
    if(d?.formato===FORMATO){if(d.versao>VERSAO)throw new Error("A cidade foi gravada por uma versão mais recente do jogo.");return validar(d.estado)}
    return validar(d); // texto copiado diretamente do localStorage antigo
  }

  function baseIndexada(idb,nome="lisboa3d"){
    if(!idb)return null;
    let db=null;
    const abrir=()=>db||(db=new Promise((ok,erro)=>{
      const p=idb.open(nome,1);
      p.onupgradeneeded=()=>p.result.createObjectStore("cidade");
      p.onsuccess=()=>ok(p.result);p.onerror=()=>erro(p.error);
    }));
    const transacao=async(modo,acao)=>{
      const d=await abrir();
      return new Promise((ok,erro)=>{
        const t=d.transaction("cidade",modo),pedido=acao(t.objectStore("cidade"));
        t.oncomplete=()=>ok(pedido.result);t.onerror=t.onabort=()=>erro(t.error);
      });
    };
    return {ler:()=>transacao("readonly",o=>o.get("atual")),escrever:v=>transacao("readwrite",o=>o.put(v,"atual")),apagar:()=>transacao("readwrite",o=>o.delete("atual"))};
  }

  function criarArmazem({base,local,chave=FORMATO,agora=Date.now}){
    const lerLocal=()=>{const t=local?.getItem(chave);return t?JSON.parse(t):null};
    return {
      // devolve a gravação mais recente das duas origens (ou null)
      async ler(){
        let a=null,b=null,falha=null;
        try{a=base?await base.ler():null}catch(e){falha=e}
        try{b=lerLocal()}catch(e){falha=e}
        const s=a&&b?((b.gravadoEm||0)>(a.gravadoEm||0)?b:a):a||b||null;
        if(!s&&falha)throw falha;
        return s;
      },
      async escrever(estado){
        const v={...estado,gravadoEm:agora()};
        if(base)try{await base.escrever(v);return}catch(e){console.warn("IndexedDB:",e?.message)}
        local.setItem(chave,JSON.stringify(v));
      },
      async apagar(){local?.removeItem(chave);if(base)await base.apagar()}
    };
  }
  root.LisboaGravacao={FORMATO,VERSAO,validar,exportar,importar,baseIndexada,criarArmazem};
})(globalThis);
