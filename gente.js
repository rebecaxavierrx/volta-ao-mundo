/* ---------- gente: perfis públicos, seguir e o feed "Todo mundo" ----------
   Ninguém lê os registros de ninguém por aqui. Cada pessoa publica uma cópia só do que escolheu mostrar:
   vitrine/UID é o resumo, leve, que o feed carrega aos poucos; vitrine/UID/so/todos é o perfil inteiro, lido só quando alguém o abre;
   vitrine/UID/so/seguem é para quem ela aceitou como seguidor. */
const MOSTRA=[['lendo','📖','Lendo agora'],['lidos','☑️','Livros que terminei'],['notas','⭐','Avaliações (estrelas)'],['resenhas','✍️','Resenhas (texto)'],['pais','🌍','Países que visitei']],PARAQUEM=[['','Ninguém'],['seguem','Seguidores'],['todos','Todos']];
const gente={ligado:false,cfg:null,certo:false,v:{},cheia:{},so:{},fios:{},vou:{},vem:{},acenos:{},dei:{},post:{},postei:{},postOk:false,ordem:[],fim:false,ate:0,indo:false,em:0,mostra:15,sigoAte:12};
const meuMostra=()=>{const g=gente.cfg||{},r={on:g.on===true,avisa:g.avisa||0};for(const[k]of MOSTRA)r[k]=menor()&&g[k]==='todos'?'seguem':g[k]||'';return r};
function comecaGente(){const u=loja.uid,falhou=()=>{gente.ligado=false},muda=()=>{for(const u in gente.vou)if(!gente.vou[u].pn&&gente.vem[u])Object.assign(gente.vou[u],{pn:gente.vem[u].nome,pa:gente.vem[u].av||''});for(const u in gente.so)if(!gente.vou[u]?.ok)delete gente.so[u];ouveAvisos();sigoPares();publicaLogo();loja.avisar('gente')};
 nuvem.ouvirUm('pessoas/'+u+'/privado/vitrine',(x,cache)=>{gente.cfg=x;if(!cache)gente.certo=true;ouveAvisos();sigoPares();publicaLogo();loja.avisar('gente')},()=>{});
 // Enquanto as regras novas não estiverem no Firebase, o servidor recusa e o app não mostra nada disto.
 nuvem.ouvir('segue',o=>{const antes=gente.vou;gente.vou=Object.fromEntries(Object.values(o).map(x=>[x.para,x]));gente.ligado=true;for(const u in gente.vou)if(gente.vou[u].ok&&antes[u]&&!antes[u].ok)pegaSo(u).then(()=>loja.avisar('gente'));muda()},falhou,['de','==',u]);
 nuvem.ouvir('segue',o=>{gente.vem=Object.fromEntries(Object.values(o).map(x=>[x.de,x]));gente.vemOk=true;muda()},falhou,['para','==',u]);
 nuvem.ouvir('aceno',o=>{const velho=Date.now()-90*864e5;gente.acenos={};for(const[k,x]of Object.entries(o))if(x.em<velho)nuvem.lote([['tira','aceno/'+k]]).catch(()=>{});else gente.acenos[k]=x;loja.avisar('gente')},()=>{},['para','==',u]);
 // Postais entre quem se segue. Se as regras ainda não os aceitarem, o botão não aparece.
 nuvem.ouvir('postal',o=>{gente.post=o;gente.postOk=true;loja.avisar('gente')},()=>{gente.postOk=false},['para','==',u]);nuvem.ouvir('postal',o=>{gente.postei=o;loja.avisar('gente')},()=>{},['de','==',u]);
 nuvem.ouvir('aceno',o=>{gente.dei=o;loja.avisar('gente')},()=>{},['de','==',u])}
// Só acompanha ao vivo quem eu sigo, e só se eu pedi aviso no sininho. O resto é lido quando a tela pede.
function ouveAvisos(){const quero=!!gente.cfg?.avisa;for(const u in gente.fios)if(!quero||!gente.vou[u]?.ok){gente.fios[u].forEach(f=>f());delete gente.fios[u]}
 if(quero)for(const u in gente.vou)if(gente.vou[u].ok&&!gente.fios[u])gente.fios[u]=[nuvem.ouvirUm('vitrine/'+u,x=>{if(x){gente.v[u]=x;loja.avisar('gente')}},()=>{}),nuvem.ouvirUm('vitrine/'+u+'/so/seguem',x=>{if(x&&gente.vou[u]?.ok){gente.so[u]=x;loja.avisar('gente')}},()=>{})]}
async function pegaSo(u){if(!gente.vou[u]?.ok)return;try{const x=await nuvem.ler('vitrine/'+u+'/so/seguem');if(gente.vou[u]?.ok)gente.so[u]=x||{}}catch(e){delete gente.so[u]}}
async function pegaResumo(u){try{const x=await nuvem.ler('vitrine/'+u);if(x)gente.v[u]=x;else{delete gente.v[u];gente.ordem=gente.ordem.filter(y=>y!==u)}}catch(e){}}
/* Doze pessoas por vez, das que mexeram por último para as mais antigas. */
const PORVEZ=12;
async function maisGente(){if(gente.fim)return;const o=await nuvem.pagina('vitrine','em',PORVEZ,gente.ate),us=Object.keys(o).sort((a,b)=>o[b].em-o[a].em);Object.assign(gente.v,o);gente.ordem.push(...us.filter(u=>!gente.ordem.includes(u)));if(us.length)gente.ate=o[us.at(-1)].em;gente.fim=us.length<PORVEZ;await Promise.all(us.filter(u=>gente.vou[u]?.ok).map(pegaSo))}
const quemSigo=()=>Object.values(gente.vou).filter(x=>x.ok).sort((a,b)=>(b.em2||0)-(a.em2||0)).map(x=>x.para);
async function maisSigo(){await Promise.all(quemSigo().slice(0,gente.sigoAte).filter(u=>!gente.so[u]||!gente.v[u]).map(u=>Promise.all([pegaResumo(u),pegaSo(u)])))}
const acabou=()=>soSigo?gente.sigoAte>=quemSigo().length:gente.fim;
// Traz páginas até haver o que mostrar, sem passar de três por toque.
async function trazGente(mais){if(gente.indo||!loja.v2)return;gente.indo=true;gente.erro=false;if(mais){gente.mostra+=15;if(soSigo&&feitos().length<gente.mostra)gente.sigoAte+=PORVEZ;telaNovas()}
 try{if(soSigo)await maisSigo();else for(let i=0;i<3&&!gente.fim&&(!i&&!gente.ordem.length||feitos().length<gente.mostra);i++)await maisGente();gente.em||=Date.now()}catch(e){gente.erro=true}gente.indo=false;loja.avisar('gente')}
// Abrir a aba de novo depois de um minuto recomeça do mais novo.
function abreFeed(){if(gente.indo)return;if(!soSigo&&(!gente.em||Date.now()-gente.em>6e4)){gente.ordem=[];gente.fim=false;gente.ate=0;gente.em=Date.now();gente.mostra=15;trazGente()}else if(soSigo&&quemSigo().slice(0,gente.sigoAte).some(u=>!gente.so[u]&&!(gente.falta||={})[u])){for(const u of quemSigo().slice(0,gente.sigoAte))gente.falta[u]=1;trazGente()}}
/* ---------- o que eu publico ---------- */
// Última vez que mexi no livro que estou lendo: comecei, marquei a página ou escrevi no diário.
const emLeitura=id=>Math.max(0,T.lendo[eu]?.novo===id?T.lendo[eu].em||0:0,T.progresso[id+'--'+eu]?.em||0,...impressoes(id).map(x=>x[1]).filter(x=>x.de===eu).map(x=>x.em||0));
function partesMinhas(){const f=b=>({i:b.id,t:String(b.t).slice(0,120),a:String(b.a).slice(0,120),p:b.p||'',...ehAdulto(b.id)?{x:1}:{}}),r={};
 r.lendo=emCurso().slice(0,30).map(b=>({...f(b),pc:Math.round(avanco(b.id,eu)),em:emLeitura(b.id)})).sort((x,y)=>y.em-x.em);
 r.lidos=osLidos(eu).map(b=>{const m=T.marcas[b.id+'--'+eu];return{...f(b),em:m&&!m.vida?m.em||0:0}}).sort((x,y)=>y.em-x.em).slice(0,400);
 r.notas=B.filter(b=>nota(b.id,eu)?.n).map(b=>{const n=nota(b.id,eu);return{...f(b),n:n.n,pub:n.pub===true,txt:n.pub===true?String(n.txt||'').slice(0,600):'',em:n.em||0}}).sort((x,y)=>y.em-x.em).slice(0,150);
 r.pais=TODOS.filter(i=>visitou(i,eu));return r}
// Estrelas e resenhas têm cada uma o seu público. Resenha que a pessoa não publicou na ficha do livro nunca sai daqui.
function montaVitrine(){const g=meuMostra(),m=partesMinhas(),base={nome:loja.eu.nome,av:loja.eu.av||''},todos={...base},seguem={...base},bio=String(gente.cfg?.bio||'').slice(0,150),
  notas=(est,txt)=>m.notas.map(({pub,n,txt:x,...b})=>({...b,...est?{n}:{},...txt&&pub&&x?{txt:x}:{}})).filter(x=>x.n||x.txt);
 for(const[k]of MOSTRA)if(k!=='notas'&&k!=='resenhas'&&g[k])(g[k]==='todos'?todos:seguem)[k]=m[k];
 const nt=notas(g.notas==='todos',g.resenhas==='todos');if(g.notas==='todos'||g.resenhas==='todos')todos.notas=nt;if(g.notas==='seguem'||g.resenhas==='seguem')seguem.notas=notas(!!g.notas,!!g.resenhas);
 todos.nov=novDe(todos);seguem.nov=novDe({lendo:todos.lendo,lidos:todos.lidos,notas:todos.notas,...seguem});
 const tem=x=>PARTES_V.some(k=>k in x),contos=gente.postOk?meusContos():[];if(contos.length)seguem.contos=contos;const resumo={...base,busca:cru(base.nome).slice(0,40),mais:tem(seguem)||contos.length>0,aberto:tem(todos),nov:todos.nov};if(todos.lendo?.length){resumo.lendo1=todos.lendo[0].x?'':todos.lendo[0].t;resumo.lp=todos.lendo[0].x?'':todos.lendo[0].p}if(todos.lidos)resumo.nl=todos.lidos.length;
 // A bio de menor de idade só vai para seguidores.
 if(bio)(menor()?seguem:resumo).bio=bio;if(resumo.aberto||resumo.mais){resumo.nsr=meusSeguidores().length;resumo.nsg=quemSigo().length}return{resumo,todos,seguem}}
const PARTES_V=['lendo','lidos','notas','pais'];
// Terminar e dar nota ao mesmo livro vira uma novidade só. f: terminou.
function novDe(v){const m=new Map();for(const x of v.lidos||[])if(x.em)m.set(x.i,{...x,f:1});for(const x of v.notas||[])if(x.em){const o=m.get(x.i);m.set(x.i,{...o,...x,em:o?o.em:x.em})}
 // Um cartão por livro em curso, que se atualiza; só os três últimos, para não esconder o que a pessoa terminou.
 for(const x of(v.lendo||[]).filter(x=>x.em&&!m.has(x.i)).sort((a,b)=>b.em-a.em).slice(0,3))m.set(x.i,{...x,l:1});return[...m.values()].sort((a,b)=>b.em-a.em).slice(0,10)}
const chaveVitrine=()=>'volta-vitrine-'+loja.uid;let tVitrine=0;
const publicaLogo=(t=4000)=>{clearTimeout(tVitrine);tVitrine=setTimeout(()=>publicaVitrine().catch(()=>{}),t)};
async function publicaVitrine(forca){if(!loja.v2||!gente.ligado||!gente.certo||!gente.cfg?.on||!eu||!loja.eu||!loja.gostoChegou||!navigator.onLine||loja.chegou.size<COLECOES.length)return;
 const v=montaVitrine(),j=JSON.stringify(v);if(!forca&&guarda.ler(chaveVitrine())===j)return;const em=Date.now();
 await nuvem.lote([['põe','vitrine/'+loja.uid,{...v.resumo,em}],...['todos','seguem'].map(k=>['põe','vitrine/'+loja.uid+'/so/'+k,{...v[k],em}])]);guarda.pôr(chaveVitrine(),j)}
// quieto: não redesenha a tela aberta, para não apagar o que a pessoa está escrevendo.
async function mudaMostra(x,quieto){const antes=gente.cfg,g={...gente.cfg,...x,em:Date.now()};gente.cfg=g;quieto||desenhaFolha();
 try{await nuvem.lote([['põe','pessoas/'+loja.uid+'/privado/vitrine',g]]);if(x.on===false){const l=[['tira','vitrine/'+loja.uid+'/so/todos'],['tira','vitrine/'+loja.uid+'/so/seguem'],['tira','vitrine/'+loja.uid]];for(const u in gente.vem)l.push(['tira','segue/'+u+'_'+loja.uid]);for(const k in gente.acenos)l.push(['tira','aceno/'+k]);await nuvem.lote(l);guarda.pôr(chaveVitrine(),'')}else if(!('avisa'in x))await publicaVitrine(true);return true}
 catch(e){gente.cfg=antes;quieto||desenhaFolha();avisa('Não salvou. Tente de novo.');return false}}
/* ---------- seguir ---------- */
// Quem já usava o app e nunca decidiu é consultado uma vez. Quem fechou o perfil não é incomodado.
function perguntaPerfil(){const k='volta-perg-perfil2-'+loja.uid;if(!loja.v2||!eu||!gente.ligado||!gente.certo||!loja.gostoChegou||gente.cfg?.on!==undefined||menor()||guarda.ler(k)||pilha.length||document.querySelector('dialog[open]'))return false;guarda.pôr(k,'1');abrePerfil();return true}
// Abrir o perfil é uma pergunta só. Cada resposta já resolve tudo; os detalhes ficam em "O que eu mostro".
const mostroAlgo=(g=meuMostra())=>MOSTRA.some(([k])=>g[k]),abrePerfil=()=>{let feito=false;abre(()=>fAbre(feito,()=>{feito=true}))};
function fAbre(feito,pronto){const g=meuMostra(),jovem=menor();
 if(feito)return[h('h1',{},mostroAlgo(g)?'Pronto! Seu perfil está aberto':'Pronto! Você já aparece'),h('p',{},!mostroAlgo(g)?'As pessoas acham você pelo apelido. Suas leituras continuam fechadas.':g.lidos==='todos'?'Qualquer pessoa do app vê suas leituras.':'Só quem você aceitar como seguidor vê suas leituras.'),h('button',{class:'forte',id:'comoveem',onclick:()=>abreGente(loja.uid)},'Ver meu perfil'),h('button',{id:'detalhes',onclick:()=>abre(fMostra)},'Mudar os detalhes')];
 const op=(id,e,t,s,para)=>h('button',{class:'pessoa linha',id,onclick:async()=>{const bs=[...$('folha-corpo').querySelectorAll('button')];bs.forEach(b=>b.disabled=true);if(await mudaMostra({on:true,...Object.fromEntries(MOSTRA.map(([k])=>[k,para]))},true)){pronto();desenhaFolha();if(vista==='nos')nos();if(vista==='novas')telaNovas()}else bs.forEach(b=>b.disabled=false)}},h('span',{class:'sinal','aria-hidden':'true'},e),h('span',{},h('b',{},t),h('small',{},s)),h('i',{'aria-hidden':'true'},'›'));
 return[h('h1',{},'Quem pode ver suas leituras?'),h('p',{},'Toque em uma opção. Dá para mudar depois.'),h('div',{class:'col'},op('abre-seguem','👥','Meus seguidores','Só quem você aceitar','seguem'),jovem?null:op('abre-todos','🌍','Todo mundo','Qualquer pessoa do app','todos'),op('apareco','🔒','Ninguém','Aparecem só apelido e avatar','')),h('p',{class:'fraco'},'Leituras são os livros, as notas, as resenhas publicadas e os países. Diário, trechos e postais nunca aparecem.'),g.on?null:h('button',{onclick:()=>volta()},'Agora não')]}
// Link que abre direto a pergunta, para mandar a quem não achou o caminho.
const LINKPERFIL=()=>location.origin+location.pathname+'?abrir=perfil';
async function ensinaAbrir(){const text='Abra seu perfil no Volta ao mundo em livros: toque no link e escolha quem pode ver suas leituras.',url=LINKPERFIL();if(navigator.share)try{await navigator.share({text,url});return}catch(e){if(e?.name==='AbortError')return}copia(text+' '+url,'Link copiado. Cole na conversa com a pessoa.')}
function veioAbrir(n=0){if(!/[?&]abrir=perfil/.test(location.search))return;if(n<60&&(!gente.ligado||!gente.certo||!loja.gostoChegou||pilha.length||document.querySelector('dialog[open]'))){setTimeout(()=>veioAbrir(n+1),700);return}history.replaceState(null,'',location.pathname);if(gente.ligado&&gente.certo&&!pilha.length)mostroAlgo()&&meuMostra().on?abre(fMostra):abrePerfil()}
const elo=(de,para)=>'segue/'+de+'_'+para;
async function tenta(f,falha='Não consegui. Confira a internet.'){try{await f();return true}catch(e){avisa(falha);return false}}
const leComigo=u=>loja.pares.some(p=>p.uid===u)||convidados().some(p=>p.uid===u)||gente.quem?.uid===u,novoElo=(u,v,ok)=>['põe',elo(loja.uid,u),{de:loja.uid,para:u,nome:loja.eu.nome,av:loja.eu.av||'',pn:v.nome,pa:v.av||'',ok,nao:false,em:Date.now()}];
const pedeSeguir=(u,v)=>tenta(async()=>{const ja=leComigo(u);await nuvem.lote([novoElo(u,v,ja)]);if(!ja)cutuca([u],'segue')});
// Quem entrou por um convite meu, e quem me convidou.
const convidados=()=>Object.values(loja.aceitos||{}).filter(x=>x.por).map(x=>({uid:x.por,nome:'',av:''}));
async function quemConvidou(){if(gente.quem)return;const c=loja.eu?.convite;if(!c){gente.quem={uid:''};return}const x=await nuvem.ler('convites/'+c);gente.quem=x?{uid:x.de,nome:x.nome||'',av:''}:{uid:''}}
// Quem lê junto e quem convidou já se seguem. Acontece uma vez só: se eu deixar de seguir, o app não segue de novo.
let ligandoPares=false,ligaDeNovo=false;
async function sigoPares(){if(ligandoPares){ligaDeNovo=true;return}if(!gente.ligado||!gente.certo||!gente.vemOk||!navigator.onLine)return;ligandoPares=true;
 try{await quemConvidou();const l=[...new Map([...convidados(),gente.quem,...loja.pares].filter(p=>p?.uid&&p.nome!=='…'&&!gente.cfg?.auto?.[p.uid]).map(p=>[p.uid,p])).values()];// Um por vez: o servidor recusa um lote com muitas conferências.
  for(const p of l){const auto={...gente.cfg?.auto,[p.uid]:1},g={...gente.cfg,auto,em:Date.now()};try{await nuvem.lote([...gente.vou[p.uid]?[]:[novoElo(p.uid,p,true)],['põe','pessoas/'+loja.uid+'/privado/vitrine',g]]);gente.cfg=g}catch(e){}}}catch(e){}ligandoPares=false;if(ligaDeNovo){ligaDeNovo=false;sigoPares()}}
// Parou de ler junto: ninguém segue mais ninguém.
const soltaElos=u=>[...gente.vou[u]&&!gente.vou[u].nao?[['tira',elo(loja.uid,u)]]:[],...gente.vem[u]?[['tira',elo(u,loja.uid)]]:[]];
const deixaSeguir=u=>tenta(()=>nuvem.lote([['tira',elo(loja.uid,u)]]));
const respondeSeguir=(u,ok)=>tenta(async()=>{await nuvem.lote([['muda',elo(u,loja.uid),{ok,nao:!ok,em2:Date.now()}]]);if(ok)cutuca([u],'seguiu')});
const tiraSeguidor=(u,deVez)=>leComigo(u)&&!deVez?respondeSeguir(u,false):tenta(()=>nuvem.lote([['tira',elo(u,loja.uid)]]));
const pedidosSeguir=()=>Object.values(gente.vem).filter(x=>!x.ok&&!x.nao),meusSeguidores=()=>Object.values(gente.vem).filter(x=>x.ok);
const podeVer=x=>!(menor()&&(x.x||ehAdulto(x.i)));
// Quem segue vê a parte de todos mais a de seguidores. Menor de idade não vê livro +18.
function vitrineDe(u){const eu_=u===loja.uid,m=eu_&&gente.cfg?.on?montaVitrine():null,a=eu_?m?.resumo:gente.v[u];if(!a)return null;const b=m?olhar==='seguem'?m.seguem:{}:gente.vou[u]?.ok?gente.so[u]||{}:{},c=m?m.todos:gente.cheia[u]||{},r={u,nome:a.nome,av:a.av,mais:a.mais===true,aberto:a.aberto===true||PARTES_V.some(k=>k in b)||!!b.contos?.length,lendo1:b.lendo?.filter(podeVer)[0]?.t||a.lendo1||'',lp:b.lendo?.filter(podeVer)[0]?.p||a.lp||'',nl:b.lidos?.length??a.nl,bio:b.bio||a.bio||'',nsr:a.nsr,nsg:a.nsg};
 r.nov=(b.nov||a.nov||[]).filter(podeVer);r.contos=(b.contos||[]).filter(podeVer);for(const k of PARTES_V){const l=b[k]||c[k];if(Array.isArray(l))r[k]=k==='pais'?l:l.filter(podeVer)}return r}
const livroDela=x=>acha(x.i)||{id:x.i,t:x.t,a:x.a,p:x.p||''},feitosDe=v=>[...v.nov,...v.contos.map(x=>({...x,c:1}))].map(x=>({x,em:x.em,v}));
const carregadas=()=>(soSigo?quemSigo().filter(u=>gente.v[u]):gente.ordem).filter(u=>u!==loja.uid).map(vitrineDe).filter(Boolean),feitos=()=>carregadas().flatMap(feitosDe).sort((a,b)=>b.em-a.em);
// As minhas entram no feed como um seguidor vê: só o que eu escolhi mostrar.
function meusFeitos(){if(soSigo||!meuMostra().on)return[];const antes=olhar;olhar='seguem';try{const v=vitrineDe(loja.uid);return v?feitosDe({...v,nome:'Você'}):[]}finally{olhar=antes}}
/* ---------- livros sugeridos por quem usa ----------
   Só entram no feed depois de aprovados e completos. O nome aparece se a pessoa estiver com o perfil aberto; senão, fica "Um leitor". */
const procurei=new Set();
function sugeridos(){if(!loja.v2)return[];const l=[];for(const[k,x]of Object.entries(loja.banco)){const i='bc-'+k,g=GEMEOS.get(i);if(x.falta?.length||!x.em||g&&!g.startsWith('sug-'))continue;const b=acha(i);if(!b||!podeVer({i}))continue;
  const meu=x.por===loja.uid||!!g&&T.sugestoes[g.slice(4)]?.por===eu,u=meu?loja.uid:x.por||'',p=u&&!meu?gente.v[u]:null;if(soSigo&&(meu||!gente.vou[u]?.ok))continue;
  if(u&&!meu&&!p&&!procurei.has(u)){procurei.add(u);pegaResumo(u).then(()=>{if(gente.v[u])loja.avisar('gente')})}
  l.push({x:{i,t:b.t,a:b.a,p:b.p,s:1},em:x.em,v:meu?{u,nome:'Você',av:loja.eu.av||''}:p?{u,nome:p.nome,av:p.av}:{u:'',nome:'Um leitor',av:''}})}return l}
const botaoQuero=b=>{const quero=quer(b.id,eu);return h('button',{class:'queroir','aria-pressed':String(!!quero),'aria-label':quero?'Tirar de Quero ler':'Pôr em Quero ler',onclick:async e=>{const k=e.currentTarget;k.disabled=true;await trocaDesejo(b);if(k.isConnected)k.disabled=false}},FITA())};
function cartaoSugerido(y){const{v,x}=y,b=acha(x.i),o=paradaDe(x),diz=[h('b',{},v.nome),' sugeriu um livro'+(o.p?': ':''),o.p?h('b',{},o.nome):null,o.p?' '+o.band:''];
 return h('article',{class:'feito sugerido'},v.u?h('button',{class:'quemfez',onclick:()=>abreGente(v.u)},bolaDe(v),h('span',{},diz)):h('div',{class:'quemfez'},h('span',{class:'bola','aria-hidden':'true'},'📚'),h('span',{},diz)),
 h('div',{class:'oque'},h('button',{class:'livrinho',onclick:()=>abreLivro(b.id)},capa(b,false),h('span',{},h('b',{},b.t),h('small',{},b.a))),v.u===loja.uid?null:h('div',{class:'gestos'},v.u?botaoReage(v,x):null,lido(b.id,eu)?null:botaoQuero(b))))}
const cartaoSugeridos=l=>h('article',{class:'feito sugerido'},h('div',{class:'quemfez'},h('span',{class:'bola','aria-hidden':'true'},'📚'),h('span',{},h('b',{},l.length+' livros'),' sugeridos por leitores')),h('div',{class:'fileirinha rolo'},l.map(y=>capa(acha(y.x.i),true))));
/* ---------- a viagem: cada leitura é uma parada num país ---------- */
const UFNOME=Object.assign({},...Object.values(UFS)),paradaDe=x=>{const b=acha(x.i),p=b?.p||x.p||'';return{p:p==='Outros'?'':p,nome:!p||p==='Outros'?'':p+(p==='Brasil'&&UFNOME[b?.uf]?' · '+UFNOME[b.uf]:''),b,band:BANDEIRA[p]||'📖'}};
const chaveAceno=(u,x)=>loja.uid+'_'+u+'_'+x.i;
// Reagir é o único recado que se manda por aqui: quatro gestos prontos, sem texto. Um por leitura, e dá para trocar.
const GESTOS=[['👋','Oi!'],['❤️','Amei'],['🧳','Me deu vontade de ler'],['👏','Parabéns']],VIAGEM={i:'viagem',t:''};
const podeReagir=v=>v.u!==loja.uid&&(!!gente.vou[v.u]?.ok||gente.v[v.u]?.aberto===true&&!gente.vou[v.u]?.nao),meuGesto=(u,x)=>gente.dei[chaveAceno(u,x)]?.r||'';
const mandaGesto=(v,x,r)=>tenta(async()=>{const k='aceno/'+chaveAceno(v.u,x);await nuvem.lote([r?['põe',k,{de:loja.uid,para:v.u,nome:loja.eu.nome,av:loja.eu.av||'',livro:x.i,t:String(x.t).slice(0,120),p:x.i==='viagem'?'':paradaDe(x).p,r,em:Date.now()}]:['tira',k]]);avisa(r?r+' Enviado':'Reação tirada')});
// Um ícone pequeno; ao tocar, os quatro gestos aparecem ali mesmo.
const ROSTO=()=>s('svg',{viewBox:'0 0 24 24','aria-hidden':'true'},s('path',{d:'M20.5 9.5A9 9 0 1 1 14.5 3.4M8.5 14.5c1.8 2.2 5.2 2.2 7 0M9 9.5v.5M15 9.5v.5M19 2v6M16 5h6'}));
const FITA=()=>s('svg',{viewBox:'0 0 24 24','aria-hidden':'true'},s('path',{d:'M6.5 3.5h11V20.5L12 16.3 6.5 20.5z'}));
function botaoReage(v,x){if(!podeReagir(v))return null;const r=meuGesto(v.u,x),cx=h('span',{class:'reacao'}),b=h('button',{class:'acena','aria-pressed':String(!!r),'aria-expanded':'false','aria-label':r?'Sua reação: '+GESTOS.find(([e])=>e===r)?.[1]+'. Trocar':x.i==='viagem'?'Reagir a este perfil':'Reagir a '+x.t,onclick:()=>{const ja=cx.querySelector('.gestinhos');fechaGestos();if(ja)return;b.setAttribute('aria-expanded','true');
  cx.append(h('span',{class:'gestinhos',role:'group','aria-label':'Reações'},GESTOS.map(([e,t])=>h('button',{'data-gesto':e,'aria-label':t,title:t,'aria-pressed':String(r===e),onclick:async()=>{fechaGestos();b.disabled=true;await mandaGesto(v,x,r===e?'':e);if(b.isConnected)b.disabled=false}},e))));const g=cx.lastChild,m=g.getBoundingClientRect(),d=m.right>innerWidth-8?innerWidth-8-m.right:m.left<8?8-m.left:0;if(d)g.style.transform='translateX('+Math.round(d)+'px)'}},r||ROSTO());cx.append(b);return cx}
const fechaGestos=()=>document.querySelectorAll('.gestinhos').forEach(g=>{g.parentNode.querySelector('.acena')?.setAttribute('aria-expanded','false');g.remove()});
document.addEventListener('click',e=>{if(!e.target.closest?.('.reacao'))fechaGestos()});
// O que as pessoas mandaram para mim.
const recebidas=()=>Object.values(gente.acenos).sort((a,b)=>b.em-a.em),oQueReagiu=x=>(GESTOS.some(([e])=>e===x.r)?x.r:'👋')+' '+(x.livro==='viagem'?'reagiu ao seu perfil':'reagiu a “'+x.t+'”');
const fRecebidas=()=>[h('h1',{},'Reações'),recebidas().slice(0,60).map(x=>h('button',{class:'pessoa',onclick:()=>abreGente(x.de)},bolaDe(x),h('span',{},h('b',{},x.nome),h('small',{},oQueReagiu(x)+' · '+quando(x.em))),h('i',{'aria-hidden':'true'},'›')))];
/* ---------- postal para quem eu sigo ---------- */
const sigoFora=()=>loja.v2&&gente.postOk?quemSigo().filter(u=>!loja.pares.some(p=>p.uid===u)).map(u=>({uid:u,nome:gente.v[u]?.nome||gente.vou[u].pn||'Leitor',av:gente.v[u]?.av||gente.vou[u].pa||''})):[];
const podePostal=()=>!sozinha()||sigoFora().length>0,chavePostal=(u,id)=>loja.uid+'_'+u+'_'+id;
const daCaixa=c=>[...Object.entries(gente.post),...Object.entries(gente.postei)].filter(([,x])=>(x.tp==='c')===c&&podeVer({i:x.livro,x:x.x})).sort((a,b)=>b[1].em-a[1].em),postaisFora=()=>daCaixa(false),contosFora=()=>daCaixa(true);
// Quem lê comigo vem primeiro. Com muita gente, a lista ganha busca.
// Botão que mostra mais itens da lista e deixa o foco no primeiro novo.
const verMais=(box,resta,tinha,mostra)=>resta>0?[h('button',{class:'vermais',onclick:()=>{mostra();box.children[tinha]?.focus()}},'Ver mais')]:[];
function paraPostal(b,ja,muda){let ate=8,ult='';const v=new Set(ja?[ja]:[]),l=[...loja.pares.map(p=>({...p,par:true})),...sigoFora()],nomes=()=>nomesE(l.filter(p=>v.has(p.uid)).map(p=>p.nome)),box=h('div',{class:'chips paraquem',role:'group','aria-label':'Para quem'}),
  foi=p=>!!b&&!p.par&&chavePostal(p.uid,b.id)in gente.postei,pinta=(k=ult)=>{if(k!==ult){ult=k;ate=8}const ac=l.filter(p=>k?cru(p.nome).includes(k):true).sort((x,y)=>v.has(y.uid)-v.has(x.uid)),vejo=ac.slice(0,ate);box.replaceChildren(...vejo.map(p=>h('button',{class:'pessoinha','data-para':p.uid,disabled:foi(p),'aria-pressed':String(v.has(p.uid)),onclick:e=>{v.has(p.uid)?v.delete(p.uid):v.add(p.uid);e.currentTarget.setAttribute('aria-pressed',String(v.has(p.uid)));muda?.(nomes())}},bolaDe(p),p.nome+(foi(p)?' (já mandou)':''))),...verMais(box,ac.length-vejo.length,vejo.length,()=>{ate+=12;pinta()}))};pinta('');
 return{el:h('div',{},h('h3',{},'Para quem?'),l.length>8?h('input',{type:'search',placeholder:'Buscar pelo apelido','aria-label':'Buscar pelo apelido',oninput:e=>pinta(cru(e.target.value))}):null,box),uids:v,nomes,pares:()=>l.filter(p=>p.par&&v.has(p.uid)).map(p=>p.uid),fora:()=>l.filter(p=>!p.par&&v.has(p.uid))}}
async function mandaPostal(b,txt,fr,q){const ps=q.pares(),fs=q.fora();if(!q.uids.size){avisa('Escolha para quem vai.');return false}
 const deram=[],falhou=[],vai=async(nomes,uids,f)=>{const p=f();p.catch(()=>{});if(!navigator.onLine)return;try{await p;deram.push(...uids);uids.forEach(u=>q.uids.delete(u))}catch(e){falhou.push(...nomes)}};
 if(ps.length)await vai(loja.pares.filter(p=>ps.includes(p.uid)).map(p=>p.nome),ps,()=>loja.manda('postais',novoId('p'),{livro:b.id,txt,de:eu,fr},ps));
 for(const p of fs)await vai([p.nome],[p.uid],()=>nuvem.lote([['põe','postal/'+chavePostal(p.uid,b.id),{de:loja.uid,para:p.uid,nome:loja.eu.nome,av:loja.eu.av||'',pn:p.nome.slice(0,16),pa:p.av,livro:b.id,t:String(b.t).slice(0,120),p:String(b.p||'').slice(0,60),x:ehAdulto(b.id)?1:0,txt,fr,em:Date.now()}]]));
 if(deram.length)cutuca(deram,'postal',b.id);if(!navigator.onLine){avisa('Sem internet. Vai enviar quando ela voltar.');return true}
 if(falhou.length){avisa('Não enviou para '+nomesE(falhou)+'. Tente de novo.');return false}return true}
/* ---------- contar ----------
   Três destinos: o meu feed (quem me segue vê), quem eu sigo e quem lê comigo. */
const contaNova=()=>loja.v2&&gente.postOk,podeContar=()=>!sozinha()||contaNova(),contarA=()=>contaNova()?'Contar':'Contar para '+aQuem();
function paraConto(ja){const q=paraPostal(null,ja||(loja.pares.length===1?loja.pares[0].uid:'')),b=h('button',{class:'pessoinha feedinho',id:'nomeufeed','aria-pressed':'false',onclick:()=>{if(!meuMostra().on){avisa('Primeiro, abra seu perfil.');abre(fMostra);return}q.feed=!q.feed;b.setAttribute('aria-pressed',String(q.feed))}},h('span',{class:'bola','aria-hidden':'true'},'📣'),h('span',{},'Meu feed',h('small',{},'Seus seguidores veem')));
 q.feed=false;const box=q.el.children[1];q.el.insertBefore(b,box);return q}
async function mandaConto(b,txt,o,ate,q){if(!q.feed&&!q.uids.size){avisa('Escolha para quem vai.');return false}if(!navigator.onLine){avisa('Sem internet. Tente quando ela voltar.');return false}
 const base={t:String(b.t).slice(0,120),p:String(b.p||'').slice(0,60),x:ehAdulto(b.id)?1:0,txt,o,ate},ps=q.pares(),fs=q.fora(),foi=[],nao=[],tentar=async(n,f)=>{try{await f();foi.push(n);return true}catch(e){nao.push(n);return false}},novos=[];
 if(q.feed&&await tentar('seu feed',async()=>{if(!await mudaMostra({contos:[{i:b.id,a:String(b.a||'').slice(0,120),...base,em:Date.now()},...meusContos()].slice(0,20)},true))throw 0})){q.feed=false;document.getElementById('nomeufeed')?.setAttribute('aria-pressed','false')}
 if(ps.length&&await tentar(nomesE(loja.pares.filter(p=>ps.includes(p.uid)).map(p=>p.nome)),()=>loja.manda('comentarios',novoId('c'),{livro:b.id,txt,ate,...o?{o}:{}},ps)))novos.push(...ps);
 for(const p of fs)if(await tentar(p.nome,()=>nuvem.lote([['põe','postal/'+loja.uid+'_'+p.uid+'_c'+Date.now(),{de:loja.uid,para:p.uid,nome:loja.eu.nome,av:loja.eu.av||'',pn:p.nome.slice(0,16),pa:p.av,livro:b.id,tp:'c',...base,em:Date.now()}]])))novos.push(p.uid);
 novos.forEach(u=>q.uids.delete(u));if(novos.length)cutuca(novos,'recado',b.id);
 if(nao.length){avisa('Não enviou para '+nomesE(nao)+'. Tente de novo.');return false}avisa('Enviado para '+nomesE(foi)+'.');return true}
const meusContos=()=>Array.isArray(gente.cfg?.contos)?gente.cfg.contos:[],veusFora=new Set(),redesenha=()=>pilha.length?desenhaFolha():telaNovas();
// Um relato: a opinião, o livro e o texto, coberto quando pode ter spoiler.
function corpoConto(k,x,meu){const b=acha(x.i),cobre=!meu&&x.txt&&x.ate&&!veusFora.has(k);return[h(b?'button':'div',{class:'livrinho',onclick:b?()=>abreLivro(b.id):null},capa(livroDela(x),false),h('span',{},h('b',{},x.t),OPINA[x.o]?h('span',{class:'opiniao'},OPINA[x.o].join(' ')):null,x.ate?h('small',{},'Leu até '+x.ate):null)),
 !x.txt?null:cobre?h('button',{class:'veu',onclick:()=>{veusFora.add(k);redesenha()}},'Pode ter spoiler. Toque para ler'):h('p',{class:'disse'},'“'+x.txt+'”')]}
function cartaoConto(y,semQuem){const{v,x}=y,meu=v.u===loja.uid;return h('article',{class:'feito conto'},semQuem?null:h('button',{class:'quemfez',onclick:()=>abreGente(v.u)},bolaDe(v),h('span',{},h('b',{},v.nome),' contou o que está achando')),corpoConto(v.u+x.em,x,meu),
 meu?h('div',{class:'mini'},duasVezes('Apagar','Apagar mesmo?',()=>mudaMostra({contos:meusContos().filter(c=>c.em!==x.em)}))):h('div',{class:'gestos'},botaoReage(v,x)))}
function contoFora([k,x]){const meu=x.de===loja.uid;return h('article',{class:'feito conto'},h('button',{class:'quemfez',onclick:()=>abreGente(meu?x.para:x.de)},bolaDe(meu?{av:x.pa}:x),h('span',{},meu?['Você contou para ',h('b',{},x.pn||'Leitor')]:[h('b',{},x.nome),' contou para você'],' · '+quando(x.em))),corpoConto(k,{...x,i:x.livro,a:acha(x.livro)?.a||''},meu),
 h('div',{class:'mini'},duasVezes('Apagar','Some para os dois. Apagar?',()=>tenta(()=>nuvem.lote([['tira','postal/'+k]])))))}
let quantosContos=12;
const fContos=()=>{const l=contosFora();return[h('h1',{},'Recados'),h('p',{class:'fraco'},'O que você e quem você segue contaram um ao outro.'),l.length?h('div',{class:'folha-dia'},l.slice(0,quantosContos).map(contoFora)):h('p',{},'Nenhum recado agora.'),l.length>quantosContos?h('button',{onclick:()=>{quantosContos+=12;desenhaFolha()}},'Ver mais'):null]};
// Do perfil de alguém: primeiro o livro, depois o postal.
function fPostalPara(u){let ate=8,ult='';const nome=gente.v[u]?.nome||gente.vou[u]?.pn||'Leitor',fora=!loja.pares.some(p=>p.uid===u),l=osLidos(eu).filter(b=>fora&&u?!(chavePostal(u,b.id)in gente.postei):acha(b.id)),box=h('div',{class:'col'}),pinta=(k=ult)=>{if(k!==ult){ult=k;ate=8}const ac=l.filter(b=>!k||cru(b.t+' '+b.a+' '+(b.p||'')).includes(k));box.replaceChildren(...ac.slice(0,ate).map(b=>h('button',{class:'livrinho','data-livro':b.id,onclick:()=>{volta();setTimeout(()=>abre(()=>fPostal(acha(b.id)||b,u),true),80)}},capa(b,false),h('span',{},h('b',{},b.t),h('small',{},b.a)))),...ac.length?verMais(box,ac.length-ate,ate,()=>{ate+=12;pinta()}):[h('p',{},'Nenhum livro com esse nome.')])};pinta('');
 return[h('h1',{},u?'Postal para '+nome:'Mandar postal'),l.length?[h('p',{},'De qual livro que você leu?'),l.length>8?h('input',{type:'search',placeholder:'Buscar livro','aria-label':'Buscar livro',oninput:e=>pinta(cru(e.target.value))}):null,box]:h('p',{},osLidos(eu).length?'Você já mandou postal de todos os livros que leu.':'O postal sai de um livro que você terminou. Ainda não há nenhum marcado.')]}
/* ---------- telas ---------- */
let abaNovas='todos',buscaGente='',soSigo=false;
/* O alto da aba Eu: quem eu sou para os outros, com as contagens e a porta do perfil. */
const mutuo=u=>{const v=gente.vou[u]?.ok,s=gente.vem[u]?.ok;return v&&s?'Vocês se seguem':s?'Segue você':''},seSegue=u=>mutuo(u)==='Vocês se seguem'?'. Vocês já se seguem':'';
function cartaoMeuPerfil(){const on=meuMostra().on,ped=pedidosSeguir().length,bio=String(gente.cfg?.bio||'');return h('section',{class:'missao',id:'eusou'},
 h('div',{class:'oi'},botaoSino(),h('button',{class:'troca','aria-label':'Trocar meu avatar',onclick:()=>abre(fAvatar)},bola(eu),h('span',{},'Trocar')),h('div',{},h('h1',{},NOME[eu]),bio?h('p',{class:'bio'},bio):null)),
 h('div',{class:'mini'},h('button',{id:'eu-seguidores',onclick:()=>abre(fSeguidores)},contaGente(meusSeguidores().length,'seguidor','seguidores')),h('button',{id:'eu-seguindo',onclick:()=>abre(fSeguindo)},quemSigo().length+' seguindo'),bio?null:h('button',{onclick:()=>abre(fMinhaBio)},'✎ Escrever bio')),
 ped?h('button',{class:'forte',onclick:()=>abre(fSeguidores)},ped===1?'1 pedido para seguir você':ped+' pedidos para seguir você'):null,
 on&&!mostroAlgo()?[h('p',{class:'fraco'},'Só seu apelido e avatar aparecem.'),h('button',{class:'forte',id:'abre-eu',onclick:abrePerfil},'Mostrar minhas leituras')]:null,
 on?h('div',{class:'par'},h('button',{class:mostroAlgo()?'forte':'',id:'verperfil',onclick:()=>abreGente(loja.uid)},'Ver meu perfil'),h('button',{id:'oquemostro',css:{background:'var(--claro)'},onclick:()=>abre(fMostra)},'O que eu mostro')):[h('p',{class:'fraco'},'Seu perfil está fechado: ninguém vê suas leituras.'),h('button',{class:'forte',id:'oquemostro',onclick:abrePerfil},'Abrir meu perfil')])}
// Só o que a outra pessoa fez no que lemos juntos. O resto das leituras dela está no feed e no perfil.
const daConjunta=()=>loja.par?novidades().filter(x=>{if(x.q===eu)return false;const[c,...r]=x.k.split('--');if(['comentarios','postais'].includes(c))return true;if(c==='lendo')return r[0]==='juntas';if(c==='listas')return T.listas[r[0]]?.de==='juntas';
 const id=c==='impressoes'?T.impressoes[r[0]]?.livro:['marcas','rotas','avaliacoes','progresso'].includes(c)?r.slice(0,-1).join('--'):'';return!!id&&(naDupla(id)||emDupla(id))}):[];
const abasNovas=()=>gente.ligado?h('div',{class:'abas donos',role:'group','aria-label':'O que ver no feed'},[['todos','Geral'],['comigo','Leitura conjunta']].map(([k,t])=>h('button',{'aria-pressed':String(abaNovas===k),onclick:()=>{abaNovas=k;telaNovas();$('v-novas').scrollTop=0}},t))):null;
const estadoSeguir=u=>gente.vou[u]?.ok?'Seguindo':gente.vou[u]?'Pedido enviado':'';
function cartaoFeito(y,semQuem){if(y.x.c)return cartaoConto(y,semQuem);const v=y.v,x=y.x,{b,p,nome,band}=paradaDe(x),li=b&&lido(b.id,eu);
 return h('article',{class:'feito'},semQuem?null:h('button',{class:'quemfez',onclick:()=>abreGente(v.u)},bolaDe(v),h('span',{},h('b',{},v.nome),x.l?x.pc>0?[' está lendo · ',h('b',{},x.pc+'%')]:' começou a ler':p?[' '+(x.f?'carimbou':x.n?'avaliou um livro:':'escreveu sobre um livro:')+' ',h('b',{},nome),' '+band]:x.f?' terminou':' avaliou')),
 h('div',{class:'oque'},h(b?'button':'div',{class:'livrinho',onclick:b?()=>abreLivro(b.id):null},capa(livroDela(x),false),h('span',{},h('b',{},x.t),h('small',{},x.a),x.n?h('span',{class:'notinha',role:'img','aria-label':x.n+' de 5 estrelas'},est(x.n)):null)),
 v.u===loja.uid?null:h('div',{class:'gestos'},botaoReage(v,x),!b||li?null:botaoQuero(b))),x.txt?h('p',{class:'disse'},'“'+(x.txt.length>140?x.txt.slice(0,140).trim()+'…':x.txt)+'”'):null)}
// Muitas paradas da mesma pessoa no mesmo dia viram uma postagem só.
function cartaoVarias(v,l){const ps=[...new Set(l.map(y=>paradaDe(y.x).p).filter(Boolean))];return h('article',{class:'feito'},h('button',{class:'quemfez',onclick:()=>abreGente(v.u)},bolaDe(v),h('span',{},h('b',{},v.nome),ps.length>1?[' carimbou ',h('b',{},nPaises(ps.length)),' '+ps.slice(0,5).map(p=>BANDEIRA[p]||'').join(' ')]:[' terminou ',h('b',{},l.length+' livros'),ps[0]?' '+(BANDEIRA[ps[0]]||''):''])),
 h('div',{class:'fileirinha rolo'},l.map(y=>capa(livroDela(y.x),!!acha(y.x.i)))))}
function porDia(l){const dias=new Map();for(const y of l){const d=quando(y.em);dias.has(d)||dias.set(d,[]);dias.get(d).push(y)}
 return[...dias].map(([d,ys])=>{const feitas=new Set(),sug=ys.filter(y=>y.x.s),so=y=>!y.x.s&&!y.x.c&&!y.x.l&&!y.x.n&&!y.x.txt;return[h('h2',{class:'dia'},d[0].toUpperCase()+d.slice(1)),h('div',{class:'folha-dia'},ys.map(y=>{if(y.x.s)return sug.length<3?cartaoSugerido(y):y===sug[0]?cartaoSugeridos(sug):null;const g=so(y)?ys.filter(z=>z.v.u===y.v.u&&so(z)):[];if(g.length<3)return cartaoFeito(y);if(feitas.has(y.v.u))return null;feitas.add(y.v.u);return cartaoVarias(y.v,g)}))]})}
// Quem tem algum laço comigo é achado mesmo sem ter aberto o perfil: o apelido já veio com o pedido, o convite ou a leitura junta.
function conheco(u){const v=vitrineDe(u);if(v)return v;const p=loja.pares.find(x=>x.uid===u&&x.nome!=='…'),s=gente.vem[u],e=gente.vou[u];return u===loja.uid||!p&&!(s&&!s.nao)&&!e?null:{u,nome:p?.nome||s?.nome||e?.pn||'Leitor',av:p?.av||s?.av||e?.pa||'',sem:1}}
const meusLacos=()=>[...new Set([...loja.pares.map(p=>p.uid),...Object.keys(gente.vou),...Object.keys(gente.vem)])].map(conheco).filter(Boolean);
// Vale o começo de qualquer parte do apelido.
const bateNome=(n,k)=>(' '+cru(n)).includes(' '+k);
const semDeVolta=()=>meusSeguidores().filter(x=>!gente.vou[x.de]?.ok).sort((a,b)=>(b.em2||b.em)-(a.em2||a.em)).map(x=>conheco(x.de)).filter(Boolean);
const linhaGente=v=>h('button',{class:'pessoa',onclick:()=>abreGente(v.u)},bolaDe(v),h('span',{},h('b',{},v.nome),h('small',{},[mutuo(v.u)||estadoSeguir(v.u),v.sem?'Ainda não abriu o perfil':!v.aberto?'🔒 Perfil fechado':v.lendo1?(BANDEIRA[v.lp]?'Agora: '+BANDEIRA[v.lp]+' '+v.lp+', com “':'Lendo “')+v.lendo1+'”':v.nl!=null?v.nl+(v.nl===1?' livro lido':' livros lidos'):''].filter(Boolean).join(' · '))),h('i',{'aria-hidden':'true'},'›'));
let achadas=null,vezBusca=0,tBusca=0;
// A busca vai ao banco: acha também quem ainda não foi carregado.
function buscaPessoa(t,pinta){buscaGente=t;clearTimeout(tBusca);const k=cru(t),vez=++vezBusca;achadas=null;pinta();if(k.length<2)return;tBusca=setTimeout(async()=>{let l;try{const o=await nuvem.procura('vitrine','busca',k,10);delete o[loja.uid];Object.assign(gente.v,o);l=Object.keys(o)}catch(e){l='erro'}if(vez===vezBusca){achadas=l;pinta()}},350)}
const fOutros=()=>{const l=gente.ordem.filter(u=>u!==loja.uid&&!gente.vou[u]?.ok).map(vitrineDe).filter(Boolean);return[h('h1',{},'Conhecer pessoas'),l.length?l.map(linhaGente):h('p',{},'Você já segue todo mundo que apareceu até agora.'),gente.fim?null:h('button',{onclick:()=>maisGente().catch(()=>avisa('Não consegui abrir. Confira a internet.')).then(()=>loja.avisar('gente'))},'Ver mais')]};
function telaGente(){abreFeed();const g=meuMostra(),ped=pedidosSeguir().length,todas=carregadas(),sigo=quemSigo(),volta_=semDeVolta(),outros=todas.filter(v=>!gente.vou[v.u]?.ok&&!gente.vem[v.u]?.ok),box=h('div',{class:'col',id:'lista-gente','aria-live':'polite'}),pinta=()=>{const k=cru(buscaGente),l=k.length<2?[]:[...new Map([...meusLacos(),...Object.keys(gente.v).filter(u=>u!==loja.uid).map(vitrineDe).filter(Boolean)].filter(v=>bateNome(v.nome,k)).concat(Array.isArray(achadas)?achadas.map(vitrineDe).filter(Boolean):[]).map(v=>[v.u,v])).values()];box.replaceChildren(...k.length<2?[]:[...l.map(linhaGente),...achadas==='erro'?[h('p',{},'Não consegui buscar. Confira a internet.')]:!achadas?[h('p',{},'Buscando…')]:l.length?[]:[h('p',{},'Ninguém com esse apelido. Quem ainda não abriu o perfil não aparece na busca.')]])},
 campo=h('input',{type:'search',id:'busca-gente',placeholder:'Buscar pelo apelido','aria-label':'Buscar pessoa pelo apelido',value:buscaGente,oninput:e=>buscaPessoa(e.target.value,pinta)}),tudo=[...feitos(),...meusFeitos(),...sugeridos()].sort((a,b)=>b.em-a.em),fez=tudo.slice(0,gente.mostra),resta=tudo.length>fez.length||!acabou();pinta();
 return[ped?h('button',{class:'forte',id:'pedidos',onclick:()=>abre(fSeguidores)},ped===1?'1 pedido para seguir você':ped+' pedidos para seguir você'):null,
 g.on?recebidas().length?h('div',{class:'chips'},h('button',{class:'chip',id:'recebidas',onclick:()=>abre(fRecebidas)},'🙂 Reações ('+recebidas().length+')')):null:h('section',{id:'convite-gente'},h('p',{},h('b',{},'Seu perfil está fechado'),h('br'),'Ninguém acha você nem vê suas leituras.'),h('button',{class:'forte',id:'abre-feed',onclick:abrePerfil},'Abrir')),
 g.on&&!g.lidos&&!g.notas&&!g.resenhas&&!guarda.ler('volta-nada-'+loja.uid)?h('section',{id:'mostro-nada'},h('p',{},h('b',{},'Suas leituras estão fechadas'),h('br'),'Só seu apelido e avatar aparecem.'),h('div',{class:'dois'},h('button',{class:'forte',onclick:abrePerfil},'Mostrar'),h('button',{class:'lapis',onclick:()=>{guarda.pôr('volta-nada-'+loja.uid,'1');telaNovas()}},'Deixar assim'))):null,
 h('div',{class:'chips'},podePostal()||todosPostais().length?h('button',{class:'chip',id:'postais-feed',onclick:()=>abreCaixa()},'💌 Postais'):null,contosFora().length?h('button',{class:'chip',id:'recados-fora',onclick:()=>{quantosContos=12;abre(fContos)}},'💬 Recados ('+contosFora().length+')'):null),
 campo,box,sigo.length?[h('div',{class:'cabeca'},h('h2',{},'Você segue'),h('button',{class:'lapis',onclick:()=>abre(fSeguindo)},'Ver lista')),h('div',{class:'fileira rolo',id:'rostos-sigo',role:'group','aria-label':'Você segue'},sigo.map(u=>{const v=vitrineDe(u)||{u,nome:gente.vou[u].pn||'Leitor',av:gente.vou[u].pa||''};return h('button',{class:'rosto-gente',onclick:()=>abreGente(u)},bolaDe(v),h('span',{},v.nome),BANDEIRA[v.lp]?h('small',{role:'img','aria-label':'Agora: '+v.lp},BANDEIRA[v.lp]):null)}))]:null,
 volta_.length?[h('div',{class:'cabeca'},h('h2',{},'Seguem você'),h('button',{class:'lapis',onclick:()=>abre(fSeguidores)},'Ver lista')),h('div',{class:'fileira rolo',id:'rostos-seguem',role:'group','aria-label':'Seguem você'},volta_.map(v=>h('button',{class:'rosto-gente',onclick:()=>abreGente(v.u)},bolaDe(v),h('span',{},v.nome))))]:null,
 outros.length?[h('div',{class:'cabeca'},h('h2',{},'Conhecer pessoas'),h('button',{class:'lapis',id:'mais-pessoas',onclick:()=>abre(fOutros)},'Ver lista')),h('div',{class:'fileira rolo',id:'rostos-outros',role:'group','aria-label':'Pessoas que você não segue'},outros.map(v=>h('button',{class:'rosto-gente',onclick:()=>abreGente(v.u)},bolaDe(v),h('span',{},v.nome),!v.aberto?h('small',{role:'img','aria-label':'Perfil fechado'},'🔒'):BANDEIRA[v.lp]?h('small',{role:'img','aria-label':'Agora: '+v.lp},BANDEIRA[v.lp]):null)))]:null,
 todas.length||soSigo?h('div',{class:'chips',role:'group','aria-label':'Filtrar'},[[false,'Todos'],[true,'Quem eu sigo']].map(([k,t])=>h('button',{class:'chip','aria-pressed':String(soSigo===k),onclick:()=>{soSigo=k;gente.mostra=15;telaNovas()}},t))):null,
 h('div',{class:'col'},fez.length?porDia(fez):gente.indo?null:h('p',{},gente.erro?'Não consegui abrir. Confira a internet.':soSigo?quemSigo().length?'Nada novo de quem você segue.':'Você ainda não segue ninguém.':!todas.length?'Ninguém apareceu por aqui ainda.':'Nada novo por enquanto.'),
  gente.indo?h('p',{role:'status'},'Carregando…'):resta||gente.erro?h('button',{id:'mais-gente',onclick:()=>trazGente(true)},gente.erro?'Tentar de novo':'Ver mais'):null)]}
const abreGente=u=>{abre(()=>fGente(u));if(u===loja.uid)return;Promise.all([pegaResumo(u),nuvem.ler('vitrine/'+u+'/so/todos').then(x=>{gente.cheia[u]=x||{}},()=>{gente.cheia[u]||={}}),pegaSo(u)]).then(()=>loja.avisar('gente'))};
const gradeLivros=(l,v,onde)=>h('div',{class:'grade'},l.map(x=>{const o=paradaDe(x);return h('div',{class:'volume'},h('div',{class:'comgesto'},capa(livroDela(x),!!acha(x.i)),botaoReage(v,x)),onde?h('small',{},(o.p?o.band+' '+o.p:'')+(x.pc?' '+x.pc+'%':'')):null)}));
// Os carimbos da pessoa, iguais aos do meu Passaporte, e o que a viagem dela tem a ver com a minha.
function carimbosDe(v){const l=v.pais,vejo=todosPais===v.u?l:l.slice(0,6);return[miniMapa('prima',v).el,h('div',{class:'folhinha solta'},vejo.map((i,k)=>h('button',{class:'selo s'+k%4,css:{'--k':CORES[k%CORES.length],'--r':[-6,4,3,-4,5,-3][k%6]+'deg'},onclick:()=>abrePais(i)},h('i',{'aria-hidden':'true'},BANDEIRA[NOMEPAIS[i]]||'★'),h('b',{},NOMEPAIS[i])))),l.length>vejo.length?h('button',{class:'lapis',onclick:()=>{todosPais=v.u;desenhaFolha()}},'Ver mais'):null]}
function rotasCruzadas(v){const comum=v.pais.filter(i=>visitou(i,eu)),nova=v.pais.filter(i=>!visitou(i,eu));return h('section',{class:'missao',id:'cruzam'},h('h2',{},'Em comum'),h('p',{},comum.length?'Vocês dois já leram '+(comum.length===1?'livros de '+NOMEPAIS[comum[0]]:'livros de '+nPaises(comum.length))+'.':'Vocês ainda não leram livros do mesmo país.'),
 nova.length?[h('p',{},v.nome+' já leu, e você ainda não:'),h('div',{class:'chips'},nova.slice(0,6).map(i=>h('button',{class:'chip',onclick:()=>abrePais(i)},(BANDEIRA[NOMEPAIS[i]]||'')+' '+NOMEPAIS[i])))]:null)}
let todosPais='';
const contaGente=(n,um,mais)=>n==null?null:n+' '+(n===1?um:mais);
const botaoPostais=u=>{const n=postaisDe(u).length;return n?h('button',{id:'postaiscom',onclick:()=>abreCaixa(u)},'Nossos postais ('+n+')'):null};
function fGente(u){const meu=u===loja.uid,v=vitrineDe(u);if(!v){const x=conheco(u),sigo=gente.vou[u]?.ok;return x?[h('div',{class:'cartao passe prima'},bolaDe(x),h('div',{},h('h1',{},x.nome),h('p',{},[mutuo(u),'Ainda não abriu o perfil'].filter(Boolean).join(' · ')))),h('div',{class:'mini'},gente.postOk&&(sigo||loja.pares.some(p=>p.uid===u))?h('button',{id:'mandapostal',onclick:()=>abre(()=>fPostalPara(u))},'💌 Mandar postal'):null,botaoPostais(u)),sigo?null:h('p',{class:'fraco'},'Para seguir de volta, espere '+x.nome+' abrir o perfil.'),h('button',{class:'forte',id:'ensina',onclick:ensinaAbrir},'Mandar link para abrir o perfil')]:h('p',{},meu||gente.cheia[u]?'Este perfil não aparece por aqui.':'Abrindo…')}const e=gente.vou[u],meuPar=loja.pares.some(p=>p.uid===u),faz=(f,...a)=>async ev=>{const b=ev.currentTarget;b.disabled=true;await f(...a);if(b.isConnected)b.disabled=false};
 return[h('div',{class:'cartao passe '+(meu?'eu':'prima')},bolaDe(v),h('div',{},h('h1',{},v.nome),h('p',{},[v.pais?.length?nPaises(v.pais.length):'',meuPar?'Lê com você':'',meu?'':mutuo(u)].filter(Boolean).join(' · ')||null)),v.aberto?botaoReage(v,VIAGEM):null),
 v.bio?h('p',{class:'bio'},v.bio):null,
 h('div',{class:'mini'},meu?[h('button',{id:'seguidores2',onclick:()=>abre(fSeguidores)},contaGente(meusSeguidores().length,'seguidor','seguidores')),h('button',{id:'seguindo',onclick:()=>abre(fSeguindo)},quemSigo().length+' seguindo'),h('button',{id:'bio',onclick:()=>abre(fMinhaBio)},'✎ Bio'),h('button',{onclick:()=>abre(fMostra)},'👀 O que mostro')]:[
  e?.ok?duasVezes('✓ Seguindo','Deixar de seguir?',()=>deixaSeguir(u)):e?e.nao?h('span',{},'Pedido enviado'):duasVezes('Pedido enviado','Cancelar o pedido?',()=>deixaSeguir(u)):h('button',{class:'forte',id:'seguir',onclick:faz(pedeSeguir,u,v)},leComigo(u)?'Seguir':'Pedir para seguir'),
  gente.postOk&&(e?.ok||meuPar)?h('button',{id:'mandapostal',onclick:()=>abre(()=>fPostalPara(u))},'💌 Mandar postal'):null,
  botaoPostais(u),
  v.nsr==null?null:h('span',{},contaGente(v.nsr,'seguidor','seguidores')),v.nsg==null?null:h('span',{},v.nsg+' seguindo')]),
 meu?h('div',{class:'mini vendo',role:'group','aria-label':'Vendo como'},h('span',{},'Vendo como:'),[['todos','Todos'],['seguem','Seguidores']].map(([k,n])=>h('button',{'aria-pressed':String(olhar===k),onclick:()=>{olhar=k;desenhaFolha()}},n))):null,
 !meu&&!gente.cheia[u]?h('p',{role:'status'},'Abrindo…'):!v.aberto&&!(meu&&olhar==='seguem'&&v.mais)?[h('p',{class:'fechado'},h('span',{'aria-hidden':'true'},'🔒 '),v.mais&&!e?.ok?(meu?'Você':v.nome)+' só mostra as leituras para seguidores.':meu?'Suas leituras estão fechadas.':v.nome+' ainda não mostra as leituras.'),v.mais&&!e?.ok?null:meu?h('button',{class:'forte',onclick:abrePerfil},'Mostrar minhas leituras'):h('button',{id:'ensina',onclick:ensinaAbrir},'Mandar link para mostrar as leituras')]:v.mais&&!e?.ok&&!meu?h('p',{class:'fraco'},'Seguidores veem mais.'):null,
 ...abasDela(v)]}
function fSeguindo(){const l=Object.values(gente.vou).sort((a,b)=>b.em-a.em);return[h('h1',{},'Seguindo'),h('p',{class:'fraco'},'Quem lê com você, ou entrou por convite, já aparece aqui.'),l.length?l.map(x=>h('div',{class:'pedido-gente linha'},h('button',{class:'quemfez',onclick:()=>abreGente(x.para)},bolaDe({nome:gente.v[x.para]?.nome||x.pn||'…',av:gente.v[x.para]?.av||x.pa||''}),h('span',{},h('b',{},gente.v[x.para]?.nome||x.pn||'Leitor'))),h('div',{class:'mini'},x.ok?duasVezes('✓ Seguindo','Deixar de seguir?',()=>deixaSeguir(x.para)):h('span',{},'Pedido enviado')))):h('p',{},'Você ainda não segue ninguém.')]}
function fMinhaBio(){const c=h('small',{class:'fraco','aria-live':'polite'}),i=h('textarea',{id:'bio-txt',rows:3,maxlength:'150','aria-label':'Sua bio',placeholder:'O que você gosta de ler?',oninput:()=>conta()},gente.cfg?.bio||''),conta=()=>c.textContent=i.value.length+' de 150';conta();
 return[h('h1',{},'Sua bio'),i,c,h('p',{class:'fraco'},(menor()?'Só seus seguidores veem.':'Todos que usam o app veem.')+' Deixe em branco para não ter bio.'),h('button',{class:'forte salva',onclick:async e=>{const b=e.currentTarget;b.disabled=true;if(await mudaMostra({bio:i.value.trim().replace(/\s+/g,' ')}))volta();else b.disabled=false}},'Salvar')]}
// Leituras vem primeiro: é o que se vem ver. A aba de viagem só existe se a pessoa mostra os países.
let abaDela='livros',abaDeQuem='',quantosConta=2;
function abasDela(v){const u=v.u,ls=v.lidos||[],ns=v.notas||[],ld=v.lendo||[],resto=(l,n,k)=>l.length>n?h('button',{class:'lapis','data-tudo':k,'aria-label':'Ver mais: '+({lendo:'lendo agora',notas:'avaliações',lidos:'livros lidos'})[k],onclick:()=>{quantosDela=12;ordemDela='novos';abre(()=>fTudoDela(u,k))}},'Ver mais'):null,titulo=(t,l,n,k)=>h('div',{class:'cabeca'},h('h2',{},t),resto(l,n,k)),ct=v.contos||[],temLivros=!!(ld.length||ns.length||ls.length||ct.length),temPais=!!v.pais?.length;if(abaDeQuem!==u){abaDeQuem=u;abaDela='livros';quantosConta=2}const aba=!temLivros?'pais':!temPais?'livros':abaDela;
 return[temLivros&&temPais?h('div',{class:'abas donos',id:'abas-dela',role:'group','aria-label':'Perfil de '+v.nome},[['livros','Leituras'],['pais','Países']].map(([k,t])=>h('button',{'aria-pressed':String(aba===k),onclick:()=>{abaDela=k;desenhaFolha()}},t))):null,
 ...aba==='pais'?temPais?[carimbosDe(v),u===loja.uid?null:rotasCruzadas(v)]:[]:[
 ld.length?[titulo('Lendo agora',ld,3,'lendo'),gradeLivros(ld.slice(0,3),v,true)]:null,
 ct.length?[h('h2',{},'Contou'),h('div',{class:'folha-dia'},ct.slice(0,quantosConta).map(x=>cartaoConto({x,em:x.em,v},true))),ct.length>quantosConta?h('button',{class:'lapis',onclick:()=>{quantosConta=20;desenhaFolha()}},'Ver mais'):null]:null,
 // Na primeira página, as resenhas passam na frente.
 ns.length?[titulo('Avaliações',ns,2,'notas'),h('div',{class:'folha-dia'},[...ns].sort((a,b)=>!!b.txt-!!a.txt).slice(0,2).map(x=>cartaoFeito({x,em:x.em,v},true)))]:null,
 ls.length?[titulo(ls.length===1?'1 livro lido':ls.length+' livros lidos',ls,3,'lidos'),gradeLivros(ls.slice(0,3),v)]:null]]}
/* A lista inteira fica numa página à parte, de 12 em 12, por data ou por país. */
let quantosDela=12,ordemDela='novos';
function fTudoDela(u,k){const v=vitrineDe(u),l=v?.[k]||[];if(!l.length)return h('p',{},'Não há nada aqui agora.');const pais=x=>paradaDe(x).p||'Sem país',por=ordemDela==='pais'?[...l].sort((a,b)=>abc(pais(a),pais(b))):ordemDela==='nota'?[...l].sort((a,b)=>(b.n||0)-(a.n||0)):l,vejo=por.slice(0,quantosDela),
  pinta=xs=>k==='notas'?h('div',{class:'folha-dia'},xs.map(x=>cartaoFeito({x,em:x.em,v},true))):gradeLivros(xs,v,k==='lendo'),grupos=new Map();if(ordemDela==='pais')for(const x of vejo){const p=pais(x);grupos.has(p)||grupos.set(p,[]);grupos.get(p).push(x)}
 return[h('h1',{},{lendo:'Lendo agora',notas:'Avaliações',lidos:'Livros lidos'}[k]),h('p',{class:'dequem'},bolaDe(v),v.nome+' · '+l.length+(l.length===1?' livro':' livros')),
 h('div',{class:'chips',role:'group','aria-label':'Ordem'},[['novos','Recentes'],k==='notas'&&l.some(x=>x.n)?['nota','Mais estrelas']:null,['pais','Por país']].filter(Boolean).map(([o,n])=>h('button',{class:'chip','aria-pressed':String(ordemDela===o),onclick:()=>{ordemDela=o;quantosDela=12;desenhaFolha()}},n))),
 ordemDela==='pais'?[...grupos].map(([p,xs])=>[h('h2',{class:'dia'},(BANDEIRA[p]||'')+' '+p),pinta(xs)]):pinta(vejo),l.length>vejo.length?h('button',{onclick:()=>{quantosDela+=12;desenhaFolha()}},'Ver mais'):null]}
/* O que eu mostro: uma linha por assunto, três escolhas. Salva na hora. */
function fMostra(){const g=meuMostra(),jovem=menor(),n=meusSeguidores().length,p=pedidosSeguir().length;
 if(!g.on){let feito=false;return fAbre(feito,()=>{})}
 return[h('h1',{},'O que eu mostro'),h('p',{},'Salva sozinho. Já segue você quem lê com você, quem convidou você e quem você convidou. Outras pessoas, só se você aceitar.'),
 MOSTRA.map(([k,e,t])=>h('fieldset',{class:'mostra'},h('legend',{},h('span',{'aria-hidden':'true'},e+' '),t),h('div',{class:'abas'},PARAQUEM.filter(([q])=>!jovem||q!=='todos').map(([q,n])=>h('button',{'data-mostra':k+'-'+(q||'nada'),'aria-pressed':String(g[k]===q),onclick:()=>g[k]!==q&&mudaMostra({[k]:q})},n))))),
 g.resenhas?h('p',{class:'fraco'},'Só vão as resenhas que você publicou na ficha do livro.'):null,jovem?h('p',{class:'fraco'},'Para menores de 18 anos, as leituras só aparecem para seguidores.'):null,
 h('div',{class:'mini'},h('button',{id:'comoveem',onclick:()=>abreGente(loja.uid)},'👀 Meu perfil'),h('button',{onclick:()=>abre(fMinhaBio)},'✎ Bio'),h('button',{id:'seguidores',onclick:()=>abre(fSeguidores)},'Seguidores ('+n+(p?', '+p+(p===1?' pedido':' pedidos'):'')+')'),h('button',{onclick:()=>abre(fSeguindo)},'Seguindo ('+quemSigo().length+')')),
 h('label',{class:'chave'},h('input',{type:'checkbox',id:'avisa-gente',checked:!!g.avisa,onchange:e=>mudaMostra({avisa:e.target.checked?Date.now():0})}),h('span',{},h('b',{},'Pôr no sininho quando quem eu sigo terminar um livro'))),
 duasVezes('Fechar meu perfil','Seus seguidores também saem. Sair mesmo?',()=>mudaMostra({on:false}))]}
let olhar='todos';
function fSeguidores(){const p=pedidosSeguir(),s=meusSeguidores(),nao=Object.values(gente.vem).filter(x=>x.nao),quem=x=>[bolaDe(x),h('b',{},gente.v[x.de]?.nome||x.nome)],faz=(f,...a)=>async e=>{const b=e.currentTarget;b.disabled=true;await f(...a);if(b.isConnected)b.disabled=false};
 return[h('h1',{},'Meus seguidores'),p.length?[h('h2',{},'Pedidos'),p.map(x=>h('div',{class:'pedido-gente'},h('p',{},quem(x)),h('div',{class:'par'},h('button',{class:'forte',onclick:faz(respondeSeguir,x.de,true)},'Aceitar'),h('button',{onclick:faz(respondeSeguir,x.de,false)},'Recusar')))),h('p',{class:'fraco'},'Quem você recusar não é avisado.')]:null,
 s.length?[p.length?h('h2',{},'Já seguem'):null,s.map(x=>h('div',{class:'pedido-gente linha'},h('button',{class:'quemfez',onclick:()=>abreGente(x.de)},bolaDe(conheco(x.de)||x),h('span',{},h('b',{},gente.v[x.de]?.nome||x.nome))),duasVezes('Remover','Remover mesmo?',()=>tiraSeguidor(x.de))))]:p.length?null:h('p',{},'Ninguém segue você ainda.'),
 nao.length?h('details',{},h('summary',{},'Recusados ('+nao.length+')'),nao.map(x=>h('div',{class:'pedido-gente'},h('p',{},quem(x)),h('button',{onclick:faz(tiraSeguidor,x.de,true)},'Deixar pedir de novo')))):null]}
/* ---------- sino ---------- */
function avisosGente(geral){if(!gente.ligado)return;for(const x of pedidosSeguir())geral('sg-'+x.de+x.em,x.em,x.nome,'quer seguir você',()=>abre(fSeguidores),x);
 for(const[u,x]of Object.entries(gente.vou))if(x.ok&&x.em2)geral('sa-'+u+x.em,x.em2||x.em,gente.v[u]?.nome||x.pn||'Alguém','aceitou seu pedido para seguir',()=>abreGente(u),{av:gente.v[u]?.av||x.pa||''});
 for(const[k,x]of Object.entries(gente.acenos))geral('ac-'+k,x.em,x.nome,oQueReagiu(x),()=>abreGente(x.de),x);
 for(const[k,x]of Object.entries(gente.post))if(podeVer({i:x.livro,x:x.x}))geral('po-'+k+x.em,x.em,x.nome,x.tp==='c'?falouDe(x)+'“'+x.t+'”':'mandou um postal de “'+x.t+'”',()=>x.tp==='c'?abre(()=>[h('h2',{},'Recado'),gente.post[k]?contoFora([k,gente.post[k]]):h('p',{},'Este recado foi apagado.')]):abre(()=>fUmPostal(k)),x);
 const desde=meuMostra().avisa;if(desde)for(const u in gente.vou)if(gente.vou[u].ok){const v=vitrineDe(u);if(v)for(const y of feitosDe(v))if(y.x.f&&y.em>desde)geral('st-'+u+y.x.i,y.em,v.nome,(paradaDe(y.x).p?'carimbou '+paradaDe(y.x).p+' com “':'terminou “')+y.x.t+'”',()=>abreGente(u),v)}}
