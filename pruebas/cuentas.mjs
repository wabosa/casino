import fs from 'fs';import vm from 'vm';import assert from 'assert';
const src=process.argv[2];
const code=fs.readFileSync(src+'/patrimonio.js','utf8'),shell=fs.readFileSync(src+'/shell.html','utf8');
const wallet=shell.slice(shell.indexOf('window.casinoWallet='),shell.indexOf('// sonido: activado por defecto'));
function world(store={}){let t=1.7e12;
  const ls={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
  class D extends Date{static now(){return t}}
  const w={localStorage:ls,crypto:globalThis.crypto,Date:D,Math,JSON,Object,Uint32Array,String,addEventListener(){}};w.window=w;
  vm.createContext(w);vm.runInContext(wallet+code,w);
  return{P:w.casinoPatrimonio,W:w.casinoWallet,store,pass:h=>{t+=h*3600e3},back:h=>{t-=h*3600e3}}}
let n=0;const test=(name,f)=>{f();n++;console.log('  ok  '+name)};
const near=(a,b,e=1)=>assert(Math.abs(a-b)<=e,`${a} != ${b}`);

test('partida nueva: €1000 libres y nada comprado',()=>{const{P,W}=world();assert.equal(W.get(),100000);assert.equal(W.free(),100000);assert.equal(P.worth(),0);assert.equal(P.rank(),0)});
const rico=()=>{const x=world();x.W.set(1e8);return x};const T=500000,R=30000,RF=100000; // trastero: precio, renta/h y primera reforma
test('precios: x10 hasta €400 000, siempre crecientes, y rentas x5',()=>{const{P}=world(),v=[[500,60],[1500,125],[5000,300],[15000,650],[40000,1300],[100000,2400],[250000,4800],[600000,9000],[2000000,24000],[10000000,90000]];
  P.PROPS.forEach((p,i)=>{assert.equal(p.rent,v[i][1]*500);if(i<5)assert.equal(p.price,v[i][0]*1000);else{assert(p.price>v[i][0]*100&&p.price<v[i][0]*1000)}if(i)assert(p.price>P.PROPS[i-1].price)})});
test('comprar no da renta hasta reformar',()=>{const{P,W,pass}=rico();P.buy('trastero');assert.equal(W.get(),1e8-T);pass(5);assert.equal(P.totalPending(),0);P.improve('trastero');assert.equal(W.get(),1e8-T-RF);pass(1);near(P.totalPending(),R)});
test('no se compra dos veces ni sin saldo',()=>{const{P,W}=rico();P.buy('trastero');assert.equal(P.buy('trastero').ok,false);assert.equal(P.buy('casino').why,'saldo');assert.equal(world().P.buy('trastero').why,'saldo')});
test('la renta se para a las 8 h y se cobra una vez',()=>{const{P,W,pass}=rico();P.buy('trastero');P.improve('trastero');pass(100);near(P.totalPending(),8*R);assert.equal(P.filled('trastero'),1);const b=W.get(),r=P.collect();assert.equal(W.get(),b+r.amount);near(r.amount,8*R);assert.equal(P.collect().amount,0)});
test('la renta sigue tras cerrar y volver a abrir',()=>{const a=rico();a.P.buy('trastero');a.P.improve('trastero');a.pass(3);const b=world(a.store);b.pass(3);near(b.P.totalPending(),3*R)});
test('reformar no borra lo acumulado ni salta el tope',()=>{const{P,pass}=rico();P.buy('trastero');P.improve('trastero');pass(2);P.improve('trastero');near(P.totalPending(),2*R);pass(1);near(P.totalPending(),2*R+48000);pass(50);const x=P.totalPending();P.improve('trastero');near(P.totalPending(),x)});
test('atrasar el reloj no da dinero',()=>{const{P,pass,back}=rico();P.buy('trastero');P.improve('trastero');pass(2);back(10);assert(P.totalPending()>=0&&P.totalPending()<=2*R)});
test('vender devuelve el 70% más la renta pendiente',()=>{const{P,W,pass}=rico();P.buy('trastero');P.improve('trastero');pass(1);const b=W.get(),r=P.sell('trastero');near(r.amount,420000+R);assert.equal(W.get(),b+r.amount);assert.equal(P.owned('trastero'),null)});
test('hipoteca: da el 50%, corta la renta y se devuelve con un 10% más',()=>{const{P,W,pass}=rico();P.buy('trastero');P.improve('trastero');pass(1);const b=W.get(),w=P.worth();near(P.mortgage('trastero').amount,300000+R);near(W.get()-b,300000+R);
  assert.equal(P.debt('trastero'),330000);assert.equal(P.worth(),w-330000);pass(20);assert.equal(P.totalPending(),0);assert.equal(P.totalRate(),0);assert.equal(P.improve('trastero').ok,false);assert.equal(P.mortgage('trastero').ok,false);
  const c=W.get();assert(P.redeem('trastero').ok);assert.equal(c-W.get(),330000);assert.equal(P.totalPending(),0);pass(1);near(P.totalPending(),R);assert.equal(P.redeem('trastero').ok,false)});
test('hipoteca: vender descuenta la deuda y nunca sale a cuenta',()=>{for(const id of ['trastero','casino'])for(const n of [0,1,2,3]){const{P,W}=world();W.set(1e11);P.buy(id);for(let i=0;i<n;i++)P.improve(id);const directo=P.salePrice(id),a=W.get();P.mortgage(id);assert(P.salePrice(id)>0);P.sell(id);assert(W.get()-a<directo)}});
test('hipoteca: sin saldo no se devuelve, y sobrevive al cierre',()=>{const a=rico();a.P.buy('trastero');a.P.mortgage('trastero');a.W.set(100);const b=world(a.store);assert.equal(b.P.redeem('trastero').why,'saldo');assert.equal(b.P.debt('trastero'),275000)});
test('cartas: se vende cualquiera y el inmueble se queda sin ese inquilino',()=>{const{P,W,pass,store}=rico();P.buy('trastero');P.improve('trastero');P.state.cards.joseador=2;store.casinoDemoPatrimonio=JSON.stringify(P.state);P.assign('trastero','joseador');pass(1);const x=P.totalPending();let b=W.get();
  assert.equal(P.sellCard('joseador').left,1);assert.equal(P.homeOf('joseador'),'trastero');P.sellCard('joseador');assert.equal(W.get()-b,2*P.RAR.m.sell);assert.equal(P.have('joseador'),0);assert.equal(P.homeOf('joseador'),null);near(P.totalPending(),x);assert.equal(P.rate('trastero'),R);assert.equal(P.sellCard('joseador').ok,false)});
test('ningún identificador choca con palabras internas de JavaScript',()=>{const{P}=world();for(const x of [...P.CARDS,...P.PROPS,...P.PACKS])assert(!(x.id in {}),x.id)});
test('recarga: hay que jugarla antes de gastarla',()=>{const{P,W}=world();W.set(0);W.refill(100000);assert.equal(W.free(),0);assert.equal(P.open('barrio').why,'recarga');W.set(70000);W.set(130000);assert.equal(W.locked,70000);assert.equal(W.free(),60000);assert(P.open('barrio').ok);assert.equal(W.locked,70000);W.set(0);assert.equal(W.locked,0)});
test('recarga guardada: el bloqueo sobrevive a cerrar la página',()=>{const a=world();a.W.set(300);a.W.refill(100000);const b=world(a.store);assert.equal(b.W.locked,99700);assert.equal(b.W.free(),300)});
test('vender y cobrar deja el dinero libre',()=>{const{P,W}=rico();P.buy('trastero');W.set(0);W.refill(100000);P.sell('trastero');assert.equal(W.free(),350000)});
test('sobres: cobran, dan las cartas prometidas y la garantizada',()=>{const{P,W}=world();W.set(1e10);for(const k of P.PACKS)for(let i=0;i<300;i++){const b=W.get(),r=P.open(k.id);assert(r.ok);assert.equal(r.cards.length,k.n);assert.equal(b-W.get(),k.price);
  if(k.best){const min=Math.min(...Object.keys(k.best).map(x=>P.ORDER.indexOf(x)));assert(P.ORDER.indexOf(P.CARD[r.cards.at(-1).id].r)>=min)}}});
test('las probabilidades suman 100',()=>{const{P}=world();for(const k of P.PACKS)for(const o of [k.odds,k.best].filter(Boolean))near(Object.values(o).reduce((a,b)=>a+b),100,1e-9)});
test('repetidas: se venden todas menos una',()=>{const{P,W}=world();W.set(1e8);for(let i=0;i<60;i++)P.open('barrio');const s=P.spare(),b=W.get(),r=P.sellSpare();assert.equal(r.n,s.n);assert.equal(W.get()-b,s.amount);assert.equal(P.spare().n,0);assert.equal(P.sellSpare().ok,false)});
test('premios: solo con el grupo completo y una vez',()=>{const{P,W}=world();assert.equal(P.claim('c').ok,false);W.set(1e9);while(P.kinds('c')<10)P.open('barrio');const b=W.get();assert(P.claim('c').ok);assert.equal(W.get()-b,100000);assert.equal(P.claim('c').ok,false)});
test('inquilinos: asignar, mudar y colocar a los mejores',()=>{const{P,W,pass}=world();W.set(1e9);for(const k of ['trastero','garaje','estudio']){P.buy(k);P.improve(k)}while(P.kinds('c')<3||P.kinds('r')<1)P.open('barrio');
  const own=P.CARDS.filter(c=>P.have(c.id)),c0=own[0].id;pass(1);const before=P.totalPending();assert(P.assign('trastero',c0).ok);near(P.totalPending(),before,3);assert.equal(P.rate('trastero'),Math.round(R*(1+P.RAR[P.CARD[c0].r].extra/100)));
  assert(P.assign('garaje',c0).ok);assert.equal(P.owned('trastero').who,null);assert.equal(P.homeOf(c0),'garaje');assert.equal(P.assign('garaje','joseador').ok,P.have('joseador')>0);
  const r0=P.totalRate();P.assignBest();assert(P.totalRate()>=r0);const who=P.PROPS.map(p=>P.owned(p.id)?.who).filter(Boolean);assert.equal(new Set(who).size,who.length)});
test('rangos: suben con lo invertido, no con el saldo',()=>{const{P,W}=world();W.set(1e12);assert.equal(P.RANKS[P.rank()].name,'Joseador');assert.equal(P.buy('trastero').rankUp,'En prácticas');P.buy('piso');assert.equal(P.RANKS[P.rank()].name,'Con inquilinos');assert.equal(P.buy('casino').rankUp,'La banca')});
test('partida guardada rota: empieza de cero sin romperse',()=>{const{P}=world({casinoDemoPatrimonio:'{mal'});assert.equal(P.worth(),0);assert(P.open('barrio').ok)});
console.log(n+' pruebas bien\n');

/* ---- economía ---- */
const{P}=world();const e=c=>'€'+Math.round(c/100).toLocaleString('es');
console.log('SOBRES  valor de reventa medio');
for(const k of P.PACKS){const ev=o=>Object.entries(o).reduce((a,[r,x])=>a+x/100*P.RAR[r].sell,0);const v=k.best?ev(k.odds)*(k.n-1)+ev(k.best):ev(k.odds)*k.n;console.log('  '+k.name.padEnd(20),e(k.price).padStart(7),'→',e(v).padStart(6),(100*v/k.price).toFixed(0)+'%')}
console.log('INMUEBLES  con cada reforma: inversión total, renta/h y horas en recuperarla');
for(const p of P.PROPS){let c=p.price;const l=P.STEPS.map((s,i)=>{c+=P.stepCost(p.id,i);const r=P.rentAt(p.id,i+1);return `${e(c).padStart(12)} ${e(r).padStart(9)}/h ${(c/r).toFixed(0).padStart(4)} h`});console.log('  '+p.id.padEnd(10),l.join(' |'))}
// jugador que nunca apuesta: entra k veces al día, cobra y compra lo que antes se amortiza
function passive(k){const{P,W,pass}=world();W.set(600000);let d=0,log=[];const step=()=>{for(;;){let best=null;for(const p of P.PROPS){const o=P.owned(p.id);
      let c,r;if(!o){c=p.price+P.stepCost(p.id,0);r=P.rentAt(p.id,1)}else if(o.l<3){c=P.stepCost(p.id,o.l);r=P.rentAt(p.id,o.l+1)-P.rentAt(p.id,o.l)}else continue;
      if(!best||c/r<best.v)best={v:c/r,id:p.id,c,o}}
    if(!best||best.c>W.free())return;if(!best.o){P.buy(best.id);log.push(best.id+' d'+d.toFixed(1))}P.improve(best.id)}};
  step();while(!P.owned('casino')&&d<200){pass(24/k);d+=1/k;P.collect();step()}return log.join(', ')}
console.log('SIN APOSTAR DESDE €6000 (días hasta cada compra)');console.log('  1 visita/día:  '+passive(1));console.log('  4 visitas/día: '+passive(4));
// coste medio de completar el álbum
let tot={c:0,r:0,e:0,l:0,all:0};const N=400;for(let i=0;i<N;i++){const{P,W}=world();W.set(1e12);const b0=W.get();const seen={};const note=()=>{for(const k of 'crel')if(!seen[k]&&P.kinds(k)===P.ofRarity(k).length)seen[k]=b0-W.get()};
  while(P.kinds()<24){const k=P.kinds('c')<10?'barrio':P.kinds('r')<7||P.kinds('e')<4?'enchufe':'enb';P.open(k);note()}for(const k of 'crel')tot[k]+=seen[k];tot.all+=b0-W.get()-0}
console.log('ÁLBUM  gasto medio hasta completar (sin contar reventa):',Object.entries(tot).map(([k,v])=>k+' '+e(v/N)).join(' · '));
