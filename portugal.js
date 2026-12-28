// Geografia de Portugal continental para os blocos fora de Lisboa (sem DOM nem rede).
(function(root){
  const C=64,Q=64,LADO=C*Q,MEIO=8192,LARGURA_RIO=90,MINIMO_TERRA=410,META_PREENCHIMENTO=.5;
  const TERRA=0,RIO=1,FORA=2;
  const canto=k=>k*LADO-MEIO; // coordenada de mundo do limite oeste/sul do bloco k
  const blocoDe=v=>Math.floor((v+MEIO)/LADO);

  function dentro(aneis,x,y){ // regra par-ímpar
    let d=false;
    for(const r of aneis)for(let i=0,j=r.length-1;i<r.length;j=i++){
      const[xi,yi]=r[i],[xj,yj]=r[j];
      if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)d=!d;
    }
    return d;
  }
  function distSegmento(px,py,[ax,ay],[bx,by]){
    const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1)));
    return Math.hypot(px-ax-t*dx,py-ay-t*dy);
  }
  // Uma classe por quadrícula do bloco (linha sul→norte, coluna oeste→este).
  function mascara(pais,kx,ky){
    const x0=canto(kx),y0=canto(ky),m=new Uint8Array(C*C).fill(FORA),arestas=[];
    for(const r of pais.aneis)for(let i=0,j=r.length-1;i<r.length;j=i++){
      const a=r[j],b=r[i];
      if(Math.max(a[1],b[1])>=y0&&Math.min(a[1],b[1])<=y0+LADO)arestas.push([a,b]);
    }
    for(let l=0;l<C;l++){
      const y=y0+(l+.5)*Q,cortes=[];
      for(const[[ax,ay],[bx,by]]of arestas)if((ay>y)!==(by>y))cortes.push(ax+(y-ay)*(bx-ax)/(by-ay));
      cortes.sort((a,b)=>a-b);
      for(let k=0,n=0;k<C;k++){
        const x=x0+(k+.5)*Q;while(n<cortes.length&&cortes[n]<x)n++;
        if(n%2)m[l*C+k]=TERRA;
      }
    }
    for(const rio of pais.rios)for(let s=1;s<rio.linha.length;s++){
      const a=rio.linha[s-1],b=rio.linha[s],w=LARGURA_RIO;
      const k0=Math.max(0,Math.floor((Math.min(a[0],b[0])-w-x0)/Q)),k1=Math.min(C-1,Math.floor((Math.max(a[0],b[0])+w-x0)/Q));
      const l0=Math.max(0,Math.floor((Math.min(a[1],b[1])-w-y0)/Q)),l1=Math.min(C-1,Math.floor((Math.max(a[1],b[1])+w-y0)/Q));
      for(let l=l0;l<=l1;l++)for(let k=k0;k<=k1;k++)
        if(m[l*C+k]===TERRA&&distSegmento(x0+(k+.5)*Q,y0+(l+.5)*Q,a,b)<=w)m[l*C+k]=RIO;
    }
    return m;
  }
  const temTerra=m=>{let n=0;for(const v of m)n+=v===TERRA;return n>=MINIMO_TERRA};
  // Parte das quadrículas construíveis do bloco que já têm construção do jogador.
  function preenchimento(indices,T,construivel){
    let possiveis=0,feitas=0;
    for(const i of indices)if(construivel(i)){possiveis++;if(T[i])feitas++}
    return possiveis?feitas/possiveis:1;
  }

  // Evita apresentar como 0% um progresso real inferior a 0,1%.
  function formatarPercentagem(proporcao){
    const valor=Math.max(0,proporcao*100),casas=valor>0&&valor<1?2:1;
    return valor.toLocaleString("pt-PT",{minimumFractionDigits:casas,maximumFractionDigits:casas});
  }

  // ---------- coordenadas (PT-TM06, a mesma conversão do transportes.py) ----------
  function mundo(lat,lon){
    const a=6378137,f=1/298.257222101,e2=f*(2-f),ep2=e2/(1-e2),R=Math.PI/180;
    const lat0=39.66825833333333*R,lon0=-8.133108333333334*R,p=lat*R;
    const s=Math.sin(p),c=Math.cos(p),t=Math.tan(p)**2,K=ep2*c*c,A=(lon*R-lon0)*c,nu=a/Math.sqrt(1-e2*s*s);
    const M=q=>a*((1-e2/4-3*e2**2/64-5*e2**3/256)*q-(3*e2/8+3*e2**2/32+45*e2**3/1024)*Math.sin(2*q)+(15*e2**2/256+45*e2**3/1024)*Math.sin(4*q)-(35*e2**3/3072)*Math.sin(6*q));
    const E=nu*(A+(1-t+K)*A**3/6+(5-18*t+t*t+72*K-58*ep2)*A**5/120);
    const N=M(p)-M(lat0)+nu*Math.tan(p)*(A*A/2+(5-t+9*K+4*K*K)*A**4/24+(61-58*t+t*t+600*K-330*ep2)*A**6/720);
    return[E+89408,N+103608];
  }
  function geografico(x,y){ // inversa por Newton
    let lat=39.67+(y-103608)/111000,lon=-8.13+(x-89408)/85800;
    for(let k=0;k<5;k++){
      const h=1e-5,[px,py]=mundo(lat,lon),[ax,ay]=mundo(lat+h,lon),[bx,by]=mundo(lat,lon+h);
      const a=(ax-px)/h,b=(bx-px)/h,c=(ay-py)/h,d=(by-py)/h,det=a*d-b*c,ex=x-px,ey=y-py;
      lat+=(d*ex-b*ey)/det;lon+=(a*ey-c*ex)/det;
    }
    return[lat,lon];
  }
  root.LisboaPortugal={C,Q,LADO,MEIO,TERRA,RIO,FORA,MINIMO_TERRA,META_PREENCHIMENTO,canto,blocoDe,dentro,mascara,temTerra,preenchimento,formatarPercentagem,mundo,geografico};
})(globalThis);
