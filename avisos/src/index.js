// Avisos do Volta ao mundo em livros. Sem senha no código: a chave nasce na primeira visita e fica em CAIXA.
const te = new TextEncoder(), td = new TextDecoder();
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const de64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const junta = (...l) => { const r = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { r.set(x, i); i += x.length } return r };
const MAXAPARELHOS = 5, SERVICOS = /^https:\/\/([a-z0-9-]+\.)*(googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)\//;

// Só estes textos existem: quem chama escolhe o tipo, nunca escreve a mensagem.
const TEXTOS = {
  recado: t => 'mandou um recado sobre ' + t, postal: t => 'mandou um postal de ' + t, reacao: t => 'reagiu ao seu recado em ' + t,
  novidade: () => 'reagiu a uma novidade sua', junto: t => 'quer ler com você: ' + t, terminou: t => 'terminou de ler ' + t,
  chamou: t => 'chamou você para a sala de ' + t, fala: t => 'escreveu na sala de ' + t, aceitou: () => 'agora lê com você', segue: () => 'quer seguir você', seguiu: () => 'aceitou seu pedido para seguir', teste: () => ''
};

let chaves = null;
async function chave(env) {
  if (chaves) return chaves;
  let g = await env.CAIXA.get('chave', 'json');
  if (!g) {
    const p = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    g = { publica: b64(await crypto.subtle.exportKey('raw', p.publicKey)), privada: await crypto.subtle.exportKey('jwk', p.privateKey) };
    await env.CAIXA.put('chave', JSON.stringify(g));
    g = await env.CAIXA.get('chave', 'json') || g;
  }
  return chaves = { publica: g.publica, privada: await crypto.subtle.importKey('jwk', g.privada, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']) };
}

let certos = null, certosAte = 0;
async function quemE(req, env) {
  const t = (req.headers.get('authorization') || '').replace(/^Bearer /, ''), p = t.split('.');
  if (p.length !== 3) return null;
  try {
    const cab = JSON.parse(td.decode(de64(p[0]))), c = JSON.parse(td.decode(de64(p[1]))), agora = Date.now() / 1000;
    if (c.aud !== env.PROJETO || c.iss !== 'https://securetoken.google.com/' + env.PROJETO || !c.sub || c.exp < agora || c.iat > agora + 300) return null;
    if (env.SIMULADO !== 'sim') {
      if (cab.alg !== 'RS256') return null;
      if (!certos || Date.now() > certosAte || !certos.some(k => k.kid === cab.kid)) { certos = (await (await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')).json()).keys; certosAte = Date.now() + 36e5 }
      const k = certos.find(k => k.kid === cab.kid); if (!k) return null;
      const pub = await crypto.subtle.importKey('jwk', k, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
      if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', pub, de64(p[2]), te.encode(p[0] + '.' + p[1]))) return null;
    }
    return { uid: c.sub, token: t };
  } catch (e) { return null }
}

// Lê o banco com a permissão de quem está enviando: as regras do Firestore continuam valendo.
const valor = v => v?.arrayValue ? (v.arrayValue.values || []).map(valor) : v ? Object.values(v)[0] : undefined;
async function le(env, q, caminho) {
  const r = await fetch((env.BANCO || 'https://firestore.googleapis.com') + '/v1/projects/' + env.PROJETO + '/databases/(default)/documents/mundo/app/' + caminho, { headers: { authorization: 'Bearer ' + q.token } });
  if (!r.ok) return null;
  return Object.fromEntries(Object.entries((await r.json()).fields || {}).map(([k, v]) => [k, valor(v)]));
}

const hmac = async (k, d) => new Uint8Array(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', k, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), d));
const deriva = async (sal, ikm, info, n) => (await hmac(await hmac(sal, ikm), junta(info, new Uint8Array([1])))).slice(0, n);
// RFC 8291: só o celular que vai receber consegue abrir o aviso.
async function fecha(sub, texto) {
  const dele = de64(sub.keys.p256dh), par = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const meu = new Uint8Array(await crypto.subtle.exportKey('raw', par.publicKey)), comum = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', dele, { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, par.privateKey, 256));
  const ikm = await deriva(de64(sub.keys.auth), comum, junta(te.encode('WebPush: info\0'), dele, meu), 32), sal = crypto.getRandomValues(new Uint8Array(16));
  const cek = await deriva(sal, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await deriva(sal, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']), junta(te.encode(texto), new Uint8Array([2]))));
  return junta(sal, new Uint8Array([0, 0, 16, 0, meu.length]), meu, c);
}
async function manda(env, sub, texto) {
  const { publica, privada } = await chave(env), c = b64(te.encode('{"typ":"JWT","alg":"ES256"}')) + '.' + b64(te.encode(JSON.stringify({ aud: new URL(sub.endpoint).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: env.SITE + env.PASTA })));
  const jwt = c + '.' + b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, privada, te.encode(c)));
  const r = await fetch(sub.endpoint, { method: 'POST', headers: { authorization: 'vapid t=' + jwt + ', k=' + publica, 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: '172800', urgency: 'high' }, body: await fecha(sub, texto) });
  return r.status;
}
const aparelhos = async (env, uid) => await env.CAIXA.get('ap:' + uid, 'json') || [];
const guarda = (env, uid, l) => l.length ? env.CAIXA.put('ap:' + uid, JSON.stringify(l)) : env.CAIXA.delete('ap:' + uid);
async function entrega(env, uid, aviso) {
  const l = await aparelhos(env, uid); if (!l.length) return 0;
  const s = await Promise.all(l.map(x => manda(env, x, JSON.stringify(aviso)).catch(() => 0)));
  // Celular que desligou os avisos ou apagou o app sai da lista.
  if (s.some(x => x === 404 || x === 410)) await guarda(env, uid, l.filter((_, i) => s[i] !== 404 && s[i] !== 410));
  return s.filter(x => x >= 200 && x < 300).length;
}
const bom = u => typeof u === 'string' && /^[A-Za-z0-9]{1,128}$/.test(u);

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url), cors = { 'access-control-allow-origin': env.SITE, 'access-control-allow-headers': 'authorization,content-type', 'access-control-allow-methods': 'GET,POST', 'access-control-max-age': '86400', vary: 'origin' };
    const diz = (x, s = 200) => new Response(JSON.stringify(x), { status: s, headers: { ...cors, 'content-type': 'application/json;charset=utf-8', 'cache-control': 'no-store' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    try {
      if (req.method === 'GET' && u.pathname === '/') { await chave(env); return new Response('Avisos do Volta ao mundo em livros: tudo funcionando. Copie o endereço desta página.', { headers: { 'content-type': 'text/plain;charset=utf-8' } }) }
      if (req.method === 'GET' && u.pathname === '/chave') return diz({ chave: (await chave(env)).publica });
      if (req.method !== 'POST') return diz({ erro: 'não existe' }, 404);
      const q = await quemE(req, env); if (!q) return diz({ erro: 'entre na conta' }, 401);
      const t = await req.text(); if (t.length > 4000) return diz({ erro: 'grande demais' }, 413);
      const x = JSON.parse(t || '{}');
      if (u.pathname === '/liga') {
        const s = x.sub; if (typeof s?.endpoint !== 'string' || !(env.SIMULADO === 'sim' || SERVICOS.test(s.endpoint)) || de64(s.keys?.p256dh || '').length !== 65 || de64(s.keys?.auth || '').length !== 16) return diz({ erro: 'aparelho inválido' }, 400);
        // Entrar no app já é por convite; aqui só recebe quem tem conta nele.
        if (!await le(env, q, 'pessoas/' + q.uid)) return diz({ erro: 'sem conta' }, 403);
        const l = await aparelhos(env, q.uid);
        await guarda(env, q.uid, [{ endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } }, ...l.filter(y => y.endpoint !== s.endpoint)].slice(0, MAXAPARELHOS)); return diz({ ok: true });
      }
      if (u.pathname === '/desliga') { await guarda(env, q.uid, (await aparelhos(env, q.uid)).filter(y => y.endpoint !== x.endpoint)); return diz({ ok: true }) }
      // Teste com o app fechado: responde já e manda depois, dando tempo de sair do app.
      if (u.pathname === '/teste' && x.depois === true) {
        const n = (await aparelhos(env, q.uid)).length;
        if (n) ctx.waitUntil(new Promise(r => setTimeout(r, 20000)).then(() => entrega(env, q.uid, { t: 'Volta ao mundo em livros', c: 'Chegou com o app fechado. Tudo certo.', k: 'teste' })).catch(() => 0));
        return diz({ foi: n });
      }
      if (u.pathname === '/teste') return diz({ foi: await entrega(env, q.uid, { t: 'Volta ao mundo em livros', c: 'Os avisos estão funcionando neste celular.', k: 'teste' }) });
      if (u.pathname === '/avisa') {
        const para = [...new Set(Array.isArray(x.para) ? x.para : [])].filter(y => bom(y) && y !== q.uid).slice(0, 10), frase = TEXTOS[x.tipo];
        if (!para.length || !Object.hasOwn(TEXTOS, x.tipo) || x.tipo === 'teste') return diz({ erro: 'pedido inválido' }, 400);
        const eu = await le(env, q, 'pessoas/' + q.uid); if (!eu) return diz({ erro: 'sem conta' }, 403);
        const livro = String(x.livro || '').replace(/\s+/g, ' ').trim().slice(0, 80), corpo = frase(livro ? '“' + livro + '”' : 'um livro');
        const sala = x.sala && /^[A-Za-z0-9]{1,60}$/.test(x.sala) ? await le(env, q, 'salas/' + x.sala) : null;
        // Seguir: o aviso só sai se o pedido (ou o aceite) existe mesmo.
        const segue = x.tipo === 'segue' ? async y => !!await le(env, q, 'segue/' + q.uid + '_' + y) : x.tipo === 'seguiu' ? async y => (await le(env, q, 'segue/' + y + '_' + q.uid))?.ok === true : null;
        const laco = async y => !!await le(env, q, 'lacos/' + [q.uid, y].sort().join('_'));
        // Postal e recado também vão para quem aceitou a pessoa como seguidora.
        const sigo = async y => (await le(env, q, 'segue/' + q.uid + '_' + y))?.ok === true;
        const pode = async y => segue ? segue(y) : sala ? [...sala.pessoas || [], ...sala.chamadas || []].includes(y) : !x.sala && (await laco(y) || ['postal', 'recado'].includes(x.tipo) && await sigo(y));
        const foi = await Promise.all(para.map(async y => await pode(y) ? entrega(env, y, { t: String(eu.nome || 'Alguém').slice(0, 30), c: corpo, k: x.tipo + (x.sala || '') + livro }) : 0));
        return diz({ foi: foi.reduce((a, b) => a + b, 0) });
      }
      return diz({ erro: 'não existe' }, 404);
    } catch (e) { return diz({ erro: 'falhou' }, 500) }
  }
};
