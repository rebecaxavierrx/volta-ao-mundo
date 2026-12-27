// Fonte de nuvem.js. Para gerar: npm run nuvem
import{initializeApp}from'firebase/app';
import{getAuth,GoogleAuthProvider,signInWithPopup,onAuthStateChanged,signOut}from'firebase/auth';
import{initializeFirestore,persistentLocalCache,collection,doc,onSnapshot,setDoc,deleteDoc,getDoc,getDocsFromServer}from'firebase/firestore';
let auth,db;
window.nuvem={
 abrir(cfg,cb){const app=initializeApp(cfg);auth=getAuth(app);auth.languageCode='pt-BR';db=initializeFirestore(app,{localCache:persistentLocalCache()});onAuthStateChanged(auth,cb)},
 entrar:()=>signInWithPopup(auth,new GoogleAuthProvider().setCustomParameters({prompt:'select_account'})),
 sair:()=>signOut(auth),
 async quem(){const d=await getDoc(doc(db,'membros',auth.currentUser.uid));return d.exists()?d.data().quem:null},
 // Lugares já ocupados por outras contas.
 async ocupados(){const o=[];(await getDocsFromServer(collection(db,'membros'))).forEach(d=>{if(d.id!==auth.currentUser.uid)o.push(d.data().quem)});return o},
 souEu:q=>setDoc(doc(db,'membros',auth.currentUser.uid),{quem:q}),
 ouvir:(c,fn,erro)=>onSnapshot(collection(db,c),s=>{const o={};s.forEach(d=>o[d.id]=d.data());fn(o)},erro),
 ler:async(c,id)=>{const d=await getDoc(doc(db,c,id));return d.exists()?d.data():null},
 gravar:(c,id,v)=>setDoc(doc(db,c,id),v),
 apagar:(c,id)=>deleteDoc(doc(db,c,id))
};
