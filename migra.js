/* ---------- do app de duas pessoas para o app com contas ----------
   Cada uma traz os próprios registros na primeira vez que entra. Os antigos não são apagados nem alterados.
   Pode parar no meio e recomeçar: o que já chegou não é gravado de novo. */
const migra={
 // Estante: capas, sinopses e livros incluídos serviam às duas, então cada uma leva todos. Sem isso, sumiria livro já lido.
 DASDUAS:['sugestoes','capas','sinopses','correcoes','mec'],
 dono:v=>v.de||v.por||v.quem||'eu',
 // Quem ela era no app antigo ('eu' ou 'prima') e tudo o que estava guardado lá.
 async antes(uid){const m=await nuvem.antigos('membros'),outro=Object.entries(m).find(([u])=>u!==uid);let q=m[uid]?.quem||'';if(!q&&outro)q=outro[1].quem==='eu'?'prima':'eu';
  const old={};await Promise.all(COLECOES.map(async c=>{old[c]=await nuvem.antigos(c)}));return{q,outro:outro&&outro[1].quem!==q?outro[0]:'',old}},
 // Só pergunta ao servidor até saber a resposta; depois fica anotado no aparelho.
 async falta(uid){const k='volta-trazido-'+uid;if(guarda.ler(k))return false;if(!await nuvem.fundadora()){guarda.pôr(k,'convidada');return false}
  const m=await nuvem.antigos('membros'),outro=Object.entries(m).find(([u])=>u!==uid),q=m[uid]?.quem||(outro?outro[1].quem==='eu'?'prima':'eu':'');if(!q){guarda.pôr(k,'nada');return false}
  if((await nuvem.antigo('migracao',q))?.uid===uid){guarda.pôr(k,q);return false}return true},
 limpa(c,v){const x={...v};for(const k of['quem','de','por'])if(k in x)x[k]='eu';if(c==='impressoes')x.so=x.so===true;return x},
 // Lista [coleção, nome, valor] do que é dela.
 separa(q,old){const r=[],fim='--'+q;for(const c of COLECOES)for(const[id,v]of Object.entries(old[c]||{})){if(!v||typeof v!=='object')continue;
   if(COMDONA.has(c)){if(id.endsWith(fim))r.push([c,id.slice(0,-fim.length),this.limpa(c,v)])}
   else if(c==='lendo'){if(id===q)r.push([c,'solo',this.limpa(c,v)])}
   else if(c==='perfis'){if(id===q){const{ap,av,quem,...x}=v;r.push([c,'meu',x])}}
   else if(['duplas','comentarios','postais','reacoes'].includes(c))continue;
   else if(c==='itens'){if(old.listas[v.lista||id.split('--')[0]]?.de===q)r.push([c,id,this.limpa(c,v)])}
   else if(this.DASDUAS.includes(c)||this.dono(v)===q)r.push([c,id,this.limpa(c,v)])}
  return r},
 // Grava em lotes pequenos, porque as regras conferem a conta a cada registro.
 async grava(l,diz=()=>{}){const lotes=[];let at=[],peso=0;for(const x of l){const p=JSON.stringify(x[2]).length;if(at.length>=18||at.length&&peso+p>3e6){lotes.push(at);at=[];peso=0}at.push(x);peso+=p}if(at.length)lotes.push(at);
  let n=0,i=0;await Promise.all([1,2,3].map(async()=>{while(i<lotes.length){const x=lotes[i++];await nuvem.lote(x);n+=x.length;diz(n,l.length)}}))},
 async meus(uid,p,a,diz){a=a||await this.antes(uid);const{q,outro,old}=a,k='volta-trazido-'+uid,casa='pessoas/'+uid+'/';if(!q){guarda.pôr(k,'nada');return}
  const l=this.separa(q,old),tem={},jt=old.lendo.juntas?.id;
  // O livro lido em dupla só volta para a dupla quando a outra entra. Até lá, aparece como leitura solo.
  if(jt&&!old.lendo[q]?.id&&!old.marcas[jt+'--'+q]?.on&&!old.rotas[jt+'--'+q]?.on){const i=l.findIndex(x=>x[0]==='lendo');if(i>=0)l.splice(i,1);l.push(['lendo','solo',{id:jt,quem:'eu',em:Date.now()}])}for(const c of new Set(l.map(x=>x[0])))tem[c]=await nuvem.listaJa(casa+c);
  await this.grava(l.filter(([c,id])=>!tem[c][id]).map(([c,id,v])=>['põe',casa+c+'/'+id,v]),diz);
  // As fotos das páginas são pesadas: vêm uma a uma.
  const fotos=l.filter(([c,,v])=>c==='trechos'&&v.mini);for(const[,id]of fotos){if(await nuvem.ler(casa+'fotos/'+id))continue;const f=await nuvem.antigo('fotos',id);if(f)await nuvem.lote([['põe',casa+'fotos/'+id,this.limpa('fotos',f)]])}
  // Confere no servidor antes de dar por terminado.
  for(const c in tem){const ha=await nuvem.listaJa(casa+c);if(l.some(x=>x[0]===c&&!ha[x[1]]))throw Error('faltou '+c)}
  const j=old.lendo.juntas?.id;if(j&&outro&&!await nuvem.ler(casa+'libera/'+outro))await nuvem.lote([['põe',casa+'libera/'+outro,{junto:j}]]);
  await nuvem.poeAntigo('membros',uid,{quem:q});
  await nuvem.poeAntigo('migracao',q,{uid,em:Date.now()});guarda.pôr(k,q);
  if(q!=='eu')for(const x of['volta-visto-','volta-saiu-'])if(guarda.ler(x+q))guarda.pôr(x+'eu',guarda.ler(x+q))},
 /* A ligação entre as duas se refaz sozinha: a primeira que entra deixa um convite guardado, a segunda aceita. */
 indo:false,
 async liga(){const uid=loja.uid,q=guarda.ler('volta-trazido-'+uid),k='volta-dupla-'+uid;if(this.indo||!['eu','prima'].includes(q)||guarda.ler(k)||!navigator.onLine)return;this.indo=true;
  try{const m=await nuvem.antigo('migracao','laco'),sela=async outro=>{if(!m?.feito)await nuvem.poeAntigo('migracao','laco',{...m,feito:true,uids:[uid,outro],em:Date.now()});await this.comum(uid,outro,q);guarda.pôr(k,'1')};
   const outro=m?.feito?m.uids.find(u=>u!==uid):Object.keys(await nuvem.antigos('membros')).find(u=>u!==uid);
   if(outro&&await nuvem.ler('lacos/'+[uid,outro].sort().join('_')).catch(()=>null)){await sela(outro);return}
   // Se já se desligaram depois, fica como elas quiseram.
   if(m?.feito){guarda.pôr(k,'1');return}
   if(m&&m.de!==uid){const x=await loja.veConvite(m.codigo,uid);if(!x.ruim){await loja.aceita(uid,x,null);await sela(m.de);return}}
   if(m?.de===uid){const c=await nuvem.ler('convites/'+m.codigo);if(c?.por){await sela(c.por);return}if(c&&c.ate.toMillis()>Date.now())return;if(c)await loja.cancela({codigo:m.codigo,n:c.vaga})}
   const livre=(await loja.convites()).filter(x=>!x.codigo&&tipoConvite(x.n)==='ja').at(-1);if(livre)await nuvem.poeAntigo('migracao','laco',{codigo:await loja.convida(livre.n),de:uid,em:Date.now()})
  }catch(e){}finally{this.indo=false}},
 // O que era das duas: leitura em dupla, listas em comum, recados, postais e reações.
 async comum(uid,outro,q){const eu1='comum-'+q;if(await nuvem.antigo('migracao',eu1))return;const ja=await nuvem.antigo('migracao','comum'),de={[q]:uid,[q==='eu'?'prima':'eu']:outro},f=s=>String(s).split('--').map(x=>de[x]||x).join('--'),laco='lacos/'+[uid,outro].sort().join('_')+'/',l=[];
  const old={};await Promise.all(['duplas','reacoes','comentarios','postais','listas','itens','lendo'].map(async c=>{old[c]=await nuvem.antigos(c)}));
  const poe=(c,id,v)=>l.push([c,id,loja.troca(v,f)]);
  for(const c of['comentarios','postais'])for(const[id,v]of Object.entries(old[c]))if(this.dono(v)===q)poe(c,id,{...v,quem:q});
  if(!ja){for(const c of['duplas','reacoes'])for(const[id,v]of Object.entries(old[c]))poe(c,f(id),v);
   for(const[id,v]of Object.entries(old.listas))if(v.de==='juntas')poe('listas',id,v);for(const[id,v]of Object.entries(old.itens))if(old.listas[v.lista||id.split('--')[0]]?.de==='juntas')poe('itens',id,v);
   if(old.lendo.juntas?.id)poe('lendo','juntas',old.lendo.juntas)}
  const tem={};for(const c of new Set(l.map(x=>x[0])))tem[c]=await nuvem.listaJa(laco+c);
  await this.grava(l.filter(([c,id])=>!tem[c][id]).map(([c,id,v])=>['põe',laco+c+'/'+id,v]));
  const j=(await nuvem.ler(laco+'lendo/juntas'))?.id;if(j&&j===old.lendo.juntas?.id){const meu=await nuvem.ler('pessoas/'+uid+'/libera/'+outro);if(meu?.junto!==j)await nuvem.lote([['põe','pessoas/'+uid+'/libera/'+outro,{...meu,junto:j}]])}
  await nuvem.poeAntigo('migracao',eu1,{em:Date.now()});if(!ja)await nuvem.poeAntigo('migracao','comum',{em:Date.now()})}
};
