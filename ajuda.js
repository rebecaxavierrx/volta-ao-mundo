/* ---------- ajuda: como usar e dúvidas ---------- */
const PASSOS=()=>[['🎲','Sorteie','Em Mundo, toque em “Girar o mundo”. Sai um país e um livro dele.'],['📖','Comece','Gostou? Toque em “É esse!” ou escolha ler sozinha. O livro vai para a aba Lendo.'],['📍','Marque','Leu um pouco? Toque em “Marcar onde parei”. O app calcula quanto falta.'],['🏁','Termine','Toque em “Acabei” e dê sua nota. O país ganha a sua cor no mapa.'],['📚','Procure','Já sabe o que quer? Use a busca, os filtros e as listas da aba Estantes.'],loja.v2?['💛','Leia com alguém','Na aba Nós, toque em “Convidar alguém”. Dá para ler em dupla ou numa Sala de Leitura.']:['💛','Leiam juntas','Em Novidades, veja o que a outra leu e reaja. O sino avisa quando ela falar com você.']];
function abreTutorial(){let k=0;const P=PASSOS(),vai1=n=>{k=n;desenhaFolha();$('folha-corpo').scrollTop=0};abre(()=>{const[e,t,d]=P[k],fim=k===P.length-1;return[h('div',{class:'rodadas',role:'img','aria-label':'Passo '+(k+1)+' de '+P.length},P.map((_,i)=>h('i',{class:i<=k?'on':''}))),h('div',{class:'passo'},h('span',{'aria-hidden':'true'},e),h('h1',{},t),h('p',{},d)),h('div',{class:'par'},k?h('button',{onclick:()=>vai1(k-1)},'Anterior'):h('button',{onclick:()=>volta()},'Pular'),h('button',{class:'forte',id:'tutorial-segue',onclick:()=>fim?volta():vai1(k+1)},fim?'Pronto':'Continuar')),fim?h('button',{class:'lapis',onclick:()=>abre(fDuvidas)},'Ainda tenho dúvidas'):null]})}
// Assunto, pergunta, resposta. Onde o app muda com as contas, a resposta muda junto.
const DUVIDAS=()=>{const c=loja.v2;return[
 ['Sorteio','Por que alguns livros nunca saem no sorteio?','O livro entra se tiver pelo menos um estilo que você gosta e nenhum que você evita. Para mudar: Nós, “Meu perfil”, “Editar perfil”, Estilos.'],
 ['Sorteio','Dá para sortear só países novos?','Sim. No mapa, toque em “Com visitados” até aparecer “Sem visitados”.'],
 ['Sorteio','Como sorteio um estado do Brasil?','Em Mundo, toque no botão “Brasil” e depois em “Sortear estado”.'],
 ['Leitura','Como marco onde parei?','Em Lendo, toque em “Marcar onde parei”. Vale página, porcentagem ou posição do Kindle.'],
 ['Leitura','Como o app sabe quando vou terminar?','Ele compara os pontos que você marca em dias diferentes. Se disser quanto tempo leu, mostra também em horas.'],
 ['Leitura','Não gostei do livro. O que faço?','Toque em “Mudar de rota”. O livro sai da sua leitura e você pode voltar a ele quando quiser.'],
 ['Leitura','Já li este livro faz tempo. Como registro?','Abra a ficha dele e toque em “Já li”. Para vários de uma vez: Nós, “Já li”.'],
 ['Livros','O livro que eu quero não está aqui.','Em Nós, toque em “Incluir um livro”. Dá para usar o título, o código de barras ou a foto da capa.'],
 ['Livros','A capa ou a sinopse está errada.','Abra a ficha e toque em “✎ Capa”, “✎ Sinopse” ou “✎ Corrigir”.'],
 ['Livros','Por que um livro está em um país, se a história se passa em outro?','Vale o país com que a autoria se identifica, não o lugar da história.'],
 ...c?[['Pessoas','Como convido alguém?','Em Nós, toque em “Convidar alguém”. São 5 convites para ler junto e 5 só para usar o app. Cada um vale 7 dias.'],
 ['Pessoas','O que as outras pessoas veem de mim?','Só o que você abrir, além do apelido e do avatar. Em Nós, toque no nome da pessoa e escolha. Quando vocês leem juntas, ela vê tudo até terminarem.'],
 ['Pessoas','O que é a Sala de Leitura?','Até seis pessoas leem o mesmo livro, com conversa que avisa sobre spoiler. Ela fica na aba Lendo.'],
 ['Pessoas','Como ganho os selos?','Cada ilha da trilha dá um selo quando você passa por ela. Se alguém da sala estiver na mesma ilha, as duas ganham mais um. Eles ficam no seu diário.'],
 ['Pessoas','Posso parar de ler com alguém?','Sim. Em Nós, toque no nome da pessoa e em “Parar de ler com”. Os recados somem para as duas; suas leituras continuam suas.']]:[
 ['Vocês duas','O que a outra vê de mim?','Tudo o que você registra: leituras, notas, diário e listas. No diário, o que está mais adiante fica coberto até você tocar.'],
 ['Vocês duas','Posso marcar um livro pela outra?','Não. Cada uma marca só as próprias leituras.']],
 ['App','Como atualizo o app?','Em Nós, toque em “Atualizar o app”.'],
 ['App','Funciona sem internet?','Sim, com o que já foi aberto antes. O que você marcar é salvo quando a internet voltar.'],
 ['App','Os avisos aparecem na tela do celular?','Não. Eles ficam no sino 🔔, dentro do app.']]};
const minhasDuvidas=()=>{try{return JSON.parse(guarda.ler('volta-duvidas'))||[]}catch(e){return[]}},respostaDe=id=>loja.respostas?.[id];
function fDuvidas(){const lista=h('div',{class:'col'}),busca=h('input',{type:'search',id:'duvida-busca',placeholder:'Buscar uma dúvida','aria-label':'Buscar uma dúvida',oninput:()=>pinta()}),meus=minhasDuvidas(),ids=new Set(meus.map(x=>x.id)),base=[...DUVIDAS(),...Object.entries(loja.respostas||{}).filter(([k])=>!ids.has(k)).sort((a,b)=>b[1].em-a[1].em).map(([,x])=>['Perguntas de vocês',x.perg,x.resp])],
 um=(p,r,aberta)=>h('details',{class:'duvida',open:aberta||null},h('summary',{},p),h('p',{},r)),
 pinta=()=>{const q=limpo(busca.value).split(/\s+/).filter(x=>x.length>2),l=base.filter(x=>q.every(w=>limpo(x.join(' ')).includes(w))),por={};for(const x of l)(por[x[0]]||=[]).push(x);lista.replaceChildren(...l.length?Object.entries(por).flatMap(([a,v])=>[h('h3',{},a),...v.map(x=>um(x[1],x[2],q.length&&l.length<3))]):[h('p',{},'Não achei. Escreva sua pergunta aqui embaixo.')])};pinta();
 return[h('h2',{},'Dúvidas'),h('p',{},'Toque na pergunta para ver a resposta.'),busca,meus.length?h('div',{class:'col'},h('h3',{},'O que você perguntou'),meus.slice().reverse().map(x=>{const r=respostaDe(x.id);return um(x.txt,r?r.resp:'Esperando resposta. O sino avisa quando chegar.',!!r)})):null,lista,h('div',{class:'bloco col'},h('h3',{},'Não achou sua dúvida?'),h('button',{class:'forte',id:'perguntar',onclick:()=>abre(fPerguntar,true)},'Fazer uma pergunta')),h('button',{class:'lapis',onclick:abreTutorial},'Ver como usar o app')]}
function fPerguntar(){let indo=false;const t=h('textarea',{id:'duvida-txt',rows:5,maxlength:'500','aria-label':'Sua pergunta',placeholder:'Ex.: como troco meu avatar?'});return[h('h2',{},'Sua pergunta'),t,h('p',{class:'fraco'},loja.v2?'Ela vai sem o seu nome para quem cuida do app. Depois de respondida, a pergunta aparece em Dúvidas para todo mundo.':'O celular abre a lista de aplicativos para você escolher por onde mandar.'),h('button',{class:'forte salva',id:'duvida-envia',onclick:async()=>{const txt=t.value.trim();if(indo)return;if(txt.length<5){avisa('Escreva sua pergunta.');t.focus();return}
 if(!loja.v2){if(navigator.share)try{await navigator.share({text:'Dúvida sobre o app Volta ao mundo em livros: '+txt});volta()}catch(e){if(e?.name!=='AbortError')avisa('Não deu certo. Tente de novo.')}else{copia('Dúvida sobre o app Volta ao mundo em livros: '+txt,'Pergunta copiada. Cole na conversa.');volta()}return}
 indo=true;try{const id=novoId('d');await loja.poeDuvida(id,txt);guarda.pôr('volta-duvidas',JSON.stringify([...minhasDuvidas(),{id,txt}].slice(-20)));volta();avisa('Pergunta enviada.')}catch(e){avisa('Não enviou. Confira a internet e tente de novo.')}indo=false}},'Enviar')]}
/* ---------- o que mudou ---------- */
// Toda versão nova ganha uma linha aqui, a mais nova primeiro: [versão, para todos, só para o app com contas]. Curto e na língua de quem usa.
const MUDOU=[
 [57,[['🎲','O sorteio não repete livro antes de mostrar os outros do mesmo lugar.'],['🎨','Basta você gostar de um estilo do livro para ele ser sorteado. O que você marcar para evitar fica de fora.'],['👤','Depois de sortear, dá para escolher ler sozinha.'],['❓','A aba Nós ganhou “Como usar” e “Dúvidas”.'],['📚','Falta um livro na estante? Inclua pela aba Nós.']],[['💌','Agora são 5 convites de cada tipo, com o dia e a hora do envio.']]]
];
const versaoAqui=()=>parseInt(VERSAO,10)||0;
function fMudou(l=MUDOU.slice(0,3)){return[h('h1',{},'O que mudou'),l.map(([v,todos,contas],i)=>h('section',{class:'mudou'},l.length>1?h('h3',{},i?'Versão '+v:'Agora'):null,[...todos,...loja.v2?contas||[]:[]].map(([e,t])=>h('p',{},h('span',{'aria-hidden':'true'},e),h('span',{},t))))),h('button',{class:'forte',onclick:()=>volta()},'Entendi')]}
// Aparece uma vez depois de cada atualização. Quem acabou de chegar não vê: para essa pessoa, tudo é novo.
function mostraMudou(){const k='volta-mudou-'+(loja.uid||eu),g=guarda.ler(k),visto=Number(g)||0,agora=versaoAqui();if(g&&visto>=agora)return true;
 if(!eu||loja.chegou.size<COLECOES.length||loja.v2&&(!loja.gostoChegou||!meuGosto().nasc)||pilha.length||document.querySelector('dialog[open]'))return false;
 const usa=g||Object.keys(T.marcas).some(x=>x.endsWith('--'+eu)),l=g?MUDOU.filter(x=>x[0]>visto).slice(0,3):MUDOU.slice(0,1);guarda.pôr(k,String(agora));if(usa&&l.length)abre(()=>fMudou(l));return true}
function esperaMudou(n=0){setTimeout(()=>{if(!mostraMudou()&&n<30)esperaMudou(n+1)},700)}
