// Onde os registros ficam guardados. O resto do app só conhece "eu" e "prima": eu sou sempre a dona deste aparelho,
// e "prima" é a companheira escolhida agora. A tradução para as contas de verdade acontece toda aqui.
const COLECOES=['marcas','avaliacoes','lendo','comentarios','indicacoes','paises','capas','sugestoes','progresso','perfis','mec','favoritos','desejos','listas','itens','postais','reacoes','sinopses','vida','trechos','correcoes','duplas','rotas','impressoes','suportes'];
const T={};for(const c of COLECOES)T[c]={};
// O que cada pessoa pode mostrar ou esconder de cada companheira.
const PARTES=[['leituras','Livros lidos e andamento'],['notas','Notas e avaliações'],['diario','Diário de leitura'],['trechos','Trechos preferidos'],['listas','Favoritos e listas'],['perfil','Perfil e gostos'],['estante','Livros que incluí']];
const PARTEDE={marcas:'leituras',paises:'leituras',vida:'leituras',rotas:'leituras',progresso:'leituras',lendo:'leituras',suportes:'leituras',avaliacoes:'notas',impressoes:'diario',trechos:'trechos',fotos:'trechos',desejos:'listas',favoritos:'listas',listas:'listas',itens:'listas',perfis:'perfil',sugestoes:'estante',capas:'estante',sinopses:'estante',correcoes:'estante',mec:'estante',indicacoes:'estante'};
const COMDONA=new Set(['marcas','avaliacoes','paises','progresso','favoritos','desejos','rotas','suportes']),DODOIS=['duplas','comentarios','postais','reacoes','lendo','listas','itens'];
const loja={
 chegou:new Set(),v2:!!FIREBASE,uid:'',eu:null,pares:[],par:null,minha:{},dela:{},pedido:null,
 M:{},O:{},L:{},fios:{},fiosPar:[],
 async iniciar(aoMudar){
  this.avisar=aoMudar;if(this.v2)return;
  let g=null;try{g=JSON.parse(localStorage.getItem('volta-demo'))}catch(e){}
  if(!g)try{const r=await fetch('exemplo.json');if(r.ok)g=await r.json()}catch(e){}
  if(g)for(const c of[...COLECOES,'fotos'])T[c]=g[c]||{};aoMudar('')},
 /* ---------- contas ---------- */
 comeca(uid,pessoa){this.uid=uid;this.eu=pessoa;
  const falha=c=>e=>this.avisar(c,e);
  nuvem.ouvirUm('pessoas/'+uid,p=>{if(p){this.eu=p;this.monta('perfis')}},falha('perfis'));
  for(const c of Object.keys(PARTEDE))if(c!=='fotos')nuvem.ouvir('pessoas/'+uid+'/'+c,o=>{this.M[c]=o;this.chegou.add(c);if(this.chegou.size>=Object.keys(PARTEDE).length-1)for(const x of COLECOES)this.chegou.add(x);this.monta(c)},falha(c));
  nuvem.ouvir('pessoas/'+uid+'/libera',o=>{this.minha=o;this.chegouLibera=true;this.confereJunto();this.monta('lendo')},falha('libera'));
  nuvem.ouvir('lacos',o=>this.poePares(o),falha('lacos'),['pessoas','array-contains',uid])},
 async poePares(o){const antes=this.pares;this.pares=Object.entries(o).sort((a,b)=>a[1].em-b[1].em).map(([laco,x])=>{const uid=x.pessoas.find(p=>p!==this.uid);return antes.find(p=>p.uid===uid)||{uid,laco,nome:guarda.ler('volta-nome-'+uid)||'…',av:''}});
  const quero=guarda.ler('volta-par-'+this.uid),p=this.pares.find(p=>p.uid===this.par?.uid)||this.pares.find(p=>p.uid===quero)||this.pares[0]||null;if(p!==this.par)this.escolhe(p);else this.avisar('pares');
  // O nome de cada companheira é o que ela mesma escolheu.
  await Promise.all(this.pares.map(async p=>{try{const x=await nuvem.ler('pessoas/'+p.uid);if(x)this.batiza(p,x)}catch(e){}}));this.avisar('pares')},
 batiza(p,x){p.nome=x.nome;p.av=x.av||'';guarda.pôr('volta-nome-'+p.uid,x.nome)},
 escolhe(p){for(const f of[...Object.values(this.fios),...this.fiosPar])f();this.fios={};this.fiosPar=[];this.O={};this.L={};this.dela={};this.pedido=null;this.par=p;QUEM.splice(0,2,...p?['eu','prima']:['eu']);
  if(p){guarda.pôr('volta-par-'+this.uid,p.uid);const vale=f=>(...a)=>{if(this.par===p)f(...a)},nada=()=>{};
   this.fiosPar.push(nuvem.ouvirUm('pessoas/'+p.uid,vale(x=>{if(x){this.batiza(p,x);this.monta('perfis')}}),nada),nuvem.ouvirUm('pessoas/'+p.uid+'/libera/'+this.uid,vale(x=>{this.dela=x||{};this.confereFios();this.monta('lendo')}),nada));
   for(const c of DODOIS)this.fiosPar.push(nuvem.ouvir('lacos/'+p.laco+'/'+c,vale(o=>{this.L[c]=o;if(c==='lendo'){this.confereFios();this.confereJunto()}this.monta(c)}),nada))}
  for(const c of COLECOES)this.monta(c,true);this.avisar('')},
 /* ---------- o que ela me deixa ver ---------- */
 livroJunto(){return this.L.lendo?.juntas?.id||''},
 abertaTudo(l){return!!l?.junto&&l.junto===this.livroJunto()},
 vejo(parte){return!this.v2||!!this.par&&(this.dela[parte]===true||this.abertaTudo(this.dela))},
 confereFios(){const p=this.par;if(!p)return;for(const[c,parte]of Object.entries(PARTEDE)){if(c==='fotos')continue;const pode=this.vejo(parte);if(pode&&!this.fios[c])this.liga(c,p,0);else if(!pode&&this.fios[c]){this.fios[c]();delete this.fios[c];delete this.O[c];this.monta(c)}}},
 // A permissão pode levar um instante para valer no servidor: tenta de novo antes de desistir.
 liga(c,p,vez){let vivo=true,para=()=>{};this.fios[c]=()=>{vivo=false;para()};para=nuvem.ouvir('pessoas/'+p.uid+'/'+c,o=>{if(!vivo)return;this.O[c]=o;this.monta(c)},()=>{if(!vivo)return;vivo=false;delete this.fios[c];if(vez<4)setTimeout(()=>{if(this.par===p&&this.vejo(PARTEDE[c])&&!this.fios[c])this.liga(c,p,vez+1)},600*(vez+1))},c==='impressoes'?['so','==',false]:null)},
 // Terminou a leitura em conjunto: a abertura automática sai também do meu registro.
 confereJunto(){clearTimeout(this.tj);this.tj=setTimeout(()=>{const p=this.par,l=p&&this.minha[p.uid];if(l?.junto&&this.L.lendo&&l.junto!==this.livroJunto())this.libera(p.uid,{junto:''}).catch(()=>{})},4000)},
 libera(uid,v){const x={...this.minha[uid],...v};this.minha={...this.minha,[uid]:x};return nuvem.lote([['põe','pessoas/'+this.uid+'/libera/'+uid,x]])},
 leJunto(id){const p=this.par,x={...this.minha[p.uid],junto:id};return nuvem.lote([['põe','pessoas/'+this.uid+'/libera/'+p.uid,x],['põe','lacos/'+p.laco+'/lendo/juntas',{id,quem:this.uid,em:Date.now()}]])},
 aceitaJunto(){return this.libera(this.par.uid,{junto:this.pedido.id})},
 /* ---------- tradução ---------- */
 sai(k){return k.split('--').map(s=>s==='eu'?this.uid:s==='prima'?this.par.uid:s).join('--')},
 entra(k){return k.split('--').map(s=>s===this.uid?'eu':s===this.par?.uid?'prima':s).join('--')},
 troca(v,f){const x={...v};for(const k of['quem','de','por'])if(typeof x[k]==='string')x[k]=f(x[k]);if(x.r)x.r=Object.fromEntries(Object.entries(x.r).map(([k,e])=>[f(k),e]));return x},
 monta(c,calada){const r={},pessoal=(o,q)=>{for(const[id,v]of Object.entries(o||{})){if(v.fora){delete r[id];continue}const x={...v,quem:q,...v.de?{de:q}:{},...c==='sugestoes'?{por:q}:{}};if(COMDONA.has(c))r[id+'--'+q]=x;else if(c==='lendo')r[q]=x;else if(c!=='perfis')r[id]=x}};
  if(this.par)pessoal(this.O[c],'prima');for(const[id,v]of Object.entries(this.L[c]||{}))if(!(c==='lendo'&&id==='juntas'))r[this.entra(id)]=this.troca(v,k=>this.entra(k));pessoal(this.M[c],'eu');
  if(c==='perfis'){r.eu={...this.M.perfis?.meu,quem:'eu',ap:this.eu?.nome||'',av:this.eu?.av||''};if(this.par)r.prima={...this.O.perfis?.meu,quem:'prima',ap:this.par.nome,av:this.par.av}}
  // Um livro proposto por ela só vira leitura em conjunto quando eu aceito, porque aceitar abre meus registros.
  if(c==='lendo'){this.pedido=null;const j=this.L.lendo?.juntas;if(j?.id){if(this.minha[this.par.uid]?.junto===j.id)r.juntas=this.troca(j,k=>this.entra(k));else if(this.chegouLibera)this.pedido=j}}
  T[c]=r;if(!calada)this.avisar(c)},
 // Diz onde um registro mora: no que é meu, no que é nosso, ou null quando é dela.
 onde(c,id,v){const meu=x=>'pessoas/'+this.uid+'/'+c+'/'+x,nosso=()=>this.par?'lacos/'+this.par.laco+'/'+c+'/'+this.sai(id):null;
  if(c==='perfis')return id==='eu'?meu('meu'):null;if(c==='lendo')return id==='eu'?meu('solo'):id==='juntas'?nosso():null;
  if(COMDONA.has(c))return id.endsWith('--eu')?meu(id.slice(0,-4)):null;
  if(['duplas','comentarios','postais','reacoes'].includes(c))return nosso();
  if(c==='listas')return(v||T.listas[id])?.de==='juntas'?nosso():meu(id);
  if(c==='itens')return T.listas[id.split('--')[0]]?.de==='juntas'?nosso():meu(id);
  return meu(id)},
 limpo(c,v){const x={...v};if(c==='impressoes')x.so=x.so===true;return x},
 async gravar(c,id,v){
  if(!this.v2){T[c]={...T[c],[id]:v};this.demo(c);return}
  if(c==='lendo'&&id==='juntas'&&v.id)return this.leJunto(v.id);
  if(c==='perfis'&&id==='eu'){const{ap,av,...x}=v,l=[['põe',this.onde(c,id),x]],p={...this.eu,...ap?{nome:ap}:{},...av?{av}:{}};if(p.nome!==this.eu.nome||p.av!==this.eu.av)l.push(['põe','pessoas/'+this.uid,p]);return nuvem.lote(l)}
  const p=this.onde(c,id,v),comum=p?.startsWith('lacos/');if(!p)throw Error('registro da outra');
  const l=[['põe',p,comum?this.troca(this.limpo(c,v),k=>this.sai(k)):this.limpo(c,v)]];
  // Lista que muda de dona leva os livros junto.
  if(c==='listas'&&T.listas[id]){const velho=this.onde(c,id);if(velho!==p){l.push(['tira',velho]);for(const[k,x]of Object.entries(T.itens))if(x.lista===id){const de=this.onde('itens',k),y={...x,quem:'eu'};l.push(['tira',de],['põe',comum?'lacos/'+this.par.laco+'/itens/'+k:'pessoas/'+this.uid+'/itens/'+k,comum?this.troca(y,q=>this.sai(q)):y])}}}
  if(c==='listas')T.listas={...T.listas,[id]:v};
  return nuvem.lote(l)},
 // Lê um registro só, para o que é pesado demais para acompanhar o tempo todo (fotos das páginas).
 async ler(c,id){if(!this.v2)return T[c]?.[id];return await nuvem.ler('pessoas/'+this.uid+'/'+c+'/'+id)||(this.par&&this.vejo(PARTEDE[c])?await nuvem.ler('pessoas/'+this.par.uid+'/'+c+'/'+id):null)},
 async apagar(c,id){
  if(!this.v2){const x={...T[c]};delete x[id];T[c]=x;this.demo(c);return}
  const p=this.onde(c,id);if(!p)throw Error('registro da outra');
  // Capa, sinopse ou livro que ela incluiu: sai só da minha estante, continua na dela.
  if(p.startsWith('pessoas/')&&this.O[c]?.[id])return nuvem.lote([['põe',p,{fora:true,em:Date.now(),...c==='impressoes'?{so:true}:{}}]]);
  return nuvem.lote([['tira',p]])},
 // Só o que é meu volta numa cópia de segurança; o que é dela, ou de nós duas, fica de fora.
 cabeNaCopia(c,id,v){if(!this.v2)return true;if(['duplas','comentarios','postais','reacoes'].includes(c)||c==='lendo'&&id==='juntas'||c==='listas'&&v.de==='juntas')return false;return this.onde(c,id,v)!==null&&(v.quem||v.de||'eu')==='eu'},
 demo(c){try{localStorage.setItem('volta-demo',JSON.stringify(T))}catch(e){}this.avisar(c)},
 /* ---------- convites ---------- */
 async convites(){const o=await nuvem.lista('convites',['de','==',this.uid]);return['1','2','3'].map(n=>{const e=Object.entries(o).find(([,x])=>x.vaga===n);return e?{n,codigo:e[0],...e[1],ate:e[1].ate.toMillis()}:{n}})},
 async convida(n){const codigo=[...crypto.getRandomValues(new Uint8Array(20))].map(x=>'abcdefghijkmnpqrstuvwxyz23456789'[x%32]).join('');await nuvem.lote([['põe','convites/'+codigo,{de:this.uid,nome:this.eu.nome,vaga:n,ate:new Date(Date.now()+7*864e5),por:null,em:Date.now()}],['põe','vagas/'+this.uid+'_'+n,{codigo}]]);return codigo},
 cancela:function(x){return nuvem.lote([['tira','convites/'+x.codigo],['tira','vagas/'+this.uid+'_'+x.n]])},
 // Devolve o convite, ou o motivo de não servir.
 async veConvite(codigo,uid){const c=await nuvem.ler('convites/'+codigo);if(!c)return{ruim:'Este convite não existe mais.'};if(c.de===uid)return{ruim:'Este convite é seu. Mande para outra pessoa.'};if(c.por)return{ruim:c.por===uid?'Você já aceitou este convite.':'Este convite já foi usado.'};if(c.ate.toMillis()<Date.now())return{ruim:'Este convite venceu. Peça outro.'};return{codigo,...c}},
 async aceita(uid,x,nome){const pessoas=[uid,x.de].sort(),em=Date.now(),p=nome?{nome,av:umAvatar(),em,convite:x.codigo}:null;await nuvem.lote([['muda','convites/'+x.codigo,{por:uid}],['põe','lacos/'+pessoas.join('_'),{pessoas,convite:x.codigo,em}],...p?[['põe','pessoas/'+uid,p]]:[]]);guarda.pôr('volta-par-'+uid,x.de);return p},
 async separa(p){await nuvem.lote([['tira','lacos/'+p.laco],['tira','pessoas/'+this.uid+'/libera/'+p.uid]])}
};
