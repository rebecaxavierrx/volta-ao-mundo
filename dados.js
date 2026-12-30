// Onde os registros ficam guardados. O resto do app só conhece "eu" e "prima": eu sou sempre a dona deste aparelho,
// e "prima" é a companheira escolhida agora. A tradução para as contas de verdade acontece toda aqui.
const COLECOES=['marcas','avaliacoes','lendo','comentarios','indicacoes','paises','capas','sugestoes','progresso','perfis','mec','favoritos','desejos','listas','itens','postais','reacoes','sinopses','vida','trechos','correcoes','duplas','rotas','impressoes','suportes'];
const T={};for(const c of COLECOES)T[c]={};
// O que cada pessoa pode mostrar ou esconder de cada companheira.
const PARTES=[['leituras','Livros lidos e andamento'],['notas','Notas e avaliações'],['diario','Diário de leitura'],['trechos','Trechos preferidos'],['listas','Favoritos e listas'],['perfil','Perfil e gostos'],['estante','Livros que incluí']];
const PARTEDE={marcas:'leituras',paises:'leituras',vida:'leituras',rotas:'leituras',progresso:'leituras',lendo:'leituras',suportes:'leituras',avaliacoes:'notas',impressoes:'diario',trechos:'trechos',fotos:'trechos',desejos:'listas',favoritos:'listas',listas:'listas',itens:'listas',perfis:'perfil',sugestoes:'estante',capas:'estante',sinopses:'estante',correcoes:'estante',mec:'estante',indicacoes:'estante'};
const COMDONA=new Set(['marcas','avaliacoes','paises','progresso','favoritos','desejos','rotas','suportes']),DODOIS=['duplas','comentarios','postais','reacoes','lendo','listas','itens'];
// Tipo do convite, pela vaga: a = só usar o app, j = para quem já usa, número = para ler junto.
const tipoConvite=v=>({a:'app',j:'ja'})[String(v)[0]]||'ler',VINTE=[...Array(20)].map((_,i)=>String(i+1)),VAGAS={ler:VINTE,app:VINTE.map(x=>'a'+x),ja:['j1','j2','j3','j4','j5']};
const loja={
 chegou:new Set(),v2:!!FIREBASE,uid:'',eu:null,pares:[],par:null,minha:{},dela:{},pedido:null,
 M:{},O:{},L:{},fios:{},fiosPar:[],gosto:null,gostoChegou:false,banco:{},mural:{livro:'',v:{}},respostas:{},propostas:{},revisa:false,outros:{},fiosOutros:{},aceitos:{},passosDe:{},fiosPassos:{},salas:{},chamados:{},sala:{id:'',passos:{},falas:{}},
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
  nuvem.ouvir('pessoas/'+uid+'/libera',o=>{this.minha=o;this.chegouLibera=true;this.confereJunto();this.confereSalas();this.monta('lendo')},falha('libera'));
  nuvem.ouvir('lacos',o=>this.poePares(o),falha('lacos'),['pessoas','array-contains',uid]);
  nuvem.ouvirUm('pessoas/'+uid+'/privado/gosto',(x,cache)=>{if(x||!cache){this.gosto=x;this.gostoChegou=true;this.avisar('gosto')}},falha('gosto'));
  nuvem.ouvir('convites',o=>{this.aceitos=o;sigoPares();this.avisar('sino')},()=>{},['de','==',uid]);
  nuvem.ouvir('banco',o=>{const e=Object.entries(o);this.banco=Object.fromEntries(e.filter(([,x])=>x.tipo!=='duvida'));this.respostas=Object.fromEntries(e.filter(([,x])=>x.tipo==='duvida'));this.avisar('banco')},()=>{});
  nuvem.ouvir('propostas',o=>{this.propostas=o;this.revisa=true;this.avisar('banco')},()=>{this.propostas={};this.revisa=false;this.avisar('banco')});
  nuvem.ouvir('salas',o=>this.poeSalas(o),()=>{},['pessoas','array-contains',uid]);
  nuvem.ouvir('salas',o=>{this.chamados=o;this.avisar('salas')},()=>{},['chamadas','array-contains',uid])},
 // Logo depois de aceitar um convite, o servidor pode ainda recusar a leitura: tenta mais algumas vezes.
 insiste(c,fn,vez=0){let vivo=true,para=()=>{};para=nuvem.ouvirUm(c,x=>{if(vivo)fn(x)},()=>{if(vivo&&vez<5)setTimeout(()=>{if(vivo)para=this.insiste(c,fn,vez+1)},500*(vez+1))});return()=>{vivo=false;para()}},
 async poePares(o){const antes=this.pares;this.pares=Object.entries(o).sort((a,b)=>a[1].em-b[1].em).map(([laco,x])=>{const uid=x.pessoas.find(p=>p!==this.uid);return antes.find(p=>p.uid===uid&&p.em===x.em)||{uid,laco,em:x.em,convite:x.convite,nome:guarda.ler('volta-nome-'+uid)||'…',av:''}});
  const quero=guarda.ler('volta-par-'+this.uid),p=this.pares.find(p=>p.uid===this.par?.uid)||this.pares.find(p=>p.uid===quero)||this.pares[0]||null;if(p!==this.par)this.escolhe(p);else this.avisar('pares');
  // Para o sino: o que cada companheira me mandou, mesmo que o app esteja mostrando outra.
  for(const u in this.fiosOutros)if(!this.pares.some(p=>p.uid===u)){this.fiosOutros[u].forEach(f=>f());delete this.fiosOutros[u];delete this.outros[u]}
  for(const p of this.pares)if(!this.fiosOutros[p.uid]){this.outros[p.uid]={};this.fiosOutros[p.uid]=['comentarios','postais','reacoes','lendo'].map(c=>nuvem.ouvir('lacos/'+p.laco+'/'+c,o=>{if(this.outros[p.uid])this.outros[p.uid][c]=o;this.avisar('sino')},()=>{}))}
  for(const p of this.pares)this.quemChamou(p);
  // O nome de cada companheira é o que ela mesma escolheu.
  await Promise.all(this.pares.map(async p=>{for(let n=0;n<4;n++)try{const x=await nuvem.ler('pessoas/'+p.uid);if(x)this.batiza(p,x);return}catch(e){await new Promise(r=>setTimeout(r,500*(n+1)))}}));this.avisar('pares')},
 // Foi ela que aceitou o meu convite, ou eu que aceitei o dela? Fica guardado, porque o convite usado some depois.
 async quemChamou(p){if(p.chamou||!p.convite)return;const k='volta-convite-'+p.convite,g=guarda.ler(k);if(g){p.chamou=g;return}if(this.eu?.convite===p.convite)p.chamou='ela';else try{const c=await nuvem.ler('convites/'+p.convite);if(!c)return;p.chamou=c.de===this.uid?'eu':'ela'}catch(e){return}guarda.pôr(k,p.chamou);this.avisar('sino')},
 batiza(p,x){p.nome=x.nome;p.av=x.av||'';guarda.pôr('volta-nome-'+p.uid,x.nome)},
 escolhe(p){for(const f of[...Object.values(this.fios),...this.fiosPar])f();this.fios={};this.fiosPar=[];this.O={};this.L={};this.dela={};this.pedido=null;this.par=p;QUEM.splice(0,2,...p?['eu','prima']:['eu']);
  if(p){guarda.pôr('volta-par-'+this.uid,p.uid);const vale=f=>(...a)=>{if(this.par===p)f(...a)},nada=()=>{};
   this.fiosPar.push(this.insiste('pessoas/'+p.uid,vale(x=>{if(x){this.batiza(p,x);this.monta('perfis')}})),this.insiste('pessoas/'+p.uid+'/libera/'+this.uid,vale(x=>{this.dela=x||{};this.confereFios();this.monta('lendo')})));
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
  if(c==='lendo'&&id==='juntas'&&v.id&&!v.livros)return this.leJunto(v.id);
  if(c==='perfis'&&id==='eu'){const{ap,av,...x}=v,l=[['põe',this.onde(c,id),x]],p={...this.eu,...ap?{nome:ap}:{},...av?{av}:{}};if(p.nome!==this.eu.nome||p.av!==this.eu.av)l.push(['põe','pessoas/'+this.uid,p]);return nuvem.lote(l)}
  const p=this.onde(c,id,v),comum=p?.startsWith('lacos/');if(!p)throw Error('registro da outra');
  const l=[['põe',p,comum?this.troca(this.limpo(c,v),k=>this.sai(k)):this.limpo(c,v)]];
  // Lista que muda de dona leva os livros junto.
  if(c==='listas'&&T.listas[id]){const velho=this.onde(c,id);if(velho!==p){l.push(['tira',velho]);for(const[k,x]of Object.entries(T.itens))if(x.lista===id){const de=this.onde('itens',k),y={...x,quem:'eu'};l.push(['tira',de],['põe',comum?'lacos/'+this.par.laco+'/itens/'+k:'pessoas/'+this.uid+'/itens/'+k,comum?this.troca(y,q=>this.sai(q)):y])}}}
  if(c==='listas')T.listas={...T.listas,[id]:v};
  if(c==='sugestoes'&&v.t&&v.a)l.push(['põe','propostas/'+this.uid+'_'+id,{de:this.uid,tipo:'livro',t:v.t,a:v.a,p:v.p||'',uf:v.uf||'',e:v.e||'',g:v.g||'',sin:v.sin||'',m:v.m||'',em:Date.now()}]);
  return nuvem.lote(l)},
 // Leituras de quem não está na tela agora, para o mapa com todo mundo. Só começa quando o mapa pede; se a pessoa não abriu, o servidor recusa.
 deOutros:{},leiturasDe(uid){const o=this.deOutros[uid];if(o&&!(o.fechado&&Date.now()-o.em>6e4))return o;const n=this.deOutros[uid]={fechado:o?.fechado||false,em:Date.now()},fios=[];
  if(!this.v2)return n;for(const c of['marcas','paises','vida'])fios.push(nuvem.ouvir('pessoas/'+uid+'/'+c,x=>{if(this.deOutros[uid]!==n)return;n[c]=x;n.fechado=false;this.avisar('mapa')},()=>{if(this.deOutros[uid]!==n)return;const era=n.fechado;n.fechado=true;n.em=Date.now();for(const k of['marcas','paises','vida'])delete n[k];if(!era)this.avisar('mapa')}));return n},
 // Recado ou postal para quem eu escolher, mesmo que o app esteja mostrando outra companhia.
 manda(c,id,v,uids){const em=Date.now();return nuvem.lote(this.pares.filter(p=>uids.includes(p.uid)).map(p=>['põe','lacos/'+p.laco+'/'+c+'/'+id,{...v,...v.de?{de:this.uid}:{},quem:this.uid,em}]))},
 // Lê um registro só, para o que é pesado demais para acompanhar o tempo todo (fotos das páginas).
 async ler(c,id){if(!this.v2)return T[c]?.[id];return await nuvem.ler('pessoas/'+this.uid+'/'+c+'/'+id)||(this.par&&this.vejo(PARTEDE[c])?await nuvem.ler('pessoas/'+this.par.uid+'/'+c+'/'+id):null)},
 async apagar(c,id){
  if(!this.v2){const x={...T[c]};delete x[id];T[c]=x;this.demo(c);return}
  const p=this.onde(c,id);if(!p)throw Error('registro da outra');
  // Capa, sinopse ou livro que ela incluiu: sai só da minha estante, continua na dela.
  if(p.startsWith('pessoas/')&&this.O[c]?.[id])return nuvem.lote([['põe',p,{fora:true,em:Date.now(),...c==='impressoes'?{so:true}:{}}]]);
  return nuvem.lote([['tira',p],...c==='sugestoes'?[['tira','propostas/'+this.uid+'_'+id]]:[]])},
 // Só o que é meu volta numa cópia de segurança; o que é dela, ou de nós duas, fica de fora.
 cabeNaCopia(c,id,v){if(!this.v2)return true;if(['duplas','comentarios','postais','reacoes'].includes(c)||c==='lendo'&&id==='juntas'||c==='listas'&&v.de==='juntas')return false;return this.onde(c,id,v)!==null&&(v.quem||v.de||'eu')==='eu'},
 demo(c){try{localStorage.setItem('volta-demo',JSON.stringify(T))}catch(e){}this.avisar(c)},
 /* ---------- gosto e banco comum ---------- */
 salvaGosto(x){const v={...x,em:Date.now()};this.gosto=v;return nuvem.lote([['põe','pessoas/'+this.uid+'/privado/gosto',v],v.txt?['põe','propostas/'+this.uid+'_gosto',{de:this.uid,tipo:'gosto',txt:v.txt,em:v.em}]:['tira','propostas/'+this.uid+'_gosto']])},
 anotaEstilos(n){const v={...this.gosto,ev:n};this.gosto=v;return nuvem.lote([['põe','pessoas/'+this.uid+'/privado/gosto',v]])},
 aprova(k,x){return nuvem.lote([['põe','banco/'+k.replace(/[^A-Za-z0-9]/g,'').slice(-24),x],['tira','propostas/'+k]])},
 // A pergunta vai para a fila de revisão; a resposta mora no banco comum, sem dizer quem perguntou.
 poeDuvida(id,txt){return nuvem.lote([['põe','propostas/'+this.uid+'_'+id,{de:this.uid,tipo:'duvida',txt,em:Date.now()}]])},
 respondeDuvida(k,perg,resp){return nuvem.lote([['põe','banco/'+k.split('_').at(-1),{tipo:'duvida',perg,resp,t:'',a:'',em:Date.now()}],['tira','propostas/'+k]])},
 // Mural: o que todo mundo vê na ficha do livro (avaliações e links), com o apelido de quem escreveu. Só o livro aberto é acompanhado.
 chaveMural(k){return this.uid+'_'+k},
 abreMural(livro){if(!this.v2||this.mural.livro===livro)return;this.fioMural?.();this.mural={livro,v:{}};this.fioMural=nuvem.ouvir('mural',o=>{if(this.mural.livro!==livro)return;this.mural={livro,v:o};this.avisar('mural')},()=>{if(this.mural.livro===livro)this.mural={livro:'',v:{}}},['livro','==',livro])},
 noMural(k){return this.mural.v[this.chaveMural(k)]},
 poeMural(k,x){return nuvem.lote([['põe','mural/'+this.chaveMural(k),{...x,em:Date.now()}]])},
 tiraMural(k){return nuvem.lote([['tira','mural/'+k]])},
 poeBanco(id,x){return nuvem.lote([['põe','banco/'+id,x]])},
 tiraBanco(id){return nuvem.lote([['tira','banco/'+id]])},
 tiraProposta(k){return nuvem.lote([['tira','propostas/'+k]])},
 /* ---------- Sala de Leitura ---------- */
 euNaSala(){return{n:this.eu.nome,av:this.eu.av||''}},
 olhaSala(id){if(this.sala.id===id)return;for(const f of this.fiosSala||[])f();this.fiosSala=[];this.sala={id,passos:{},falas:{}};if(!id)return;for(const c of['passos','falas'])this.fiosSala.push(nuvem.ouvir('salas/'+id+'/'+c,o=>{if(this.sala.id!==id)return;this.sala[c]=o;if(c==='passos')this.sala.ok=true;this.avisar('salas')},()=>this.salaCaiu(id)))},
 poeSalas(o){this.salas=Object.fromEntries(Object.entries(o).filter(([k])=>!this.salasFora.has(k)));if(this.sala.id&&!this.salas[this.sala.id])this.olhaSala('');this.confereSalas();this.ouvePassos();this.avisar('salas')},
 // O servidor cortou a escuta: a sala pode ter sido encerrada, e a lista guardada no aparelho demora a saber. Pergunta direto por ela.
 salasFora:new Set(),
 // Quem acabou de entrar ou abrir a sala também é recusado por um instante: por isso espera, pergunta de novo e, se ela existe, religa a escuta.
 async salaCaiu(id){if(this.salasVendo.has(id))return;this.salasVendo.add(id);let foi=false;for(const t of[1500,2500]){await new Promise(r=>setTimeout(r,t));foi=false;try{foi=await nuvem.ler('salas/'+id)===null}catch(e){foi=e?.code==='permission-denied'}if(!foi)break}this.salasVendo.delete(id);if(!this.salas[id])return;
  if(foi){this.salasFora.add(id);this.poeSalas(this.salas);return}if(!navigator.onLine)return;this.ouvePassos();if(this.sala.id===id&&!this.sala.ok){this.olhaSala('');this.olhaSala(id)}},
 salasVendo:new Set(),
 async criaSala(b){const id=novoId('g');await nuvem.lote([['põe','salas/'+id,{livro:b.id,t:b.t,a:b.a,e:b.e||'',dona:this.uid,pessoas:[this.uid],chamadas:[],nomes:{[this.uid]:this.euNaSala()},perg:0,em:Date.now()}]]);return id},
 async chamaSala(id,uid){await nuvem.lote([['muda','salas/'+id,{chamadas:[...this.salas[id].chamadas,uid]}]]);cutuca([uid],'chamou',this.salas[id]?.livro,id)},
 entraSala(id){this.salasFora.delete(id);const x=this.chamados[id];return nuvem.lote([['muda','salas/'+id,{pessoas:[...x.pessoas,this.uid],chamadas:x.chamadas.filter(u=>u!==this.uid),['nomes.'+this.uid]:this.euNaSala()}]])},
 recusaSala(id){return nuvem.lote([['muda','salas/'+id,{chamadas:this.chamados[id].chamadas.filter(u=>u!==this.uid)}]])},
 saiSala(id){const x=this.salas[id];return nuvem.lote([['tira','salas/'+id+'/passos/'+this.uid],['muda','salas/'+id,{pessoas:x.pessoas.filter(u=>u!==this.uid)}]])},
 async encerraSala(id){const l=[];for(const c of['passos','falas'])for(const k of Object.keys(await nuvem.lista('salas/'+id+'/'+c)))l.push(['tira','salas/'+id+'/'+c+'/'+k]);while(l.length>400)await nuvem.lote(l.splice(0,400));return nuvem.lote([...l,['tira','salas/'+id]])},
 // Acompanha a trilha de todas as minhas salas, para o selo chegar mesmo com a sala fechada.
 ouvePassos(){for(const s in this.fiosPassos)if(!this.salas[s]){this.fiosPassos[s]();delete this.fiosPassos[s];delete this.passosDe[s]}for(const s in this.salas)this.fiosPassos[s]||=nuvem.ouvir('salas/'+s+'/passos',o=>{this.passosDe[s]=o;guardaSelos(s)},()=>{delete this.fiosPassos[s];this.salaCaiu(s)})},
 // enc guarda com quem parei na mesma casa: quem estava longe do celular recebe o selo quando abrir o app.
 andaSala(id,p,pc=p*25){const ps=this.passosDe[id]||{},enc={...ps[this.uid]?.enc},com=noMesmoLugar(id,pc);if(com.length){const n=trechoDe(pc),v=enc[n];if(com.length>(v?.com.length||0))enc[n]={com,tudo:com.length===this.salas[id].pessoas.length-1,em:Date.now()}}return nuvem.lote([['põe','salas/'+id+'/passos/'+this.uid,{p,pc,enc,em:Date.now()}]])},
 async falaSala(id,v){await nuvem.lote([['põe','salas/'+id+'/falas/'+novoId('f'),{quem:this.uid,...v,r:{},em:Date.now()}]]);cutuca((this.salas[id]?.pessoas||[]).filter(u=>u!==this.uid),'fala',this.salas[id]?.livro,id)},
 reageSala(id,k,e){const r={...this.sala.falas[k].r};if(e)r[this.uid]=e;else delete r[this.uid];return nuvem.lote([['muda','salas/'+id+'/falas/'+k,{r}]])},
 apagaFala(id,k){return nuvem.lote([['tira','salas/'+id+'/falas/'+k]])},
 outraPergunta(id,n){return nuvem.lote([['muda','salas/'+id,{perg:n}]])},
 // A sala já não abre registros: vale o que cada pessoa liberou. Aqui só sai a marca deixada pelas versões antigas.
 confereSalas(){if(!this.chegouLibera)return;for(const u in this.minha)if(this.minha[u]?.sala)this.libera(u,{sala:''}).catch(()=>{})},
 // O servidor recusa o que a pessoa não liberou: essa parte vem vazia, como null.
 async estanteDe(uid){const r={};await Promise.all(['marcas','avaliacoes','favoritos','trechos','impressoes'].map(async c=>{try{r[c]=await nuvem.lista('pessoas/'+uid+'/'+c,c==='impressoes'?['so','==',false]:null)}catch(e){if(e?.code!=='permission-denied')throw e;r[c]=null}}));return r},
 /* ---------- convites ---------- */
 async convites(){const o=await nuvem.lista('convites',['de','==',this.uid]);for(const[k,x]of Object.entries(o))if(x.ja||!x.por&&x.ate.toMillis()<Date.now()){try{await this.cancela({codigo:k,n:x.vaga});delete o[k]}catch(e){}}return Object.values(VAGAS).flat().map(n=>{const e=Object.entries(o).find(([,x])=>x.vaga===n);return e?{n,codigo:e[0],...e[1],ate:e[1].ate.toMillis()}:{n}})},
 async convida(n){const codigo=[...crypto.getRandomValues(new Uint8Array(20))].map(x=>'abcdefghijkmnpqrstuvwxyz23456789'[x%32]).join('');await nuvem.lote([['põe','convites/'+codigo,{de:this.uid,nome:this.eu.nome,vaga:n,ate:new Date(Date.now()+7*864e5),por:null,em:Date.now()}],['põe','vagas/'+this.uid+'_'+n,{codigo}]]);return codigo},
 cancela:function(x){return nuvem.lote([['tira','convites/'+x.codigo],['tira','vagas/'+this.uid+'_'+x.n]])},
 // Devolve o convite, ou o motivo de não servir.
 async veConvite(codigo,uid){const c=await nuvem.ler('convites/'+codigo);if(!c)return{ruim:'Este convite não existe mais.'};if(c.de===uid)return{ruim:'Este convite é seu. Mande para outra pessoa.'};if(c.por)return{ruim:c.por===uid?'Você já aceitou este convite.':'Este link já foi aceito'};if(c.ate.toMillis()<Date.now())return{ruim:'Este convite venceu. Peça outro.'};return{codigo,...c}},
 async aceita(uid,x,nome){const pessoas=[uid,x.de].sort(),em=Date.now(),p=nome?{nome,av:umAvatar(),em,convite:x.codigo}:null;await nuvem.lote([['muda','convites/'+x.codigo,nome?{por:uid}:{por:uid,ja:true}],...tipoConvite(x.vaga)==='app'?[]:[['põe','lacos/'+pessoas.join('_'),{pessoas,convite:x.codigo,em}]],...p?[['põe','pessoas/'+uid,p]]:[]]);if(tipoConvite(x.vaga)!=='app'){guarda.pôr('volta-par-'+uid,x.de);cutuca([x.de],'aceitou')}return p},
 async separa(p){await nuvem.lote([...soltaElos(p.uid),['tira','lacos/'+p.laco],['tira','pessoas/'+this.uid+'/libera/'+p.uid]])}
};
