/* ---------- gostos ao chegar, idade e banco comum ---------- */
const meuGosto=()=>loja.gosto||{};
/* ---------- idade: a pessoa digita a data em que nasceu ---------- */
// Data no formato 1990-05-23. Faz aniversário no próprio dia.
const idadeDe=n=>{const[a,m,d]=n.split('-').map(Number),h=new Date();return h.getFullYear()-a-(h.getMonth()+1<m||h.getMonth()+1===m&&h.getDate()<d?1:0)};
// Contas antigas, sem a data, valem pela resposta que já deram.
const menor=()=>{if(!loja.v2)return false;const g=meuGosto();return g.nasc?idadeDe(g.nasc)<18:g.maior!==true};
function campoData(nasc){const barras=v=>{const n=v.replace(/\D/g,'').slice(0,8);return[n.slice(0,2),n.slice(2,4),n.slice(4)].filter(Boolean).join('/')},i=h('input',{id:'e-data',type:'text',inputmode:'numeric',maxlength:'10',autocomplete:'bday',placeholder:'dia/mês/ano',value:nasc?nasc.split('-').reverse().join('/'):'',oninput:()=>{const fim=i.selectionStart===i.value.length,v=barras(i.value);if(fim)i.value=v},onblur:()=>{i.value=barras(i.value)}});
 return{el:h('div',{class:'campoano'},h('label',{},'Data de nascimento',i),h('p',{class:'fraco'},'Só números, como 23051990. Serve para escolher os livros certos e não aparece para as outras pessoas.')),
  ler(){i.value=barras(i.value);const ruim=x=>{avisa(x);i.focus();return null},m=i.value.match(/^(\d\d)\/(\d\d)\/(\d{4})$/);if(!m)return ruim('Escreva dia, mês e ano, como 23/05/1990.');const[,d,me,a]=m,x=new Date(+a,me-1,+d),n=a+'-'+me+'-'+d;if(x.getFullYear()!==+a||x.getMonth()!==me-1||x.getDate()!==+d||x>new Date()||idadeDe(n)>120||idadeDe(n)<5)return ruim('Essa data não parece certa. Confira o dia, o mês e o ano.');return n}}}
// Só a data, para quem já respondeu ao resto.
function abreData(){const c=campoData(meuGosto().nasc);abre(()=>[h('h1',{},'Quando você nasceu?'),c.el,h('button',{class:'forte',id:'data-fim',onclick:async e=>{const nasc=c.ler();if(!nasc)return;e.target.disabled=true;const{maior,...g}=meuGosto();try{await loja.salvaGosto({...g,nasc});montaLivros();volta();avisa('Pronto, anotado.')}catch(y){avisa('Não salvou. Tente de novo.');e.target.disabled=false}}},'Salvar')],true)}
// O que só o app conferiu fica fora da estante de quem tem menos de 18, a não ser que a fonte diga que é juvenil.
const doBanco=id=>loja.banco[String(id).replace(/^bc-/,'')],ehAdulto=id=>SEXO.has(id)||doBanco(id)?.sexo===true||doBanco(id)?.livre===false,ehPesado=id=>PESADO.has(id)||loja.banco[String(id).replace(/^bc-/,'')]?.pesado===true;
const avisoIdade=b=>loja.v2&&menor()&&ehPesado(b.id)?h('p',{class:'aviso18'},h('span',{'aria-hidden':'true'},'⚠️ '),'Tem violência pesada.'):null;
// Livros que entram na estante além dos de sempre: o banco comum já revisado.
function maisLivros(){if(!loja.v2)return[];const chaves=new Set(Object.values(T.sugestoes).map(x=>cru(x.t)+'|'+cru(x.a)));
 return[...Object.entries(loja.banco).filter(([k,x])=>!x.falta?.length).filter(([k,x])=>usado('bc-'+k)||!chaves.has(cru(x.t)+'|'+cru(x.a))).map(([k,x])=>{if(ESTILOS[x.pac])DOLIVRO['bc-'+k]=[x.pac];return{id:'bc-'+k,p:PAISES.includes(x.p)?x.p:'Outros',uf:x.uf||'',t:x.t,a:x.a,e:x.e||'',c:x.g||'Romance',s:x.sin||'',m:x.m||'',n:'',ok:0,img:x.img||''}})]}
const cabeNaIdade=b=>!loja.v2||!menor()||!ehAdulto(b.id)||usado(b.id);
// Quem escolheu pacotes no começo do teste fica com os estilos equivalentes.
const PACVELHO={jovem:'Amores LGBT para jovens',avatar:'Mundo de Avatar e fantasia',dorama:'Romances estilo dorama'};
async function trocaPacotes(){const v=(meuGosto().pac||[]).map(k=>PACVELHO[k]).filter(Boolean);if(!v.length)return;const g=meuGosto();try{await gravar('perfis',eu,{...T.perfis[eu],est:[...new Set([...perfil(eu).est,...v])]});await loja.salvaGosto({...g,pac:[]})}catch(e){}}
/* Poucas perguntas curtas, uma por tela. */
let jaOfereciGosto=false;
let troqueiPacotes=false;
function perguntaGosto(){if(!troqueiPacotes&&loja.v2&&loja.gostoChegou&&eu){troqueiPacotes=true;trocaPacotes()}if(jaOfereciGosto||!loja.v2||!loja.gostoChegou||meuGosto().pac&&meuGosto().nasc||!eu||pilha.length||document.querySelector('dialog[open]'))return false;jaOfereciGosto=true;if(meuGosto().pac)abreData();else abreGosto(!!meuGosto().nasc);return true}
function abreGosto(temData=false){const p=perfil(eu),data=campoData(meuGosto().nasc),de=temData?2:1;let nasc=meuGosto().nasc;const g={txt:meuGosto().txt||'',gen:[...p.gen],genNao:[...p.genNao],est:[...p.est],nao:[...p.nao]},n=4-de;let passo=de;
 const vai1=k=>{passo=k;desenhaFolha();$('folha-corpo').scrollTop=0},
 bolas=()=>h('div',{class:'rodadas',role:'img','aria-label':'Pergunta '+(passo-de+1)+' de '+n},Array.from({length:n},(_,i)=>h('i',{class:i<=passo-de?'on':''}))),segue=(t='Continuar')=>h('div',{class:'par'},passo>de?h('button',{onclick:()=>vai1(passo-1)},'Anterior'):null,h('button',{class:'forte',onclick:()=>vai1(passo+1)},t)),
 salva=async e=>{e.target.disabled=true;try{await loja.salvaGosto({nasc,ev:versaoAqui(),pac:[],txt:g.txt.trim().slice(0,600)});await gravar('perfis',eu,{...T.perfis[eu],gen:g.gen,genNao:g.genNao,est:g.est,nao:g.nao});montaLivros();volta();avisa('Pronto! Os sorteios já seguem o seu gosto.')}catch(x){avisa('Não salvou. Tente de novo.');e.target.disabled=false}};
 abre(()=>[bolas(),...passo===1?[h('h1',{},'Quando você nasceu?'),data.el,h('button',{class:'forte',id:'data-segue',onclick:()=>{const x=data.ler();if(x){nasc=x;vai1(2)}}},'Continuar')]
  :passo===2?[h('h1',{},'O que você gosta de ler?'),h('h3',{},'Gêneros'),h('p',{},DIZGENERO),chipsGenero(g),h('h3',{},'Estilos'),h('p',{},SOMARCADOS),chipsEstilo(Object.keys(ESTILOS),g),segue()]
  :[h('h1',{},'Quer contar com suas palavras?'),h('p',{},'É opcional. Pode ser um livro, uma série, um assunto.'),h('textarea',{id:'g-txt',rows:5,maxlength:'600','aria-label':'Do que você gosta',placeholder:'Ex.: gosto de histórias de amizade e de dragões',oninput:e=>{g.txt=e.target.value}},g.txt),h('p',{class:'fraco'},'Quem cuida do banco de livros lê este texto, sem o seu nome.'),h('div',{class:'par'},h('button',{onclick:()=>vai1(2)},'Anterior'),h('button',{class:'forte',id:'g-fim',onclick:salva},'Pronto'))]],true)}
/* ---------- banco comum: o que cada uma inclui espera revisão ---------- */
const filaDuvidas=()=>Object.entries(loja.propostas).filter(([,x])=>x.tipo==='duvida'&&x.txt).sort((a,b)=>a[1].em-b[1].em);
function fResponder(k){const x=loja.propostas[k];if(!x)return h('p',{},'Esta já foi respondida.');const p=h('textarea',{rows:3,maxlength:'500'},x.txt),r=h('textarea',{id:'d-resp',rows:5,maxlength:'1000'}),faz=async(e,f,msg)=>{e.target.disabled=true;try{await f();volta();avisa(msg)}catch(z){avisa('Não salvou. Tente de novo.');e.target.disabled=false}};return[h('h2',{},'Responder'),h('label',{},'Pergunta (ajuste se precisar)',p),h('label',{},'Resposta',r),h('p',{class:'fraco'},'As duas aparecem em Dúvidas para todo mundo. Tire nomes e dados pessoais.'),h('button',{class:'forte salva',id:'d-ok',onclick:e=>{if(!p.value.trim()||!r.value.trim()){avisa('Escreva a resposta.');return}faz(e,()=>loja.respondeDuvida(k,p.value.trim(),r.value.trim()),'Resposta publicada.')}},'Publicar'),duasVezes('Apagar sem responder','Apagar mesmo?',()=>loja.tiraProposta(k).then(()=>volta(),()=>avisa('Não salvou. Tente de novo.')))]}
const filaBanco=()=>Object.entries(loja.propostas).filter(([,x])=>x.tipo==='livro'&&!Object.values(loja.banco).some(y=>cru(y.t)===cru(x.t)&&cru(y.a)===cru(x.a)||cru(y.t0)===cru(x.t)&&cru(y.a0)===cru(x.a))&&!LIVROS.some(b=>cru(b.t)===cru(x.t)&&cru(b.a)===cru(x.a)));
function fRevisar(){const g=Object.entries(loja.propostas).filter(([,x])=>x.tipo==='gosto'&&x.txt),tira=async k=>{try{await loja.tiraProposta(k);desenhaFolha()}catch(e){avisa('Não salvou. Tente de novo.')}};return[h('h2',{},'Revisar'),h('p',{},'O que você aprovar ou responder aparece para todo mundo.'),
 ...partesRevisar(),
 h('h3',{},'Dúvidas sobre o app'),filaDuvidas().length?filaDuvidas().map(([k,x])=>h('button',{class:'pessoa proposta',onclick:()=>abre(()=>fResponder(k),true)},h('span',{'aria-hidden':'true'},'❓'),h('span',{},h('b',{},x.txt)),h('i',{'aria-hidden':'true'},'›'))):h('p',{class:'fraco'},'Nenhuma pergunta esperando.'),
 h('h3',{},'O que as pessoas gostam de ler'),g.length?g.map(([k,x])=>h('div',{class:'convite'},h('p',{},'“'+x.txt+'”'),h('button',{class:'chip',onclick:()=>tira(k)},'Já vi'))):h('p',{class:'fraco'},'Nada escrito ainda.'),
 h('h3',{},'Escondidos de quem tem menos de 18'),h('p',{},'Confira se algum livro está no lugar errado e me conte.'),...[['Têm sexo explícito',SEXO],['Aparecem com aviso de violência',PESADO]].map(([t,c])=>h('details',{},h('summary',{},t),h('ul',{},LIVROS.filter(b=>c.has(b.id)).map(b=>h('li',{},b.t+', '+b.a)))))]}
// Fez 18 com o app aberto: os livros para maiores entram sem precisar fechar.
let eraMenor=null;const confereIdade=()=>{if(document.hidden||!loja.v2||!loja.gostoChegou||!eu)return;const m=menor();if(eraMenor===true&&!m)loja.avisar('gosto');eraMenor=m};
document.addEventListener('visibilitychange',confereIdade);setInterval(confereIdade,6e4);
