// Gravação da cidade: IndexedDB, com localStorage como recurso e como origem das gravações antigas.
(function(root){
  const FORMATO="lisboa3d-cidade",VERSAO=2,MAX_TEXTO=20e6;

  function validar(s){
    const n=Number.isFinite,int=Number.isInteger;
    if(!s||typeof s!=="object"||!n(s.din)||!n(s.divida)||!n(s.taxa)||!int(s.mes)||s.mes<0||!Array.isArray(s.q))throw new Error("O ficheiro não é uma cidade do Lisboa 3D.");
    // Migração explícita dos saves antigos: algumas versões guardavam [índice,tipo]
    // e outras [índice,tipo,nível]. Um nível ausente/null equivale ao nível inicial.
    const q=s.q.map(e=>{
      if(!Array.isArray(e)||!int(e[0])||e[0]<0||!int(e[1])||e[1]<1||e[1]>17)throw new Error("A cidade gravada tem construções inválidas.");
      const nivel=e.length<3||e[2]===null?0:e[2];
      if(!int(nivel)||nivel<0||nivel>3)throw new Error("A cidade gravada tem níveis de construção inválidos.");
      return [e[0],e[1],nivel];
    });
    if(s.blocos!==undefined&&!(Array.isArray(s.blocos)&&s.blocos.every(b=>Array.isArray(b)&&int(b[0])&&int(b[1]))))throw new Error("A cidade gravada tem zonas inválidas.");
    return {...s,q,blocos:Array.isArray(s.blocos)?s.blocos:[]};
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
    const candidato=(valor)=>{
      if(!valor)return null;
      try{return validar(valor)}catch(e){console.warn("Gravação incompatível; a tentar outra cópia:",e?.message);return null}
    };
    return {
      // Lê e valida cada cópia separadamente: uma gravação antiga/corrompida
      // não pode esconder uma cópia válida que ainda exista no outro armazenamento.
      async ler(){
        let brutoIDB=null,brutoLocal=null,erroIDB=null,erroLocal=null;
        try{brutoIDB=base?await base.ler():null}catch(e){erroIDB=e}
        try{brutoLocal=lerLocal()}catch(e){erroLocal=e}
        const a=candidato(brutoIDB),b=candidato(brutoLocal);
        const s=a&&b?((b.gravadoEm||0)>(a.gravadoEm||0)?b:a):a||b||null;
        if(s)return s;
        if(erroIDB||erroLocal)throw new Error("Não foi possível ler uma cópia válida da cidade. "+(erroIDB?.message||erroLocal?.message||""));
        if(brutoIDB||brutoLocal)throw new Error("As cópias da cidade existem, mas não são compatíveis com esta versão. Não foram apagadas.");
        return null;
      },
      // Mantém IndexedDB e localStorage sincronizados. Antes, o retorno imediato
      // após escrever no IndexedDB deixava a cópia local antiga e podia provocar
      // divergência se a escrita principal falhasse/interrompesse.
      async escrever(estado){
        const v={...estado,gravadoEm:agora()};
        let sucesso=false,erro=null;
        if(base)try{await base.escrever(v);sucesso=true}catch(e){erro=e;console.warn("IndexedDB:",e?.message)}
        try{if(!local)throw new Error("localStorage indisponível");local.setItem(chave,JSON.stringify(v));sucesso=true}catch(e){erro=e;console.warn("localStorage:",e?.message)}
        if(!sucesso)throw erro||new Error("Não foi possível gravar a cidade.");
        return v;
      },
      async apagar(){local?.removeItem(chave);if(base)await base.apagar()}
    };
  }
  root.LisboaGravacao={FORMATO,VERSAO,validar,exportar,importar,baseIndexada,criarArmazem};
})(globalThis);
