// Fonte de nuvem.js. Para gerar: npm run nuvem
import{initializeApp}from'firebase/app';
import{getAuth,GoogleAuthProvider,signInWithPopup,onAuthStateChanged,signOut,connectAuthEmulator,signInWithCredential}from'firebase/auth';
import{initializeFirestore,persistentLocalCache,collection,doc,onSnapshot,getDoc,getDocs,getDocsFromServer,getDocFromServer,setDoc,query,where,orderBy,startAfter,startAt,endAt,limit,writeBatch,connectFirestoreEmulator}from'firebase/firestore';
let auth,db,raiz;
const d=p=>doc(db,raiz+p),q=(p,f)=>f?query(collection(db,raiz+p),where(...f)):collection(db,raiz+p),junta=s=>{const o={};s.forEach(x=>o[x.id]=x.data());return o};
window.nuvem={
 abrir(cfg,amb,cb){const app=initializeApp(cfg);raiz='mundo/'+amb+'/';auth=getAuth(app);auth.languageCode='pt-BR';db=initializeFirestore(app,{localCache:persistentLocalCache()});
  if(SIMULADO){connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(db,'127.0.0.1',8085);window.entraSimulada=(sub,email)=>signInWithCredential(auth,GoogleAuthProvider.credential(JSON.stringify({sub,email,email_verified:true})))}
  onAuthStateChanged(auth,cb)},
 entrar:()=>signInWithPopup(auth,new GoogleAuthProvider().setCustomParameters({prompt:'select_account'})),
 sair:()=>signOut(auth),
 // Só quem está na lista do painel consegue ler isto: é quem pode começar sem convite.
 fundadora:async()=>{try{await getDoc(doc(db,'membros',auth.currentUser.uid));return true}catch(e){if(e?.code==='permission-denied')return false;throw e}},
 // Registros do app de antes das contas: ficam onde estavam, só são lidos. A coleção migracao guarda o andamento.
 antigos:async c=>junta(await getDocsFromServer(collection(db,c))),
 antigo:async(c,id)=>{const x=await getDocFromServer(doc(db,c,id));return x.exists()?x.data():null},
 poeAntigo:(c,id,v)=>setDoc(doc(db,c,id),v),
 listaJa:async p=>junta(await getDocsFromServer(q(p))),
 ouvir:(p,fn,erro,f)=>onSnapshot(q(p,f),s=>fn(junta(s)),erro),
 ouvirUm:(p,fn,erro)=>onSnapshot(d(p),{includeMetadataChanges:true},s=>fn(s.exists()?s.data():null,s.metadata.fromCache),erro),
 lista:async(p,f)=>junta(await getDocs(q(p,f))),
 // Aos poucos: n registros por vez, do mais novo para o mais antigo; e a busca pelo começo de um texto.
 pagina:async(p,campo,n,depois)=>junta(await getDocs(query(collection(db,raiz+p),orderBy(campo,'desc'),...depois?[startAfter(depois)]:[],limit(n)))),
 procura:async(p,campo,ini,n)=>junta(await getDocs(query(collection(db,raiz+p),orderBy(campo),startAt(ini),endAt(ini+'\uf8ff'),limit(n)))),
 ler:async p=>{const x=await getDoc(d(p));return x.exists()?x.data():null},
 // Cada passo: ['põe'|'muda'|'tira', caminho, valor]. Ou grava tudo, ou nada.
 lote(l){const b=writeBatch(db);for(const[o,p,v]of l)o==='tira'?b.delete(d(p)):o==='muda'?b.update(d(p),v):b.set(d(p),v);return b.commit()}
};
