// Onde os registros ficam guardados. Nuvem (Firebase) quando há configuração; memória do aparelho na demonstração.
const COLECOES=['marcas','avaliacoes','lendo','comentarios','indicacoes','paises','capas','sugestoes','progresso','perfis','mec','favoritos','desejos','listas','itens','postais','reacoes','sinopses','vida','trechos','correcoes','duplas','rotas','impressoes','suportes'];
const T={};for(const c of COLECOES)T[c]={};
const loja={
 chegou:new Set(),
 async iniciar(aoMudar){
  this.avisar=aoMudar;
  if(FIREBASE){for(const c of COLECOES)nuvem.ouvir(c,docs=>{T[c]=docs;this.chegou.add(c);aoMudar(c)},e=>aoMudar(c,e));return}
  let g=null;try{g=JSON.parse(localStorage.getItem('volta-demo'))}catch(e){}
  if(!g)try{const r=await fetch('exemplo.json');if(r.ok)g=await r.json()}catch(e){}
  if(g)for(const c of[...COLECOES,'fotos'])T[c]=g[c]||{};aoMudar('')},
 async gravar(c,id,v){
  if(FIREBASE)return nuvem.gravar(c,id,v);
  T[c]={...T[c],[id]:v};this.demo(c)},
 // Lê um registro só, para o que é pesado demais para acompanhar o tempo todo (fotos das páginas).
 async ler(c,id){return FIREBASE?nuvem.ler(c,id):T[c]?.[id]},
 async apagar(c,id){
  if(FIREBASE)return nuvem.apagar(c,id);
  const x={...T[c]};delete x[id];T[c]=x;this.demo(c)},
 demo(c){try{localStorage.setItem('volta-demo',JSON.stringify(T))}catch(e){}this.avisar(c)}
};
