/* ---------- Para você: sugestões pelas avaliações e livros novos, sempre dentro das regras da estante ---------- */
let abaSugere='estante',puladas=new Set(),cacando=false,avisoCaca='';
const contaDe=()=>loja.uid||eu,lista1=(k,v)=>{try{return JSON.parse(guarda.ler(k+contaDe()))||v}catch(e){return v}},dispenso=()=>lista1('volta-dispenso-',[]),chaveNovo=b=>cru(b.t)+'|'+cru(b.a.split(',')[0]);
const dispensa=b=>guarda.pôr('volta-dispenso-'+contaDe(),JSON.stringify([...new Set([...dispenso(),chaveNovo(b)])].slice(-500)));
const blocoDe=p=>Object.keys(BLOCOS).find(k=>BLOCOS[k].includes(p))||'';
const editoraDe=b=>cru(String(b.e||'').split(/[,(/]/)[0]).replace(/^editora /,'');
/* O que cada avaliação ensina: nota alta, coração e polegar somam; nota baixa, “não indico” e mudar de rota tiram. */
const avaliei=()=>B.filter(b=>nota(b.id,eu)?.n||senteDe(b,eu).length||rota(b.id,eu));
function pesoDe(b,media){const n=nota(b.id,eu)?.n;return(n?(n-3)*.6+(n-media)*.6:0)+(favorito(b.id,eu)?1.6:0)+(sente(b.id,eu,'ind')?.8:0)-(naoIndica(b.id,eu)?2:0)-(rota(b.id,eu)?.8:0)}
const tracos=b=>[['a',cru(b.a.split(',')[0]),2.2],...estilos(b).map(x=>['s',x,1.1]),['g',genero(b),.7],b.p!=='Outros'?['p',b.p,.7]:null,blocoDe(b.p)?['r',blocoDe(b.p),.35]:null,editoraDe(b)?['e',editoraDe(b),.3]:null].filter(x=>x&&x[1]);
function aprendi(){const l=avaliei(),ns=l.map(b=>nota(b.id,eu)?.n).filter(Boolean),media=ns.length?ns.reduce((s,n)=>s+n,0)/ns.length:3,v={},gostei=[];for(const b of l){const w=pesoDe(b,media);if(w>.7)gostei.push([w,b]);for(const[k,x]of tracos(b)){const y=v[k+x]||=[0,0];y[0]+=w;y[1]++}}
 return{n:l.length,gostei:gostei.sort((x,y)=>y[0]-x[0]),vale:(k,x)=>{const y=v[k+x];return y?y[0]/(y[1]+1.5):0}}}
// Estilos dos antigos pacotes só aparecem para quem marcou. Os outros, para quem marcou ou deu nota boa a eles.
const deQuemMarcou=()=>Object.values(PACVELHO);
function podeSugerir(b,ap){const p=perfil(eu),e=estilos(b);if(afina(b,eu).nao.length)return false;if(e.some(x=>deQuemMarcou().includes(x))&&!e.some(x=>deQuemMarcou().includes(x)&&p.est.includes(x)))return false;return indica(b)||e.some(x=>ap.vale('s',x)>.25)}
function pontos(b,ap){return tracos(b).reduce((s,[k,x,w])=>s+w*ap.vale(k,x),0)+Math.min(afina(b,eu).n,6)*.22+(String(b.m).includes('f')?.35:0)+(NUM[b.p]&&!visitou(NUM[b.p],eu)?.3:0)+(serve(b,vez([eu]))?.2:0)}
function porqueSugiro(b,ap){let m=null;const meus=tracos(b).filter(([k])=>k!=='e'&&k!=='r');for(const[w,x]of ap.gostei){if(x.id===b.id)continue;const c=meus.filter(([k,y])=>tracos(x).some(z=>z[0]===k&&z[1]===y)),s=c.reduce((n,[k,,p])=>n+p,0)*(1+w*.15);if(c.some(([k])=>k!=='g')&&(!m||s>m.s))m={x,c,s}}
 if(!m){const f=afina(b,eu);return f.sim.length?'Combina com o seu perfil: '+f.sim.join(', ').toLowerCase()+'.':''}
 const n=nota(m.x.id,eu)?.n,mesmo=m.c.some(([k])=>k==='a'),comum=m.c.filter(([k])=>k!=='a').sort((x,y)=>y[2]-x[2]).slice(0,3).map(([k,x])=>k==='p'?x:x.toLowerCase());
 return(favorito(m.x.id,eu)?'“'+m.x.t+'” é um dos seus favoritos':n>3?'Você deu '+n+' estrelas para “'+m.x.t+'”':'Você indica “'+m.x.t+'”')+'. '+(mesmo?'Mesma autoria.':'Em comum: '+comum.join(', ')+'.')}
// Um por autoria e no máximo dois por país, para a lista não ficar toda igual.
function variados(l,n){const a={},p={},v=[];for(const x of l){const k=cru(x.b.a.split(',')[0]);if(a[k]||x.b.p&&(p[x.b.p]||0)>1)continue;a[k]=1;p[x.b.p]=(p[x.b.p]||0)+1;v.push(x);if(v.length===n)break}return v}
function daEstante(ap){const fora=new Set(dispenso());const l=B.filter(b=>b.p!=='Outros'&&naoLi(b)&&!lendoAgora(b.id,eu)&&!querMarca(b.id,eu)&&!parado(b.id,eu)&&!naoIndica(b.id,eu)&&naOrdem(b,[eu])&&!fora.has(chaveNovo(b))&&podeSugerir(b,ap)).map(b=>({b,s:pontos(b,ap)})).sort((x,y)=>y.s-x.s);let r=l.filter(x=>!puladas.has(x.b.id));if(!r.length&&l.length){puladas.clear();r=l}return variados(r,5)}
/* ---------- livros novos ----------
   Só entra o que passa por todas as regras: ISBN do Brasil, editora que já está na estante, ficção, sinopse de verdade, país de quem escreveu confirmado e nada repetido. */
const CACADAS=5,AUTOPUB=/clube de autores|independent|bibliomundi|viseu|chiado|simpl[íi]ssimo|uiclap|amazon/i,FORAEDITORA=/^(tag|portal|revista|seguinte|galera|arqueiro|fflch|unb|imprensa)/,CRISTAO=/(romance|fic[çc][ãa]o|literatura) (crist|evang[ée]lic|gospel)|christian (fiction|romance)|\bgospel\b/i,ESTUDO=/criticism|cr[íi]tica|study|collections|juven|young adult|children|infant|religio/i,CAIXA=/\b(box|kit|caixa|trilogia completa|obras? completas?|edi[çc][ãa]o em ingl[êe]s|amostra|degusta[çc][ãa]o|volume [2-9]|vol\.? ?[2-9]|livro [2-9])\b/i;
const achados=()=>lista1('volta-achados-',{l:[],vi:{},dia:'',n:0}),hojeCaca=()=>new Date().toLocaleDateString('sv'),restamCacadas=()=>{const g=achados();return g.dia===hojeCaca()?CACADAS-g.n:CACADAS};
// Estas publicam de tudo. Delas, autoria que não está na estante só passa se o livro combinar com o gosto da pessoa (combinaGosto).
const DETUDO=new Set('record,intrinseca,rocco,bertrand brasil,planeta,harpercollins,harpercollins brasil,suma,paralela,geracao editorial,faro editorial,leya brasil,globo livros,principis,vr editora,melhoramentos,ediouro,tordesilhas,agir,galera record,planeta minotauro'.split(',')),NUNCA=['a menina que roubava livros'];
const NAOENTRA=/^(ensaios?|di[áa]rios?|entrevistas?|correspond[êe]ncia|manifesto) |\bensaios\b/i,DEENSAIO=/\b(neste|deste|este|livro de|colet[âa]nea de|re[úu]ne|seus|estes|nestes) ensaios?\b/i;
// Gosto: um estilo que a pessoa prefere ou avaliou bem; ou gênero e país de que ela gosta, juntos. Bestseller, thriller e leitura leve, só para quem marcou.
const RASOS=['Bestseller','Thriller','Leitura leve'];
// Sem país ainda, só recusa o que não teria como combinar.
function combinaGosto(b,ap){const p=perfil(eu),e=estilos(b);if(e.some(x=>RASOS.includes(x)&&!p.est.includes(x)))return false;
 return e.some(x=>x!==NARRA&&(p.est.includes(x)||ap.vale('s',x)>.25))||(p.gen.includes(genero(b))||ap.vale('g',genero(b))>.25)&&(!b.p||ap.vale('p',b.p)>.25||!!p.pais&&NOMEPAIS[p.pais]===b.p)}
let casas=null;
// As editoras da própria estante servem de filtro de qualidade.
function editorasDaqui(){if(casas)return casas;const v={};for(const b of LIVROS){const k=editoraDe(b);if(k.length<3||FORAEDITORA.test(k))continue;(v[k]||={k,nome:String(b.e).split(/[,(/]/)[0].trim(),n:0}).n++}return casas=Object.values(v).sort((x,y)=>y.n-x.n)}
const casaDe=e=>{const k=' '+cru(e||'')+' ';return AUTOPUB.test(e||'')||EDPT.test(e||'')?null:editorasDaqui().filter(c=>k.includes(' '+c.k+' ')).sort((x,y)=>y.k.length-x.k.length)[0]||null};
const isbnBR=l=>(l||[]).some(n=>/^97[89](85|65)/.test(n)||/^(85|65)\d{7}[\dX]$/.test(n)),semParente=t=>t.replace(/\s*[([][^)\]]*[)\]]\s*$/,'').trim();
const autoresDe=()=>new Map(B.map(b=>[cru(b.a.split(',')[0]),b]));
// Primeira peneira, sem internet: devolve o livro montado, ou nada se alguma regra falhar.
function peneira(x,ap,autores){const t=semParente(tituloDireto(x.t)),a0=nomeDireto(x.a.split(',')[0]),a1=autoria(a0)?.a?.split(',')[0].trim()||'',a=[0,-1].every(i=>uteis(a1).at(i)===uteis(a0).at(i))?a1||a0:a0,casa=casaDe(x.e),sin=String(x.sin||'').trim(),cat=semNao(x.cat||'');
 if(!casa||!isbnBR(x.isbn)||CAIXA.test(x.t)||NAOENTRA.test(x.t)||DEENSAIO.test(sin)||sin.length<250||cortada(sin)||!FICCAO.test(cat)||NAOFICCAO.test(x.cat||'')||ESTUDO.test(cat)||CRISTAO.test(sin+' '+cat)||cru(t)===cru(a))return null;
 if(menor()&&(x.mad||EROTICO.test(sin)))return null;const au=autores.get(cru(a))||autoria(a),conhecida=!!au,b={id:'novo-'+chaveNovo({t,a}),doc:'novo',t,a,e:casa.nome,p:au?.p&&au.p!=='Outros'?au.p:'',uf:au?.uf||'',m:String(au?.m||'').replace('v',''),c:x.g&&x.g!=='Livro'?x.g:'Romance',s:sin,n:'',pgs:x.pgs||0,img:x.img||'',novo:true};
 b.c=b.c==='Romance'&&generoDeduz(b)||b.c;if(b.c==='Memórias')b.c='Romance';b.k=estilosBase(b);b.ad=x.mad===true||EROTICO.test(sin+cat);b.vi=VIOLENTO.test(sin);b.jo=JOVEM.test(cat);if(DETUDO.has(casa.k)&&!conhecida)b.prova=true;return NUNCA.includes(cru(t))||repetido(b)||!podeSugerir(b,ap)||b.prova&&!combinaGosto(b,ap)?null:b}
const repetido=b=>!!jaExiste(b.t,b.a)||!!iguais(b,LIVROS)||!!iguais(b,Object.values(loja.banco||{}))||dispenso().includes(chaveNovo(b));
function sorteiaPeso(l,n){const v=[...l],r=[];while(v.length&&r.length<n){let k=Math.random()*v.reduce((s,x)=>s+x[0],0),i=v.findIndex(x=>(k-=x[0])<0);if(i<0)i=v.length-1;r.push(v.splice(i,1)[0][1])}return r}
async function caca(){if(cacando)return;if(!navigator.onLine){avisa('Sem internet para procurar agora.');return}if(restamCacadas()<1){avisa('Por hoje chega. Amanhã tem mais.');return}if(cheio()){avisa(AVISOCHEIO);return}
 cacando=true;avisoCaca='';desenhaFolha();const ap=aprendi(),g=achados(),autores=autoresDe(),descansa=k=>Date.now()-(g.vi[k]||0)<12096e5;let ok=false,vieram=0;
 try{const quem=new Map();for(const[w,b]of ap.gostei)quem.set(b.a.split(',')[0].trim(),w+1);for(const{b,s}of B.filter(b=>naoLi(b)&&podeSugerir(b,ap)).map(b=>({b,s:pontos(b,ap)})).sort((x,y)=>y.s-x.s).slice(0,40))if(s>.5&&!quem.has(b.a.split(',')[0].trim()))quem.set(b.a.split(',')[0].trim(),.6);
  const nomes=sorteiaPeso([...quem].filter(([n])=>!descansa('a'+cru(n))).map(([n,w])=>[w,n]),2),eds=sorteiaPeso(editorasDaqui().filter(c=>c.n>3).map(c=>[Math.max(.2,Math.sqrt(c.n)/3+ap.vale('e',c.k)*2),c]),4-nomes.length);
  const voltas=await Promise.all([...nomes.map(n=>buscaGoogle('inauthor:"'+n+'"').then(l=>(vieram+=l.length,l).filter(x=>cru(nomeDireto(x.a.split(',')[0]))===cru(n)))),...eds.map(c=>buscaGoogle('inpublisher:"'+c.nome+'" subject:fiction','&startIndex='+20*Math.floor(Math.random()*6)))]);
  if(!vieram&&!voltas.flat().length)throw Error('google');ok=true;for(const n of nomes)g.vi['a'+cru(n)]=Date.now();
  const v=new Map();for(const x of voltas.flat()){const b=peneira(x,ap,autores);if(b&&!v.has(b.id)&&!g.l.some(y=>y.id===b.id))v.set(b.id,b)}
  const fila=variados([...v.values()].map(b=>({b,s:pontos(b,ap)+Math.random()*.3-(b.prova?1:0)})).sort((x,y)=>y.s-x.s),12),bons=[];
  // Autoria que ainda não está na estante: o país precisa vir da Wikidata. Sem certeza, o livro fica de fora.
  for(let i=0;i<fila.length&&bons.length<5;i+=4)for(const b of await Promise.all(fila.slice(i,i+4).map(async({b})=>{if(!b.p){const w=await deOndeE(b.a);if(!w.p)return null;b={...b,p:w.p,m:w.m||b.m}}return podeSugerir(b,ap)&&(!b.prova||combinaGosto(b,ap))?b:null})))if(b&&bons.length<5)bons.push(b);
  g.l=[...bons,...g.l].slice(0,30);if(!bons.length)avisoCaca='Nada passou nas regras desta vez. Tente de novo: a busca muda.';else avisoCaca=bons.length===1?'Achei 1 livro novo.':'Achei '+bons.length+' livros novos.'}
 catch(e){avisoCaca=cheio()?AVISOCHEIO:'Não consegui procurar agora. Tente mais tarde.'}
 if(ok){const d=hojeCaca();g.n=g.dia===d?g.n+1:1;g.dia=d;const velho=Date.now()-12096e5;for(const k in g.vi)if(g.vi[k]<velho)delete g.vi[k];guarda.pôr('volta-achados-'+contaDe(),JSON.stringify(g))}cacando=false;if(pilha.length&&$('sugere'))desenhaFolha()}
const novosAchados=()=>achados().l.filter(b=>!repetido(b));
// Quem revisa já põe na estante de todo mundo, porque o livro passou pelas regras. De outra pessoa, entra na estante dela na hora e na de todos depois da revisão.
async function poeDireto(b){const k=idBanco(novoId('l'));try{await loja.poeBanco(k,{t:b.t,a:b.a,t0:b.t,a0:b.a,e:b.e,p:b.p,uf:b.uf||'',g:b.c,sin:b.s,m:b.m||'',img:b.img||'',pgs:b.pgs||0,pac:'',sexo:b.ad===true,pesado:b.vi===true,livre:b.jo===true,...meuMostra().on?{por:loja.uid}:{},falta:[],em:Date.now()})}catch(e){avisa('Não salvou. Tente de novo.');return''}montaLivros();return'bc-'+k}
// como: false = quero ler, true = já li, 'estante' = só pôr na estante.
async function trazNovo(b,li){const ja=jaExiste(b.t,b.a);let id=ja?.id;if(!id&&loja.v2&&loja.revisa){id=await poeDireto(b);if(!id)return false}else if(!id){const k=novoId('l');if(!await gravar('sugestoes',k,{t:b.t,a:b.a,p:b.p,uf:b.uf||'',e:b.e,g:b.c,sin:b.s,m:b.m||'',s:'',pgs:b.pgs||0,por:eu,pend:false}))return false;id='sug-'+k;montaLivros();if(b.img&&!fonteCapa(acha(id)))await gravar('capas',id,{img:b.img});montaLivros()}
 if(li==='estante'){avisa(loja.v2&&!loja.revisa?'Está na sua estante. Depois da revisão, aparece para todos.':'Está na estante de todo mundo.',id);return true}
 if(!await gravar(li?'marcas':'desejos',id+'--'+eu,li?{on:true,d:'',vida:true}:{on:true}))return false;avisa(li?'Guardado nos seus lidos.':'Está na sua estante, em “Quero ler”.',id);return true}
function fNovo(b){const faz=li=>async e=>{e.currentTarget.disabled=true;const x=e.currentTarget;if(await trazNovo(b,li))volta();else x.disabled=false},pq=porqueSugiro(b,aprendi());
 return[cartaz(b),h('p',{},(BANDEIRA[b.p]||'')+' '+b.p+' · '+genero(b)+(b.pgs?' · '+b.pgs+' páginas':'')),pq?h('p',{class:'tambem'},pq):null,h('div',{class:'col'},b.s.split(/\n+/).map(x=>h('p',{},x))),h('div',{class:'par'},h('button',{class:'forte',id:'novo-quero',onclick:faz(false)},'🔖 Quero ler'),h('button',{css:{background:'var(--claro)'},onclick:faz(true)},'Já li')),h('button',{id:'novo-estante',css:{background:'var(--claro)'},onclick:faz('estante')},'📚 Pôr na estante para todos'),h('button',{css:{background:'var(--claro)'},onclick:()=>{dispensa(b);volta()}},'Não me interessa')]}
function cartaoSugestao(b,ap){const pq=porqueSugiro(b,ap);return h('div',{class:'sugestao'},h('button',{class:'abre',onclick:()=>b.novo?abre(()=>fNovo(b)):abreLivro(b.id)},capa(b,false),h('span',{},h('b',{},b.t),h('small',{},b.a),h('small',{},(BANDEIRA[b.p]||'')+' '+b.p),pq?h('span',{class:'pq'},pq):null)),
 h('div',{class:'par'},h('button',{class:'quero',onclick:async e=>{const x=e.currentTarget;x.disabled=true;if(b.novo)await trazNovo(b,false);else await trocaDesejo(b);if(x.isConnected)desenhaFolha()}},'🔖 Quero ler'),b.novo?h('button',{class:'poe',onclick:async e=>{const x=e.currentTarget;x.disabled=true;await trazNovo(b,'estante');if(x.isConnected)desenhaFolha()}},'📚 Pôr na estante'):null,h('button',{class:b.novo?'inteiro':'',onclick:()=>{dispensa(b);desenhaFolha()}},'Não me interessa')))}
function fSugere(){const ap=aprendi(),novos=abaSugere==='novos',l=novos?novosAchados().map(b=>({b})):daEstante(ap),resta=restamCacadas();
 return[h('h1',{id:'sugere'},'Para você'),h('div',{class:'abas donos',role:'group','aria-label':'De onde vêm as sugestões'},[['estante','Da estante'],['novos','Livros novos']].map(([k,t])=>h('button',{'aria-pressed':String(abaSugere===k),onclick:()=>{abaSugere=k;desenhaFolha();$('folha-corpo').scrollTop=0}},t))),
 ap.n<3?h('div',{class:'poucas'},h('p',{},'Quanto mais você avalia, melhores ficam as sugestões. Por enquanto, uso o seu perfil.'),faltaNota().length?h('button',{class:'chip',onclick:abreFaltaNota},'★ Avaliar o que já li'):null):null,
 novos?[h('p',{},l.length?'De fora da estante, com edição brasileira.':'Procuro livros de ficção com edição brasileira que ainda não estão na estante.'),h('button',{class:'forte',id:'caca',disabled:cacando||resta<1,onclick:caca},cacando?'Procurando…':resta<1?'Amanhã tem mais':l.length?'Procurar mais':'Procurar livros novos'),h('p',{class:'fraco','aria-live':'polite'},avisoCaca)]:null,
 h('div',{class:'col sugestoes'},l.map(x=>cartaoSugestao(x.b,ap))),
 novos?null:l.length?h('button',{id:'outras',onclick:()=>{l.forEach(x=>puladas.add(x.b.id));desenhaFolha();$('folha-corpo').scrollTop=0}},'Ver outras'):h('p',{},'Não achei nada que combine agora. Marque mais estilos no seu perfil.')]}
const botaoSugere=()=>h('button',{id:'paravoce',onclick:()=>{avisoCaca='';abre(fSugere)}},'✨ Para você');
