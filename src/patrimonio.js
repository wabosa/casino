/* Patrimonio: inmuebles con renta, sobres y álbum de cartas. Aquí van solo las cuentas, sin pantalla.
   La página principal crea una única copia (window.casinoPatrimonio) y la pestaña usa esa misma.
   Todo el dinero va en céntimos y las rentas en céntimos por hora. */
window.casinoPatrimonio=(()=>{
  const KEY='casinoDemoPatrimonio',H=3600e3;
  const CAP_H=8;    // horas de renta que se acumulan sin cobrar
  const RESALE=.7;  // al vender un inmueble recuperas este tanto de lo invertido

  // hipoteca: te dan LOAN de lo invertido y no hay renta hasta devolverlo con un FEE más
  const LOAN=.5,FEE=.1;

  /* ---------- cartas ---------- */
  // sell: lo que dan al venderla · extra: % más de renta si vive en un inmueble tuyo
  const RAR={
    c:{name:'Común',set:'Comunes',sell:500,extra:5},
    r:{name:'Rara',set:'Raras',sell:2500,extra:10},
    e:{name:'Épica',set:'Épicas',sell:20000,extra:20},
    l:{name:'Legendaria',set:'Legendarias',sell:150000,extra:40},
    m:{name:'Mítica',set:'Mítica',sell:1500000,extra:80}};
  const ORDER='crelm';
  const CARDS=[
    ['becario','c','El becario','Cobra en experiencia.'],
    ['cunado','c','El cuñado','Eso te lo hago yo por la mitad.'],
    ['vecina','c','La vecina del quinto','Yo no digo nada, pero…'],
    ['repartidor','c','El repartidor','Estoy abajo, ¿bajas?'],
    ['opositor','c','El opositor','Este año sí que sí.'],
    ['autonoma','c','La autónoma','¿Vacaciones? Las he visto en fotos.'],
    ['jubilado','c','El jubilado de obra','Ese muro va torcido.'],
    ['camarero','c','El camarero','Ahora mismo te tomo nota.'],
    ['teleoperadora','c','La teleoperadora','¿Te pillo en mal momento?'],
    ['primo','c','El primo que invierte','Entra ahora, que se va.'],
    ['manitas','r','El manitas','Con cinta americana, eterno.'],
    ['gestora','r','La gestora','Te falta un papel.'],
    ['crupier','r','El crupier','No va más.'],
    ['influencer','r','La influencer','Con mi código, un diez por ciento.'],
    ['portero','r','El portero de discoteca','Con esas zapatillas, no.'],
    ['vidente','r','La vidente','Veo un rojo. O un negro.'],
    ['casero','r','El casero','La fianza ya la vamos viendo.'],
    ['guru','e','El gurú','Mi curso vale mil. Hoy, veinte.'],
    ['inmobiliaria','e','La de la inmobiliaria','Coqueto significa pequeño.'],
    ['obras','e','El constructor','En dos semanas está.'],
    ['jefa','e','La jefa de sala','Te está mirando.'],
    ['rentista','l','La rentista','Madruga a las doce.'],
    ['banca','l','La banca','Siempre gana.'],
    ['joseador','m','El joseador','El éxito es su consecuencia.']
  ].map(([id,r,name,quote],i)=>({id,r,name,quote,n:i+1}));
  const CARD=Object.fromEntries(CARDS.map(c=>[c.id,c]));
  const ofRarity=r=>CARDS.filter(c=>c.r===r);
  // premio único al completar cada grupo, y otro por el álbum entero
  const PRIZES={c:100000,r:300000,e:1000000,l:4000000,all:25000000};

  /* ---------- sobres ---------- */
  // odds: % de cada carta normal · best: % de la carta garantizada (la última)
  const PACKS=[
    {id:'barrio',name:'Sobre de barrio',txt:'Lo justo para empezar el álbum.',price:10000,n:3,odds:{c:82,r:15.9,e:2,l:.1}},
    {id:'enchufe',name:'Sobre con enchufe',txt:'Alguien ha hablado por ti: trae una rara o mejor.',price:50000,n:4,odds:{c:55,r:34.5,e:10,l:.5},best:{r:78.3,e:20,l:1.6,m:.1}},
    {id:'enb',name:'Sobre en B',txt:'No preguntes de dónde sale. Trae una épica o mejor.',price:500000,n:5,odds:{c:15,r:45,e:35.6,l:4,m:.4},best:{e:70,l:27.6,m:2.4}}];
  const PACK=Object.fromEntries(PACKS.map(p=>[p.id,p]));

  /* ---------- inmuebles ---------- */
  // rent: renta por hora con la primera reforma hecha
  const PROPS=[
    ['trastero','Trastero','Cuatro metros cuadrados de humedad.',5000,300],
    ['garaje','Plaza de garaje','El coche entra. Salir ya es otra cosa.',15000,625],
    ['estudio','Estudio coqueto','Cocinas, duermes y te duchas sin dar un paso.',50000,1500],
    ['piso','Quinto sin ascensor','Aquí las piernas se ponen solas.',150000,3250],
    ['local','Local comercial','Ha sido videoclub, locutorio y tienda de vapeo.',400000,6500],
    ['playa','Apartamento en la playa','Vistas al mar, si te asomas mucho.',550000,12000],
    ['chalet','Chalet con jardín','El césped lo corta otro.',900000,24000],
    ['atico','Ático','Más terraza que casa.',1500000,45000],
    ['hotel','Hotel','Sesenta habitaciones y un enchufe por planta.',4000000,120000],
    ['casino','Casino desempleo.com','La banca, por fin, eres tú.',15000000,450000]
  ].map(([id,name,txt,price,rent])=>({id,name,txt,price:price*100,rent:rent*100}));
  const PROP=Object.fromEntries(PROPS.map(p=>[p.id,p]));
  // reformas: coste sobre el precio de compra y renta que dejan
  const STEPS=[
    {name:'Lavado de cara',cost:.2,x:1},
    {name:'Reforma integral',cost:.5,x:1.6},
    {name:'De revista',cost:1,x:2.5}];

  /* ---------- rangos: según lo que tienes invertido, no según el saldo ---------- */
  const RANKS=[['Joseador',0],['En prácticas',5000],['Por cuenta propia',30000],['Con inquilinos',150000],
    ['Rentista',600000],['Terrateniente',2000000],['Magnate',6000000],['La banca',Infinity]].map(([name,min])=>({name,min:min*100}));

  /* ---------- monedero ---------- */
  // sin la página principal (pestaña abierta suelta) usa el mismo saldo guardado en el navegador
  const LOOSE={get(){try{const v=localStorage.getItem('casinoDemoBalance');if(v!==null&&+v>=0)return +v}catch(e){}return 100000},
    set(v){try{localStorage.setItem('casinoDemoBalance',String(Math.max(0,Math.round(v))))}catch(e){}},
    free(){return this.get()},spend(c){if(c>this.get())return false;this.set(this.get()-c);return true}};
  const W=()=>window.casinoWallet||LOOSE;

  /* ---------- partida guardada ---------- */
  const blank=()=>({v:1,props:{},cards:{},prizes:{},opened:0,rank:0});
  let S=blank();
  // se relee antes de cada operación, por si hay dos pestañas del navegador abiertas
  function sync(){try{const t=localStorage.getItem(KEY);if(t===null)return;const o=JSON.parse(t);if(o&&o.v===1)S=Object.assign(blank(),o)}catch(e){}}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(api.onchange)api.onchange()}
  function rnd(){const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296}
  function pick(odds){let t=0;for(const k in odds)t+=odds[k];let x=rnd()*t;for(const k in odds)if((x-=odds[k])<0)return k;return Object.keys(odds)[0]}

  /* ---------- rentas ---------- */
  const extra=card=>card?RAR[CARD[card].r].extra:0;
  const rentAt=(id,level,who)=>level?Math.round(PROP[id].rent*STEPS[level-1].x*(100+extra(who))/100):0;
  const rate=id=>{const p=S.props[id];return p&&!p.debt?rentAt(id,p.l,p.who):0};
  // t0: último cobro · t1: hasta cuándo está sumado acc
  function pending(id,t=Date.now()){const p=S.props[id];if(!p)return 0;
    return p.acc+Math.max(0,Math.min(t,p.t0+CAP_H*H)-p.t1)*rate(id)/H}
  function settle(id){const p=S.props[id],t=Date.now();p.acc=pending(id,t);p.t1=Math.max(p.t1,t)}
  const sum=f=>Object.keys(S.props).reduce((a,id)=>a+f(id),0);

  /* ---------- patrimonio y rango ---------- */
  const propsValue=()=>sum(id=>S.props[id].paid-(S.props[id].debt||0));
  const cardsValue=()=>Object.entries(S.cards).reduce((a,[id,n])=>a+n*RAR[CARD[id].r].sell,0);
  const worth=()=>propsValue()+cardsValue();
  function rankNow(){if(S.props.casino)return RANKS.length-1;const w=worth();let k=0;RANKS.forEach((r,i)=>{if(w>=r.min)k=i});return k}
  // apunta el rango y avisa si has subido
  function done(out={}){const k=rankNow();if(k>S.rank)out.rankUp=RANKS[k].name;S.rank=k;save();return Object.assign({ok:true},out)}
  // por qué no se puede pagar: 'saldo' (no llega) o 'recarga' (llega, pero es dinero de recarga sin jugar)
  function cantPay(c){return c>W().get()?'saldo':c>W().free()?'recarga':null}
  const no=why=>({ok:false,why});

  const api={
    RAR,ORDER,CARDS,CARD,PRIZES,PACKS,PACK,PROPS,PROP,STEPS,RANKS,CAP_H,RESALE,LOAN,FEE,ofRarity,cantPay,onchange:null,
    get state(){return S},sync,
    balance:()=>W().get(),free:()=>W().free(),
    /* inmuebles */
    owned:id=>S.props[id]||null,
    rentAt,rate,pending,
    totalRate:()=>sum(rate),totalPending:()=>sum(id=>Math.floor(pending(id))),
    filled(id){const p=S.props[id];return p&&p.l&&!p.debt?Math.min(1,Math.max(0,(Date.now()-p.t0)/(CAP_H*H))):0},
    stepCost:(id,step)=>Math.round(PROP[id].price*STEPS[step].cost),
    // con hipoteca, de la venta se descuenta lo que debes
    salePrice:id=>Math.round(S.props[id].paid*RESALE)-(S.props[id].debt||0),
    loan:id=>Math.round(S.props[id].paid*LOAN),debt:id=>S.props[id]&&S.props[id].debt||0,
    buy(id){sync();if(S.props[id])return no('ya');const c=PROP[id].price,w=cantPay(c);if(w)return no(w);
      W().spend(c);const t=Date.now();S.props[id]={l:0,paid:c,who:null,acc:0,t0:t,t1:t};return done()},
    improve(id){sync();const p=S.props[id];if(!p||p.debt||p.l>=STEPS.length)return no('ya');const c=api.stepCost(id,p.l),w=cantPay(c);if(w)return no(w);
      W().spend(c);settle(id);if(!p.l)p.t0=p.t1=Date.now();p.l++;p.paid+=c;return done()},
    sell(id){sync();if(!S.props[id])return no('ya');const back=api.salePrice(id)+Math.floor(pending(id));delete S.props[id];W().set(W().get()+back);return done({amount:back})},
    // al hipotecar cobras también la renta pendiente y el inquilino queda libre
    mortgage(id){sync();const p=S.props[id];if(!p||p.debt)return no('ya');const amount=api.loan(id)+Math.floor(pending(id));
      p.debt=Math.round(api.loan(id)*(1+FEE));p.who=null;p.acc=0;p.t0=p.t1=Date.now();W().set(W().get()+amount);return done({amount})},
    redeem(id){sync();const p=S.props[id];if(!p||!p.debt)return no('ya');const w=cantPay(p.debt);if(w)return no(w);
      const amount=p.debt;W().spend(amount);p.debt=0;p.acc=0;p.t0=p.t1=Date.now();return done({amount})},
    collect(){sync();const by={};let total=0;const t=Date.now();
      for(const id in S.props){const p=S.props[id],a=pending(id,t),n=Math.floor(a);if(n>0){by[id]=n;total+=n}p.acc=a-n;p.t0=p.t1=t}
      if(total)W().set(W().get()+total);return done({amount:total,by})},
    /* inquilinos: cada carta vive en un solo sitio */
    homeOf:card=>Object.keys(S.props).find(id=>S.props[id].who===card)||null,
    assign(id,card){sync();const p=S.props[id];if(!p||!p.l||p.debt||(card&&!S.cards[card]))return no('ya');
      const old=card&&api.homeOf(card);if(old){settle(old);S.props[old].who=null}settle(id);p.who=card||null;return done()},
    // los que más pagan, a los inmuebles más caros
    assignBest(){sync();const homes=Object.keys(S.props).filter(id=>S.props[id].l&&!S.props[id].debt).sort((a,b)=>rentAt(b,S.props[b].l)-rentAt(a,S.props[a].l));
      const people=CARDS.filter(c=>S.cards[c.id]).sort((a,b)=>RAR[b.r].extra-RAR[a.r].extra);
      homes.forEach(settle);homes.forEach((id,i)=>{S.props[id].who=people[i]?people[i].id:null});return done()},
    /* sobres y álbum */
    have:id=>S.cards[id]||0,
    kinds:r=>(r?ofRarity(r):CARDS).filter(c=>S.cards[c.id]).length,
    open(id){sync();const k=PACK[id],w=cantPay(k.price);if(w)return no(w);W().spend(k.price);
      const got=[];for(let i=0;i<k.n;i++){const r=pick(k.best&&i===k.n-1?k.best:k.odds),l=ofRarity(r);got.push(l[Math.floor(rnd()*l.length)].id)}
      got.sort((a,b)=>ORDER.indexOf(CARD[a].r)-ORDER.indexOf(CARD[b].r));
      const cards=got.map(c=>{const isNew=!S.cards[c];S.cards[c]=(S.cards[c]||0)+1;return{id:c,isNew}});S.opened++;return done({cards})},
    spare:()=>Object.entries(S.cards).reduce((a,[id,n])=>({n:a.n+n-1,amount:a.amount+(n-1)*RAR[CARD[id].r].sell}),{n:0,amount:0}),
    // vende repetidas (siempre te quedas una): de una carta o de todas
    sellSpare(id){sync();let n=0,amount=0;for(const c of id?[id]:Object.keys(S.cards)){const k=(S.cards[c]||0)-1;if(k>0){n+=k;amount+=k*RAR[CARD[c].r].sell;S.cards[c]=1}}
      if(!n)return no('ya');W().set(W().get()+amount);return done({n,amount})},
    // vende una copia; si era la última, deja el inmueble donde vivía
    sellCard(id){sync();const n=S.cards[id]||0;if(!n)return no('ya');const amount=RAR[CARD[id].r].sell;
      if(n>1)S.cards[id]=n-1;else{const h=api.homeOf(id);if(h){settle(h);S.props[h].who=null}delete S.cards[id]}
      W().set(W().get()+amount);return done({amount,left:n-1})},
    prizeState(k){const got=k==='all'?api.kinds():api.kinds(k),of=k==='all'?CARDS.length:ofRarity(k).length;return{got,of,amount:PRIZES[k],paid:!!S.prizes[k],ready:got===of&&!S.prizes[k]}},
    claim(k){sync();const p=api.prizeState(k);if(!p.ready)return no('ya');S.prizes[k]=1;W().set(W().get()+p.amount);return done({amount:p.amount})},
    /* resumen */
    worth,propsValue,cardsValue,rank:rankNow
  };
  sync();
  return api;
})();
