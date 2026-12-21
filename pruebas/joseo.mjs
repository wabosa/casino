// Joseo y visitas de BuckMe. Uso: node pruebas/joseo.mjs src [reglas|visitas|dinero]   (sin parte, las hace todas)
import fs from 'fs';import vm from 'vm';import assert from 'assert';
const src=process.argv[2]||'src',parte=process.argv[3],toca=x=>!parte||parte===x;
const code=fs.readFileSync(src+'/patrimonio.js','utf8'),shell=fs.readFileSync(src+'/shell.html','utf8');
const wallet=shell.slice(shell.indexOf('window.casinoWallet='),shell.indexOf('// sonido: activado por defecto'));
const guion=new vm.Script(wallet+code);
// mundo de mentira con reloj propio. dado: si se da, los sorteos salen de ahí en vez del azar de verdad
function world(store={},dado=null){let t=1.7e12;const cola=dado?[...dado]:null;
  const ls={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
  class D extends Date{static now(){return t}}
  const azar={getRandomValues(a){const x=cola&&cola.length?cola.shift():Math.random();a[0]=Math.floor(x*4294967295);return a}};
  const w={localStorage:ls,crypto:azar,Date:D,Math,JSON,Object,Uint32Array,String,addEventListener(){}};w.window=w;
  vm.createContext(w);guion.runInContext(w);
  return{P:w.casinoPatrimonio,W:w.casinoWallet,store,seg:s=>{t+=s*1000},dados:(...x)=>cola.push(...x),ahora:()=>t}}
let n=0;const test=(name,f)=>{f();n++;console.log('  ok  '+name)};
const near=(a,b,e=1)=>assert(Math.abs(a-b)<=e,`${a} != ${b}`);
const rico=(c=1e7,...r)=>{const x=world(...r);x.W.set(c);return x};
const guarda=x=>{x.store.casinoDemoPatrimonio=JSON.stringify(x.P.state)};

if(toca('reglas')){console.log('ZAPATILLAS');
test('una partida guardada de antes entra sin joseo y sin perder nada',()=>{const viejo={v:1,props:{trastero:{l:1,paid:600000,who:null,acc:0,t0:1.7e12,t1:1.7e12}},cards:{gestora:2},prizes:{},opened:3,rank:1};
  const{P}=world({casinoDemoPatrimonio:JSON.stringify(viejo)});assert.equal(P.have('gestora'),2);assert.equal(P.owned('trastero').l,1);assert.equal(P.nivel('zap'),1);assert.equal(P.ev(),null);assert.equal(P.zap().pares,0)});
test('comprar un lote cobra tres pares y no deja comprar otro encima',()=>{const{P,W}=rico();const b=W.get();assert(P.zapCompra(0).ok);assert.equal(b-W.get(),9000);assert.equal(P.zap().pares,3);assert.equal(P.zap().gente,5);assert.equal(P.zapCompra(0).ok,false);assert.equal(rico().P.zapCompra(1).ok,false)});
test('sin saldo o con dinero de recarga no se compra',()=>{const a=world();a.W.set(5000);assert.equal(a.P.zapCompra(0).why,'saldo');const b=world();b.W.set(0);b.W.refill(100000);assert.equal(b.P.zapCompra(0).why,'recarga')});
test('vender suma lo ofrecido, resta un par y pasa al siguiente',()=>{const{P,W}=rico();P.zapCompra(0);let v=0;while(P.zap().pares&&P.zap().gente){const c=P.zapCliente(),b=W.get(),p=P.zap().pares,r=P.zapVale();if(r.vendido){v++;assert.equal(W.get()-b,c.o);assert.equal(P.zap().pares,p-1)}else assert.equal(c.t,'visto')}assert(v>0)});
test('pedir más nunca pasa del tope y a veces espanta',()=>{let se=0,sube=0;const x=rico(),{P}=x;for(let i=0;i<1500;i++){P.state.jos.zap={m:0,pares:0,gente:0,cli:null};guarda(x);x.W.set(1e7);P.zapCompra(0);const c={...P.zapCliente()};let o=c.o;for(let k=0;k<8;k++){const r=P.zapMas();if(!r.queda){se++;assert.equal(P.zap().gente,4);break}assert(r.oferta>=o&&r.oferta<=c.m);if(r.oferta>o)sube++;o=r.oferta}}assert(se>1000&&sube>500)});
test('el mismo comprador sigue ahí al recargar la página',()=>{const a=rico();a.P.zapCompra(0);const c={...a.P.zapCliente()};const b=world(a.store);assert.deepEqual({...b.P.zapCliente()},c)});
test('sin interesados: se renueva el anuncio o se liquida',()=>{const{P,W}=rico();P.zapCompra(0);for(let i=0;i<5;i++){P.zapCliente();P.zapPasa()}assert.equal(P.zapCliente(),null);assert.equal(P.zap().pares,3);let b=W.get();assert(P.zapRenueva().ok);assert.equal(b-W.get(),900);assert.equal(P.zap().gente,3);
  for(let i=0;i<3;i++){P.zapCliente();P.zapPasa()}b=W.get();assert(P.zapLiquida().ok);assert.equal(W.get()-b,4500);assert.equal(P.zap().pares,0);assert(P.zapCompra(0).ok)});

console.log('RAP');
test('un tema de 100 deja €120 en siete minutos y no más',()=>{const{P,W,seg}=rico();P.rapPublica('x',100,1);assert.equal(P.rapPend(),0);seg(60);const a=P.rapPend();assert(a>0);seg(300);assert(P.rapPend()<11900);seg(60);near(P.rapPend(),12000);seg(9999);near(P.rapPend(),12000);const b=W.get();P.rapCobra();near(W.get()-b,12000);assert.equal(P.temas().length,0);assert.equal(P.rapCobra().ok,false)});
test('cobrar a medias no pierde ni repite dinero',()=>{const{P,W,seg}=rico();const b=W.get();P.rapPublica('x',80,1);for(let i=0;i<30;i++){seg(26);P.rapCobra()}seg(100);P.rapCobra();near(W.get()-b,12000*Math.pow(.8,1.4),2)});
test('como mucho tres temas a la vez',()=>{const{P,seg}=rico();for(let i=0;i<3;i++)assert(P.rapPublica('t'+i,50,1).ok);assert.equal(P.rapPublica('t',50,1).ok,false);seg(800);assert.equal(P.rapPublica('t',50,1).ok,false);P.rapCobra();assert(P.rapPublica('t',50,1).ok)});
test('los bots multiplican solo lo que queda por sonar',()=>{const{P,seg}=rico();P.rapPublica('x',100,1);seg(210);const a=P.rapPend(),h=P.heat();P.rapBots(0);near(P.rapPend(),a,1);assert(P.heat()>h);seg(250);near(P.rapPend(),a+(12000-a)*1.7,3);assert.equal(P.rapBots(0).ok,false)});
test('dos bots y una promo por tema, y ya',()=>{const{P}=rico();P.rapPublica('x',100,1);assert(P.rapBots(0).ok);assert(P.rapBots(0).ok);assert.equal(P.rapBots(0).ok,false);assert(P.rapPromo(0).ok);assert.equal(P.rapPromo(0).ok,false)});

console.log('PLANTACIÓN');
test('sin agua no crece, y con agua tarda cuatro minutos',()=>{const{P,seg}=rico();P.plantar(0);seg(9999);const f=P.maceta(0).f;near(f,.3*55/240,.001);assert.equal(P.maceta(0).a,0);for(let i=0;i<5;i++){assert(P.regar(0,.95).ok);seg(50)}assert(P.maceta(0).f>=.999);assert(P.cosechar(0).ok);assert.equal(P.maceta(0),null)});
test('la franja buena es más estrecha: 0,80 ya se queda corto',()=>{const{P}=rico();P.plantar(0);assert.equal(P.regar(0,.8).r,'corto');const y=rico();y.P.plantar(0);assert.equal(y.P.regar(0,.83).r,'bien')});
test('cada euro de semilla, bien llevado, vuelve multiplicado por unos ocho',()=>{const{P,seg}=rico();P.plantar(0);while(P.maceta(0).f<1){P.regar(0,.9);seg(45)}const g=P.cosechar(0).g,bolsas=Math.floor(g/P.GRAMOS),r=bolsas*.8*P.BOLSA*1.12/P.SEMILLA;assert(r>=7&&r<=9.5,'sale a '+r.toFixed(1))});
test('regar bien da más, encharcar da menos',()=>{const g=h=>{const{P,seg}=rico();P.plantar(0);while(P.maceta(0).f<1){P.regar(0,h);seg(60)}return P.cosechar(0).g};assert(g(.9)>g(.6));assert(g(.6)>g(1.1));assert(g(.9)<=25)});
test('no se cosecha antes de tiempo ni se planta encima',()=>{const{P}=rico();P.plantar(0);assert.equal(P.cosechar(0).ok,false);assert.equal(P.plantar(0).ok,false);assert.equal(P.plantar(3).ok,false)});
test('empaquetar gasta 5 g por bolsa y pierde las mal cerradas',()=>{const x=rico();x.P.state.jos.plan.g=23;guarda(x);assert.equal(x.P.porEmpaquetar(),4);x.P.empaquetar(4,3);assert.equal(x.P.plan().g,3);assert.equal(x.P.plan().bol,3);assert.equal(x.P.empaquetar(4,4).ok,false)});
test('se vende a quien tiene pedido y luego entra otro',()=>{const x=rico();x.P.state.jos.plan.bol=20;guarda(x);const o={...x.P.pedidos()[0]},b=x.W.get();assert(x.P.vender(0).ok);assert.equal(x.W.get()-b,o.n*o.p);assert.equal(x.P.plan().bol,20-o.n);assert.equal(x.P.vender(0).ok,false);x.seg(13);assert(x.P.pedidos()[0].q)});
test('subir de nivel cuesta, añade macetas y no mata lo plantado',()=>{const{P,W,seg}=rico();P.plantar(0);P.regar(0,.9);seg(30);const f=P.maceta(0).f,b=W.get();assert(P.sube('plan').ok);assert.equal(b-W.get(),150000);near(P.maceta(0).f,f,.001);assert(P.plantar(3).ok);assert.equal(P.plantar(4).ok,false);P.sube('plan');near(P.maceta(0).f,f,.001);assert(P.plantar(5).ok);assert.equal(P.sube('plan').ok,false)});

}
if(toca('visitas')){console.log('VISITAS');
const con=(k,x=rico(1e7))=>{const{P}=x;if(k==='marca')P.zapCompra(0);if(k==='purga'){P.rapPublica('a',90,1);P.rapPublica('b',90,1);P.rapBots(0);P.rapBots(1)}if(k==='averia'){P.buy('trastero');P.improve('trastero')}if(k==='redada'){P.plantar(0);P.plantar(1);P.state.jos.plan.bol=10;P.state.jos.plan.g=20;guarda(x);for(const i of [0,1])P.regar(i,.95);x.seg(70)}return x};
const IDS=['hacienda','redada','marca','purga','averia','cunado'];
test('quien no usa BuckMe no recibe visitas; quien lo usa, sí',()=>{const a=rico();for(let i=0;i<9000;i++){a.seg(1);assert.equal(a.P.evPaso(1000,true),null)}const b=con('marca');let v=0;for(let i=0;i<4000&&!v;i++){b.seg(1);if(b.P.evPaso(1000,true))v=i}assert(v>0)});
test('sin nadie delante no empieza ninguna',()=>{const x=con('marca');for(let i=0;i<9000;i++){x.seg(1);assert.equal(x.P.evPaso(1000,false),null)}});
test('cada visita: rumor, puerta y, si no haces nada, el golpe entero una sola vez',()=>{for(const k of IDS){const x=con(k),{P}=x;assert(P.evFuerza(k).ok,k);assert.equal(P.ev().fase,'rumor');x.seg(74);assert.equal(P.evPaso(1000,true),null);x.seg(2);const g=P.evPaso(1000,true);
    if(k==='marca'||k==='redada'||k==='purga'||k==='averia'||k==='hacienda'||k==='cunado')assert.equal(g.q,'golpe',k);x.seg(46);const f=x.W.free(),r=P.riesgo(k,P.ev().id),t=P.evPaso(1000,true);assert.equal(t.q,'tarde');assert.equal(P.ev(),null);
    if(['hacienda','averia','cunado'].includes(k)){near(f-x.W.free(),r,2);assert(t.perdido>0)}else assert.equal(f,x.W.free());
    if(k==='marca')assert.equal(P.zap().pares,0);if(k==='purga')assert.equal(P.temas().length,0);if(k==='redada'){assert.equal(P.maceta(0),null);assert.equal(P.plan().bol,0);assert.equal(P.plan().g,0)}assert.equal(P.evPaso(1000,true),null)}});
test('defenderse del todo no cuesta nada',()=>{for(const k of IDS){const x=con(k),{P}=x;P.evFuerza(k);x.seg(76);P.evPaso(1000,true);P.evEmpieza();const f=x.W.get(),z=P.zap().pares,b=P.plan().bol,r=P.evPara(1);assert(r.ok);assert.equal(r.perdido,0);assert.equal(x.W.get(),f);assert.equal(P.zap().pares,z);assert.equal(P.plan().bol,b);if(k==='purga')assert.equal(P.temas().length,2);assert.equal(P.ev(),null)}});
test('defenderse a medias quita la mitad',()=>{const x=con('hacienda');x.P.evFuerza('hacienda');x.seg(76);x.P.evPaso(1,true);const f=x.W.free();x.P.evPara(.5);near(f-x.W.free(),f*.05,2);const y=con('redada');y.P.evFuerza('redada');y.seg(76);y.P.evPaso(1,true);const r=y.P.evPara(.5);assert.equal(r.plantas,1);assert.equal(r.bolsas,5);assert.equal(r.g,10)});
test('evitar: solo un intento, cobra lo dicho y acierta lo dicho',()=>{for(const i of [0,1]){let ok=0;const N=2500,x=rico(1e6);for(let j=0;j<N;j++){x.W.set(1e6);x.P.state.ev=null;guarda(x);x.P.evFuerza('hacienda');const c=x.P.costeEvitar(),b=x.W.get(),r=x.P.evEvita(i);assert.equal(b-x.W.get(),i?0:c);if(r.libre){ok++;assert.equal(x.P.ev(),null)}else{assert.equal(x.P.evEvita(0).ok,false);assert.equal(x.P.evEvita(1).ok,false)}}near(ok/N,[.8,.35][i],.035)}});
test('con su carta, la opción de pago sale gratis',()=>{for(const k of IDS){const x=con(k);x.P.state.cards[x.P.VISITAS[k].carta]=1;guarda(x);x.P.evFuerza(k);assert.equal(x.P.costeEvitar(),0);const b=x.W.get();assert(x.P.evEvita(0).ok);assert.equal(x.W.get(),b)}});
test('si vendes o gastas antes de que lleguen, no encuentran nada',()=>{const x=con('marca');x.P.evFuerza('marca');while(x.P.zap().pares){if(!x.P.zapCliente()){x.P.zapLiquida();break}x.P.zapVale()}x.seg(76);assert.equal(x.P.evPaso(1,true).q,'nada');assert.equal(x.P.ev(),null)});
test('el tiempo con la página escondida no cuenta',()=>{const x=con('marca');x.P.evFuerza('marca');x.seg(3600);x.P.evPausa(3600e3);assert.equal(x.P.evPaso(1,true),null);x.seg(76);assert.equal(x.P.evPaso(1,true).q,'golpe')});
test('mientras te defiendes, la puerta no caduca',()=>{const x=con('marca');x.P.evFuerza('marca');x.seg(76);x.P.evPaso(1,true);x.seg(44);x.P.evEmpieza();x.seg(40);assert.equal(x.P.evPaso(1,true),null);assert(x.P.evPara(1).ok)});
test('Hacienda no toca el dinero de recarga y nunca deja en negativo',()=>{const x=world();x.W.set(40000);x.W.refill(140000);x.P.zapCompra(0);const l=x.W.locked;x.P.evFuerza('hacienda');x.seg(76);x.P.evPaso(1,true);x.P.evPara(0);assert.equal(x.W.locked,l);assert(x.W.free()>=0)});
test('la devolución de Hacienda no se puede forzar desde la dirección',()=>{const x=con('hacienda');x.P.evFuerza('hacienda');x.seg(76);x.P.evPaso(1,true);assert.equal(x.P.evPara(1).bonus,0);const y=con('hacienda');y.P.evFuerza('hacienda');delete y.P.state.ev.prueba;guarda(y);y.seg(76);y.P.evPaso(1,true);const r=y.P.evPara(1);assert(r.bonus>0&&r.bonus<=50000)});
test('la visita sobrevive a cerrar y abrir la página',()=>{const a=con('marca');a.P.evFuerza('marca');const b=world(a.store);assert.equal(b.P.ev().k,'marca')});
test('la sospecha sube al trapichear, baja sola y trae antes las visitas',()=>{const x=con('marca');const h0=x.P.heat();while(x.P.zapCliente())x.P.zapVale();assert(x.P.heat()>h0);x.seg(3600);assert.equal(x.P.heat(),0);
  const media=h=>{let s=0;const N=300,y=con('marca');for(let i=0;i<N;i++){y.P.state.ev=null;y.P.state.evMin=0;y.P.state.evN=1;y.P.state.evU=null;let t=0;for(;;){if(t%30===0){y.P.state.heat=h;y.P.state.heatT=y.ahora();guarda(y)}y.seg(3);t+=3;if(y.P.evPaso(3000,true))break}s+=t}return s/N/60};const f=media(0),c=media(100);console.log(`      espera media: ${f.toFixed(1)} min tranquilo, ${c.toFixed(1)} min con la sospecha a tope`);assert(f>2*c)});
}
console.log(n+' pruebas bien\n');

/* ---- cuánto se saca ---- */
if(toca('dinero')){
const e=c=>'€'+Math.round(c/100).toLocaleString('es');
// zapatillas: tres formas de jugar. ingenuo acepta todo; ansioso siempre pide dos veces; listo lee al comprador
const JUEGA={ingenuo:()=>0,ansioso:()=>2,listo:c=>({regatea:3,madre:1,experto:0,prisa:1,visto:0})[c.t]};
console.log('ZAPATILLAS  beneficio por lote (3 pares) y por hora a 55 s el lote');
for(let m=0;m<3;m++)console.log('  nivel '+(m+1),Object.entries(JUEGA).map(([q,f])=>{let g=0;const N=1500,x=rico(1e9);x.P.state.jos.lv.zap=3;guarda(x);for(let i=0;i<N;i++){const b=x.W.get();x.P.zapCompra(m);while(x.P.zap().pares){const c=x.P.zapCliente();if(!c){x.P.zapLiquida();break}const k={...c};let vivo=true;for(let j=0;j<f(k)&&vivo&&!x.P.zap().cli?.u;j++)vivo=x.P.zapMas().queda;if(vivo)x.P.zapVale()}g+=x.W.get()-b}return`${q} ${e(g/N)} (${e(g/N*65)}/h)`}).join(' · '));
console.log('RAP  por hora con tres temas siempre sonando');
for(let l=0;l<3;l++)console.log('  nivel '+(l+1),[60,80,100].map(q=>{const{P}=world(),b=P.BASE[l]*Math.pow(q/100,1.4);return`calidad ${q}: ${e(b)} por tema, ${e(b*15)}/h`}).join(' · '));
console.log('PLANTACIÓN  por hora regando bien (cosecha cada 4 min + riegos), con 80% de bolsas bien cerradas');
for(let l=0;l<3;l++){const{P}=world();const g=P.COSECHA[l]*1.18,v=Math.floor(g*P.MACETAS[l]/5)*.8*P.BOLSA*1.12,c=P.SEMILLAS[l]*P.MACETAS[l],b=v-c;console.log('  nivel '+(l+1),`${e(b)} por cosecha, ${e(b*12)}/h, ${(v/c).toFixed(1)} € por cada € de semilla`)}
}
