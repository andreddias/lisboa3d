// Grelha de jogo: os 256×256 quadrados de Lisboa (índices 0..65535, iguais às gravações antigas)
// mais os blocos de 64×64 que o jogador vai abrindo, acrescentados no fim pela ordem de abertura.
(function(root){
  const L=256,C=64,N0=L*L,B=C*C,MAX_BLOCOS=128,CAP=N0+MAX_BLOCOS*B,BL=L/C;
  const chave=(kx,ky)=>kx+":"+ky;
  const deLisboa=(kx,ky)=>kx>=0&&ky>=0&&kx<BL&&ky<BL;
  function criar(){
    const blocos=[],mapa=new Map();
    function em(x,y){
      if(x>=0&&y>=0&&x<L&&y<L)return y*L+x;
      const kx=Math.floor(x/C),ky=Math.floor(y/C),n=mapa.get(chave(kx,ky));
      return n===undefined?-1:N0+n*B+(y-ky*C)*C+(x-kx*C);
    }
    const bloco=i=>i<N0?-1:Math.floor((i-N0)/B);
    const coluna=i=>i<N0?i%L:blocos[bloco(i)][0]*C+(i-N0)%C;
    const linha=i=>i<N0?Math.floor(i/L):blocos[bloco(i)][1]*C+Math.floor(((i-N0)%B)/C);
    const aberto=(kx,ky)=>deLisboa(kx,ky)||mapa.has(chave(kx,ky));
    // um bloco só abre encostado (por um lado) a terreno já aberto
    const contiguo=(kx,ky)=>aberto(kx-1,ky)||aberto(kx+1,ky)||aberto(kx,ky-1)||aberto(kx,ky+1);
    function adicionar(kx,ky){
      if(!Number.isInteger(kx)||!Number.isInteger(ky)||aberto(kx,ky)||!contiguo(kx,ky)||blocos.length>=MAX_BLOCOS)return false;
      mapa.set(chave(kx,ky),blocos.length);blocos.push([kx,ky]);return true;
    }
    return {em,coluna,linha,bloco,aberto,contiguo,adicionar,blocos,get total(){return N0+blocos.length*B}};
  }
  // aceita uma grelha ou o lado de uma grelha quadrada simples
  const de=g=>typeof g!=="number"?g:{total:g*g,coluna:i=>i%g,linha:i=>Math.floor(i/g),em:(x,y)=>x<0||y<0||x>=g||y>=g?-1:y*g+x};
  root.LisboaGrelha={criar,de,L,C,N0,B,MAX_BLOCOS,CAP,BLOCOS_LISBOA:BL,chave,deLisboa};
})(globalThis);
