/* ---------- gente: perfis públicos, seguir e o feed "Todo mundo" ----------
   Ninguém lê os registros de ninguém por aqui. Cada pessoa publica uma cópia só do que escolheu mostrar:
   vitrine/UID é para todo mundo do app; vitrine/UID/so/seguem é para quem ela aceitou como seguidor. */
const MOSTRA=[['lendo','📖','Lendo agora'],['lidos','✅','Livros que terminei'],['notas','⭐','Notas e avaliações'],['pais','🌍','Países que visitei']],PARAQUEM=[['','Ninguém'],['seguem','Seguidores'],['todos','Todos']];
const gente={ligado:false,cfg:null,certo:false,v:{},ok:false,so:{},fiosSo:{},vou:{},vem:{},fio:null};
const meuMostra=()=>{const g=gente.cfg||{},r={on:g.on===true,avisa:g.avisa||0};for(const[k]of MOSTRA)r[k]=menor()&&g[k]==='todos'?'seguem':g[k]||'';return r};
function comecaGente(){const u=loja.uid,falhou=()=>{gente.ligado=false},muda=()=>{ligaSo();loja.avisar('gente')};
 nuvem.ouvirUm('pessoas/'+u+'/privado/vitrine',(x,cache)=>{gente.cfg=x;if(!cache)gente.certo=true;if(x?.avisa)ouveGente();publicaLogo();loja.avisar('gente')},()=>{});
 // Enquanto as regras novas não estiverem no Firebase, o servidor recusa e o app não mostra nada disto.
 nuvem.ouvir('segue',o=>{gente.vou=Object.fromEntries(Object.values(o).map(x=>[x.para,x]));gente.ligado=true;muda()},falhou,['de','==',u]);
 nuvem.ouvir('segue',o=>{gente.vem=Object.fromEntries(Object.values(o).map(x=>[x.de,x]));muda()},falhou,['para','==',u])}
function ouveGente(){if(gente.fio||!loja.v2)return;gente.fio=nuvem.ouvir('vitrine',o=>{gente.v=o;gente.ok=true;ligaSo();loja.avisar('gente')},()=>{gente.fio=null})}
// O que só seguidores veem: acompanho o de cada pessoa que me aceitou.
function ligaSo(){for(const u in gente.fiosSo)if(!gente.vou[u]?.ok){gente.fiosSo[u]();delete gente.fiosSo[u];delete gente.so[u]}if(!gente.fio)return;
 for(const u in gente.vou)if(gente.vou[u].ok&&!gente.fiosSo[u])gente.fiosSo[u]=nuvem.ouvirUm('vitrine/'+u+'/so/seguem',x=>{gente.so[u]=x||{};loja.avisar('gente')},()=>{delete gente.fiosSo[u];delete gente.so[u]})}
/* ---------- o que eu publico ---------- */
function partesMinhas(){const f=b=>({i:b.id,t:String(b.t).slice(0,120),a:String(b.a).slice(0,120),p:b.p||'',...ehAdulto(b.id)?{x:1}:{}}),r={};
 r.lendo=emCurso().slice(0,30).map(b=>({...f(b),pc:Math.round(avanco(b.id,eu)),em:T.lendo[eu]?.em||0}));
 r.lidos=osLidos(eu).map(b=>{const m=T.marcas[b.id+'--'+eu];return{...f(b),em:m&&!m.vida?m.em||0:0}}).sort((x,y)=>y.em-x.em).slice(0,400);
 r.notas=B.filter(b=>nota(b.id,eu)?.n).map(b=>{const n=nota(b.id,eu);return{...f(b),n:n.n,pub:n.pub===true,txt:n.pub===true?String(n.txt||'').slice(0,600):'',em:n.em||0}}).sort((x,y)=>y.em-x.em).slice(0,150);
 r.pais=TODOS.filter(i=>visitou(i,eu));return r}
// Avaliação que a pessoa não publicou nunca vai para todo mundo; para quem segue, vão só as estrelas.
function montaVitrine(){const g=meuMostra(),m=partesMinhas(),base={nome:loja.eu.nome,av:loja.eu.av||''},todos={...base},seguem={...base};for(const[k]of MOSTRA){if(!g[k])continue;const l=k==='notas'?m[k].filter(x=>x.pub):m[k],semPub=y=>y.map(({pub,...x})=>x);
  if(g[k]==='todos'){todos[k]=k==='notas'?semPub(l):l;if(k==='notas'&&m[k].length>l.length)seguem[k]=semPub(m[k])}else seguem[k]=k==='notas'?semPub(m[k]):m[k]}
 todos.mais=MOSTRA.some(([k])=>k in seguem);return{todos,seguem}}
const chaveVitrine=()=>'volta-vitrine-'+loja.uid;let tVitrine=0;
const publicaLogo=(t=4000)=>{clearTimeout(tVitrine);tVitrine=setTimeout(()=>publicaVitrine().catch(()=>{}),t)};
async function publicaVitrine(forca){if(!loja.v2||!gente.ligado||!gente.certo||!gente.cfg?.on||!eu||!loja.eu||!loja.gostoChegou||!navigator.onLine||loja.chegou.size<COLECOES.length)return;
 const v=montaVitrine(),j=JSON.stringify(v);if(!forca&&guarda.ler(chaveVitrine())===j)return;const em=Date.now();
 await nuvem.lote([['põe','vitrine/'+loja.uid,{...v.todos,em}],['põe','vitrine/'+loja.uid+'/so/seguem',{...v.seguem,em}]]);guarda.pôr(chaveVitrine(),j)}
async function mudaMostra(x){const antes=gente.cfg,g={...gente.cfg,...x,em:Date.now()};gente.cfg=g;desenhaFolha();
 try{await nuvem.lote([['põe','pessoas/'+loja.uid+'/privado/vitrine',g]]);if(x.on===false){const l=[['tira','vitrine/'+loja.uid+'/so/seguem'],['tira','vitrine/'+loja.uid]];for(const u in gente.vem)l.push(['tira','segue/'+u+'_'+loja.uid]);await nuvem.lote(l);guarda.pôr(chaveVitrine(),'')}else if(!('avisa'in x))await publicaVitrine(true);return true}
 catch(e){gente.cfg=antes;desenhaFolha();avisa('Não salvou. Tente de novo.');return false}}
/* ---------- seguir ---------- */
const elo=(de,para)=>'segue/'+de+'_'+para;
async function tenta(f,falha='Não consegui. Confira a internet.'){try{await f();return true}catch(e){avisa(falha);return false}}
const pedeSeguir=(u,v)=>tenta(async()=>{await nuvem.lote([['põe',elo(loja.uid,u),{de:loja.uid,para:u,nome:loja.eu.nome,av:loja.eu.av||'',pn:v.nome,pa:v.av||'',ok:false,nao:false,em:Date.now()}]]);cutuca([u],'segue')});
const deixaSeguir=u=>tenta(()=>nuvem.lote([['tira',elo(loja.uid,u)]]));
const respondeSeguir=(u,ok)=>tenta(async()=>{await nuvem.lote([['muda',elo(u,loja.uid),{ok,nao:!ok,em2:Date.now()}]]);if(ok)cutuca([u],'seguiu')});
const tiraSeguidor=u=>tenta(()=>nuvem.lote([['tira',elo(u,loja.uid)]]));
const pedidosSeguir=()=>Object.values(gente.vem).filter(x=>!x.ok&&!x.nao),meusSeguidores=()=>Object.values(gente.vem).filter(x=>x.ok);
// Quem segue vê a parte de todos mais a de seguidores. Menor de idade não vê livro +18.
function vitrineDe(u){const a=gente.v[u];if(!a)return null;const b=gente.vou[u]?.ok?gente.so[u]||{}:{},r={u,nome:a.nome,av:a.av,mais:a.mais===true};for(const[k]of MOSTRA){const l=b[k]||a[k];if(Array.isArray(l))r[k]=k==='pais'?l:l.filter(x=>!(menor()&&(x.x||ehAdulto(x.i))))}return r}
const abertoAlgo=v=>MOSTRA.some(([k])=>k in v),livroDela=x=>acha(x.i)||{id:x.i,t:x.t,a:x.a,p:x.p||''};
// Terminar e dar nota ao mesmo livro vira uma novidade só.
function feitosDe(v){const m=new Map();for(const x of v.lidos||[])if(x.em)m.set(x.i,{x,em:x.em,t:'terminou'});for(const x of v.notas||[])if(x.em){const o=m.get(x.i);m.set(x.i,{x:{...o?.x,...x},em:o?o.em:x.em,t:o?'terminou':'avaliou'})}return[...m.values()].map(y=>({...y,v}))}
const outraGente=()=>Object.keys(gente.v).filter(u=>u!==loja.uid).map(vitrineDe).sort((a,b)=>a.nome.localeCompare(b.nome,'pt'));
/* ---------- telas ---------- */
let abaNovas='comigo',buscaGente='',soSigo=false;
const abasNovas=()=>gente.ligado?h('div',{class:'abas donos',role:'group','aria-label':'Novidades de quem'},[['comigo','Quem lê comigo'],['todos','Todo mundo']].map(([k,t])=>h('button',{'aria-pressed':String(abaNovas===k),onclick:()=>{abaNovas=k;telaNovas();$('v-novas').scrollTop=0}},t))):null;
const estadoSeguir=u=>gente.vou[u]?.ok?'Seguindo':gente.vou[u]?'Pedido enviado':'';
function cartaoFeito(y){const b=acha(y.x.i),v=y.v;return h('div',{class:'feito'},h('button',{class:'quemfez',onclick:()=>abreGente(v.u)},bolaDe(v),h('span',{},h('b',{},v.nome),' '+y.t,h('br'),h('span',{class:'fraco'},quando(y.em)))),
 h(b?'button':'div',{class:'oque',onclick:b?()=>abreLivro(b.id):null},capa(livroDela(y.x),false),h('span',{},h('b',{},y.x.t),h('small',{},y.x.a),y.x.n?h('span',{class:'notinha',role:'img','aria-label':y.x.n+' de 5 estrelas'},est(y.x.n)):null,y.x.txt?h('span',{class:'disse'},'“'+(y.x.txt.length>160?y.x.txt.slice(0,160).trim()+'…':y.x.txt)+'”'):null)))}
const linhaGente=v=>h('button',{class:'pessoa',onclick:()=>abreGente(v.u)},bolaDe(v),h('span',{},h('b',{},v.nome),h('small',{},[estadoSeguir(v.u),abertoAlgo(v)?v.lendo?.length?'Lendo “'+v.lendo[0].t+'”':v.lidos?v.lidos.length+(v.lidos.length===1?' livro lido':' livros lidos'):'':'🔒 Perfil fechado'].filter(Boolean).join(' · '))),h('i',{'aria-hidden':'true'},'›'));
function telaGente(){ouveGente();const g=meuMostra(),ped=pedidosSeguir().length,todas=outraGente(),q=cru(buscaGente),box=h('div',{class:'col',id:'lista-gente'}),pinta=()=>{const k=cru(buscaGente),l=todas.filter(v=>cru(v.nome).includes(k));box.replaceChildren(...k?l.length?l.map(linhaGente):[h('p',{},'Ninguém com esse apelido.')]:[])},
 campo=h('input',{type:'search',id:'busca-gente',placeholder:'Buscar pelo apelido','aria-label':'Buscar pessoa pelo apelido',value:buscaGente,oninput:e=>{buscaGente=e.target.value;pinta()}}),fez=todas.filter(v=>!soSigo||gente.vou[v.u]?.ok).flatMap(feitosDe).sort((a,b)=>b.em-a.em).slice(0,40);if(q)pinta();
 return[ped?h('button',{class:'forte',id:'pedidos',onclick:()=>abre(fSeguidores)},ped===1?'1 pedido para seguir você':ped+' pedidos para seguir você'):null,
 g.on?h('button',{class:'chip',id:'meumostro',onclick:()=>abre(fMostra)},'👁️ O que eu mostro'):h('section',{class:'missao',id:'convite-gente'},h('h2',{},'Quer aparecer aqui?'),h('p',{},'Você escolhe o que mostrar e para quem. Até escolher, ninguém vê você nesta lista.'),h('button',{class:'forte',onclick:()=>abre(fMostra)},'Escolher')),
 campo,box,todas.length?h('div',{class:'fileira rolo',role:'group','aria-label':'Pessoas'},todas.map(v=>h('button',{class:'rosto-gente',onclick:()=>abreGente(v.u)},bolaDe(v),h('span',{},v.nome),abertoAlgo(v)?null:h('small',{'aria-label':'Perfil fechado'},'🔒')))):null,
 todas.length?h('div',{class:'chips',role:'group','aria-label':'Filtrar'},[[false,'Todos'],[true,'Quem eu sigo']].map(([k,t])=>h('button',{class:'chip','aria-pressed':String(soSigo===k),onclick:()=>{soSigo=k;telaNovas()}},t))):null,
 h('div',{class:'col'},fez.length?fez.map(cartaoFeito):h('p',{},!gente.ok?'Abrindo…':!todas.length?'Ninguém apareceu por aqui ainda. Seja a primeira pessoa.':soSigo?'Nenhuma novidade de quem você segue.':'Nenhuma novidade por enquanto.'))]}
const abreGente=u=>abre(()=>fGente(u));
const blocoLivros=(t,l)=>l?.length?[h('h2',{},t),h('div',{class:'grade'},l.map(x=>h('div',{class:'volume'},capa(livroDela(x),!!acha(x.i)),x.pc?h('small',{},x.pc+'%'):null)))]:null;
let todosDela='';
function fGente(u){const v=vitrineDe(u);if(!v)return h('p',{},'Esta pessoa não aparece mais por aqui.');const e=gente.vou[u],meuPar=loja.pares.some(p=>p.uid===u),faz=(f,...a)=>async ev=>{const b=ev.currentTarget;b.disabled=true;await f(...a);if(b.isConnected)b.disabled=false},ls=v.lidos||[],mostra=todosDela===u?ls:ls.slice(0,9);
 return[h('div',{class:'cartao prima'},bolaDe(v),h('h1',{},v.nome),meuPar?h('p',{},'Lê com você'):null),
 u===loja.uid?null:e?.ok?duasVezes('✓ Seguindo','Deixar de seguir?',()=>deixaSeguir(u)):e?[h('p',{class:'fechado'},'Pedido enviado. Agora é com '+v.nome+'.'),e.nao?null:h('button',{onclick:faz(deixaSeguir,u)},'Cancelar o pedido')]:h('button',{class:'forte',id:'seguir',onclick:faz(pedeSeguir,u,v)},'Pedir para seguir'),
 !abertoAlgo(v)?h('p',{class:'fechado'},h('span',{'aria-hidden':'true'},'🔒 '),v.mais&&!e?.ok?v.nome+' só mostra as leituras para quem segue.':v.nome+' prefere não mostrar as leituras.'):v.mais&&!e?.ok&&u!==loja.uid?h('p',{class:'fraco'},'Quem segue '+v.nome+' vê mais.'):null,
 blocoLivros('Lendo agora',v.lendo),
 v.pais?.length?[h('h2',{},v.pais.length===1?'1 país':v.pais.length+' países'),h('p',{class:'bandeiras'},v.pais.map(i=>h('span',{role:'img','aria-label':NOMEPAIS[i],title:NOMEPAIS[i]},BANDEIRA[NOMEPAIS[i]]||'')))]:null,
 v.notas?.length?[h('h2',{},'Notas'),h('div',{class:'col'},v.notas.slice(0,20).map(x=>cartaoFeito({x,em:x.em,t:'avaliou',v})))]:null,
 blocoLivros(ls.length===1?'1 livro lido':ls.length+' livros lidos',mostra),ls.length>mostra.length?h('button',{onclick:()=>{todosDela=u;desenhaFolha()}},'Ver os '+ls.length):null]}
/* O que eu mostro: uma linha por assunto, três escolhas. Salva na hora. */
function fMostra(){const g=meuMostra(),jovem=menor(),n=meusSeguidores().length,p=pedidosSeguir().length;
 if(!g.on)return[h('h1',{},'Aparecer em “Todo mundo”'),h('p',{},'As pessoas do app vão ver seu apelido e seu avatar. Nada mais, até você escolher.'),h('p',{},'Diário, trechos, recados e postais nunca aparecem.'),h('button',{class:'forte',id:'apareco',onclick:async e=>{e.currentTarget.disabled=true;await mudaMostra({on:true})}},'Quero aparecer'),h('button',{onclick:()=>volta()},'Agora não')];
 return[h('h1',{},'O que eu mostro'),h('p',{},'Salva sozinho. Só segue você quem você aceitar.'),
 MOSTRA.map(([k,e,t])=>h('fieldset',{class:'mostra'},h('legend',{},h('span',{'aria-hidden':'true'},e+' '),t),h('div',{class:'abas'},PARAQUEM.filter(([q])=>!jovem||q!=='todos').map(([q,n])=>h('button',{'data-mostra':k+'-'+(q||'nada'),'aria-pressed':String(g[k]===q),onclick:()=>g[k]!==q&&mudaMostra({[k]:q})},n))))),
 g.notas?h('p',{class:'fraco'},'Avaliação que você não publicou: quem segue vê só as estrelas.'):null,jovem?h('p',{class:'fraco'},'Para menores de 18 anos, as leituras só aparecem para seguidores.'):null,
 h('button',{id:'comoveem',onclick:()=>abre(()=>fComoVeem())},'👁️ Ver como as pessoas me veem'),h('button',{id:'seguidores',onclick:()=>abre(fSeguidores)},'Meus seguidores'+(n||p?' ('+n+(p?', '+p+(p===1?' pedido':' pedidos'):'')+')':'')),
 h('label',{class:'chave'},h('input',{type:'checkbox',id:'avisa-gente',checked:!!g.avisa,onchange:e=>mudaMostra({avisa:e.target.checked?Date.now():0})}),h('span',{},h('b',{},'Pôr no sininho quando quem eu sigo terminar um livro'))),
 duasVezes('Sair de “Todo mundo”','Seus seguidores também saem. Sair mesmo?',()=>mudaMostra({on:false}))]}
let olhar='todos';
function fComoVeem(){const m=montaVitrine(),x=olhar==='todos'?m.todos:{...m.todos,...m.seguem},v={...x,u:loja.uid};return[h('h1',{},'Como me veem'),h('div',{class:'abas donos'},[['todos','Todos'],['seguem','Seguidores']].map(([k,t])=>h('button',{'aria-pressed':String(olhar===k),onclick:()=>{olhar=k;desenhaFolha()}},t))),
 h('div',{class:'cartao eu'},bola(eu),h('h1',{},v.nome)),abertoAlgo(v)?null:h('p',{class:'fechado'},'🔒 Só seu apelido e seu avatar.'),
 v.lendo?h('p',{},'📖 Lendo: '+(v.lendo.map(b=>b.t).join(', ')||'nada agora')):null,v.lidos?h('p',{},'✅ '+v.lidos.length+(v.lidos.length===1?' livro terminado':' livros terminados')):null,v.notas?h('p',{},'⭐ '+v.notas.length+(v.notas.length===1?' nota':' notas')):null,v.pais?h('p',{},'🌍 '+v.pais.length+(v.pais.length===1?' país':' países')):null]}
function fSeguidores(){const p=pedidosSeguir(),s=meusSeguidores(),nao=Object.values(gente.vem).filter(x=>x.nao),quem=x=>[bolaDe(x),h('b',{},gente.v[x.de]?.nome||x.nome)],faz=(f,...a)=>async e=>{const b=e.currentTarget;b.disabled=true;await f(...a);if(b.isConnected)b.disabled=false};
 return[h('h1',{},'Meus seguidores'),p.length?[h('h2',{},'Pedidos'),p.map(x=>h('div',{class:'pedido-gente'},h('p',{},quem(x)),h('div',{class:'par'},h('button',{class:'forte',onclick:faz(respondeSeguir,x.de,true)},'Aceitar'),h('button',{onclick:faz(respondeSeguir,x.de,false)},'Recusar')))),h('p',{class:'fraco'},'Quem você recusar não é avisado.')]:null,
 s.length?[p.length?h('h2',{},'Já seguem'):null,s.map(x=>h('div',{class:'pedido-gente'},h('p',{},quem(x)),duasVezes('Remover','Remover mesmo?',()=>tiraSeguidor(x.de))))]:p.length?null:h('p',{},'Ninguém segue você ainda.'),
 nao.length?h('details',{},h('summary',{},'Recusados ('+nao.length+')'),nao.map(x=>h('div',{class:'pedido-gente'},h('p',{},quem(x)),h('button',{onclick:faz(tiraSeguidor,x.de)},'Deixar pedir de novo')))):null]}
/* ---------- sino ---------- */
function avisosGente(geral){if(!gente.ligado)return;for(const x of pedidosSeguir())geral('sg-'+x.de+x.em,x.em,x.nome,'quer seguir você',()=>abre(fSeguidores),x);
 for(const[u,x]of Object.entries(gente.vou))if(x.ok)geral('sa-'+u+x.em,x.em2||x.em,gente.v[u]?.nome||x.pn||'Alguém','aceitou seu pedido para seguir',()=>{ouveGente();abreGente(u)},{av:gente.v[u]?.av||x.pa||''});
 const desde=meuMostra().avisa;if(desde)for(const u in gente.vou)if(gente.vou[u].ok){const v=vitrineDe(u);if(v)for(const y of feitosDe(v))if(y.t==='terminou'&&y.em>desde)geral('st-'+u+y.x.i,y.em,v.nome,'terminou “'+y.x.t+'”',()=>abreGente(u),v)}}
// Pergunta uma vez por aparelho, sem atropelar nenhuma outra tela.
function perguntaGente(){const k='volta-gente-'+loja.uid;if(!gente.ligado||!gente.certo||gente.cfg||!eu||guarda.ler(k)||pilha.length||document.querySelector('dialog[open]')||!meuGosto().nasc)return;guarda.pôr(k,'1');abre(fMostra)}
