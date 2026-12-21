/* BuckMe (antes Patrimonio): inmuebles con renta, sobres, álbum de cartas, joseo y visitas. Aquí van solo las cuentas, sin pantalla.
   La página principal crea una única copia (window.casinoPatrimonio) y la pestaña usa esa misma.
   El archivo y la clave guardada conservan el nombre antiguo para no perder las partidas empezadas.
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
  const joseo0=()=>({lv:{zap:1,rap:1,plan:1},won:{zap:0,rap:0,plan:0},zap:{m:0,pares:0,gente:0,cli:null},temas:[],plan:{mac:[null,null,null,null,null,null],g:0,bol:0,ped:[]}});
  // heat: sospecha (heatT: cuándo se apuntó) · ev: visita en marcha · evMin: antes de esa hora no viene nadie más · evN: visitas hasta ahora
  const blank=()=>({v:1,props:{},cards:{},prizes:{},opened:0,rank:0,jos:joseo0(),heat:0,heatT:0,ev:null,evMin:0,evN:0,evU:null});
  let S=blank();
  // se relee antes de cada operación, por si hay dos pestañas del navegador abiertas
  function sync(){try{const t=localStorage.getItem(KEY);if(t===null)return;const o=JSON.parse(t);if(o&&o.v===1){S=Object.assign(blank(),o);S.jos=Object.assign(joseo0(),S.jos)}}catch(e){}}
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

  /* ================= JOSEO =================
     Tres trapicheos que pagan poco. Cada uno tiene tres niveles y todos suben la sospecha. */
  const entre=(a,b)=>a+rnd()*(b-a),euros=c=>Math.max(100,Math.round(c/100)*100);
  const NIVEL=[0,150000,900000]; // lo que cuesta llegar a cada nivel
  const JOSEOS={
    zap:{name:'Zapatillas',niveles:['Manta en la plaza','Proveedor de confianza','Contenedor directo']},
    rap:{name:'Rap',niveles:['Micro del móvil','Micro de verdad','Estudio propio']},
    plan:{name:'Plantación',niveles:['El armario','La habitación','La nave']}};
  const lv=k=>S.jos.lv[k];
  // cobra algo del joseo: suma al saldo y a lo ganado con ese trapicheo
  function gana(k,c){W().set(W().get()+c);S.jos.won[k]+=c}

  /* ---------- sospecha: de 0 a 100, baja sola ---------- */
  const ENFRIA=3; // puntos por minuto
  const heat=(t=Date.now())=>Math.max(0,Math.min(100,S.heat-Math.max(0,t-S.heatT)/60e3*ENFRIA));
  function calienta(n){const t=Date.now();S.heat=Math.min(100,heat(t)+n);S.heatT=t}

  /* ---------- zapatillas: compras un lote y lo colocas por chat ---------- */
  const MODELOS=[{id:'rayas',name:'Cuatro Rayas',coste:3000,pvp:6000},{id:'air',name:'Air Joseo',coste:6200,pvp:12000},{id:'yisus',name:'Yisus 350',coste:13000,pvp:24000}];
  const LOTE=3,INTERESADOS=5;
  // o: primera oferta y t: tope, sobre el precio de calle · sube: lo que añade cada vez · queda: probabilidad de que siga
  // hablando cada vez que le pides más · cuaja: probabilidad de que cumpla cuando le dices que sí
  const TIPOS={
    regatea:{w:30,o:[.38,.5],t:[.8,1.05],sube:[.1,.16],queda:[1,.92,.75,.5,.25]},
    madre:{w:25,o:[.66,.78],t:[.92,1.1],sube:[.1,.16],queda:[.92,.5,.2]},
    experto:{w:15,o:[.6,.74],t:[.72,.86],sube:[.05,.1],queda:[.3,.1]},
    prisa:{w:15,o:[.84,.98],t:[1.2,1.45],sube:[.16,.26],queda:[1,.65,.25]},
    visto:{w:15,o:[.9,1.1],t:[.95,1.15],sube:[.02,.06],queda:[.25],cuaja:.55}};
  function nuevoCliente(){const z=S.jos.zap,t=pick(Object.fromEntries(Object.entries(TIPOS).map(([k,x])=>[k,x.w]))),T=TIPOS[t],pvp=MODELOS[z.m].pvp,o=euros(pvp*entre(...T.o));
    return{t,v:Math.floor(rnd()*1e6),o,m:Math.max(o,euros(pvp*entre(...T.t))),k:0,u:0}}
  function clienteFuera(){const z=S.jos.zap;z.gente--;z.cli=null;if(!z.pares)z.gente=0}

  /* ---------- rap: cada tema suena un rato y va dejando dinero ---------- */
  const VIDA=7*60e3,TEMAS=3,BASE=[12000,26000,60000]; // lo que deja un tema de calidad 100, según el nivel
  const ESCUCHA=.4; // céntimos por escucha
  const BOTS={cuesta:.15,x:1.7,max:2},PROMO={cuesta:.3,x:[[3.5,.1],[1.7,.6],[1.05,.3]]};
  // a: dinero ya sonado en t1 · r: lo que falta por sonar desde t1 hasta fin (rápido al principio, lento al final)
  function tema(i,t=Date.now()){const m=S.jos.temas[i],x=m.fin>m.t1?Math.min(1,Math.max(0,(t-m.t1)/(m.fin-m.t1))):1,q=(1-x)*(1-x),gan=m.a+m.r*(1-q);
    return{gan,pend:Math.max(0,Math.floor(gan)-m.cob),resto:m.r*q,vida:Math.min(1,Math.max(0,1-(m.fin-t)/VIDA)),fin:x>=1,escuchas:Math.floor(gan/ESCUCHA)}}
  function empuja(i,x){const t=Date.now(),v=tema(i,t),m=S.jos.temas[i];m.a=v.gan;m.r=v.resto*x;m.t1=t}
  const conBots=()=>S.jos.temas.filter((m,i)=>m.bots&&!m.ok&&(!tema(i).fin||tema(i).pend>0));

  /* ---------- plantación: sin agua no crece ---------- */
  const CRECE=4*60e3,SECA=[55e3,55e3,110e3],MACETAS=[3,4,6],COSECHA=[20,26,34]; // tiempo con agua, lo que dura el agua llena, macetas y gramos por planta
  const SEMILLAS=[5000,6600,8800],GRAMOS=5,BOLSA=9800; // la bolsa se paga a €98 (7 veces lo de antes); la semilla, mejor en cada nivel, sube con él: bien llevada, cada euro de semilla vuelve como unos 8
  const semilla=()=>SEMILLAS[lv('plan')-1];
  // f: crecimiento · a: agua · c: calidad · t: hasta cuándo está contado
  function maceta(i,t=Date.now()){const m=S.jos.plan.mac[i];if(!m)return null;const seca=SECA[lv('plan')-1],con=Math.min(Math.max(0,t-m.t),m.a*seca,(1-m.f)*CRECE);
    return{f:Math.min(1,m.f+con/CRECE),a:Math.max(0,m.a-Math.min(Math.max(0,t-m.t),m.a*seca)/seca),c:m.c}}
  function apunta(i){const v=maceta(i);S.jos.plan.mac[i]={f:v.f>.9999?1:v.f,a:v.a,c:v.c,t:Date.now()};return S.jos.plan.mac[i]}
  const COMPRAN=['vecina','repartidor','opositor','jubilado','becario','camarero','autonoma','teleoperadora','cunado','portero','vidente','rentista'];
  // r: compra arriesgada, paga más y llama más la atención · f: hasta cuándo espera
  function nuevoPedido(t){const r=rnd()<.3?1:0;return{q:COMPRAN[Math.floor(rnd()*COMPRAN.length)],n:1+Math.floor(rnd()*(2+lv('plan'))),p:euros(BOLSA*entre(.8,1.25)*(r?1.55:1)),r,f:t+entre(45e3,120e3)}}
  function pedidos(){const p=S.jos.plan,t=Date.now();let cambia=0;
    for(let i=0;i<3;i++){const o=p.ped[i];if(o&&t<o.f)continue;p.ped[i]=o&&o.q?{f:t+entre(5e3,12e3)}:nuevoPedido(t);cambia=1}
    if(cambia)save();return p.ped}

  /* ================= VISITAS =================
     Primero un rumor (se puede intentar evitar una vez), luego llaman a la puerta (se puede parar el golpe) y al final se paga lo que toque.
     Solo pasan con la página a la vista y contigo delante: de eso se encarga eventos.js. */
  const VISITAS={ // w: peso en el sorteo · carta: si la tienes, la opción de pago sale gratis
    hacienda:{w:2.5,carta:'gestora'},redada:{w:3,carta:'vecina'},marca:{w:3,carta:'teleoperadora'},
    purga:{w:3,carta:'influencer'},averia:{w:2.5,carta:'manitas'},cunado:{w:1.5,carta:'primo'}};
  const CUELA=[.8,.35];              // probabilidad de evitarla pagando y gratis
  const T_RUMOR=75e3,T_GOLPE=45e3;   // lo que tarda en llegar y lo que espera en la puerta
  const DESCANSO=150e3;              // respiro entre una visita y la siguiente
  const CADA=[9*60e3,2.5*60e3];      // espera media con la sospecha a cero y al máximo
  const MULTA=.1,PRESTAMO=.04,ARREGLO=3; // parte del saldo que pide Hacienda, la que pide tu cuñado y horas de renta que cuesta una avería
  const plantas=()=>S.jos.plan.mac.map((m,i)=>m?i:-1).filter(i=>i>=0);
  const alquilados=()=>Object.keys(S.props).filter(id=>rate(id)>0);
  const valorPlanta=i=>{const v=maceta(i);return v.f*COSECHA[lv('plan')-1]*v.c/GRAMOS*BOLSA};
  // lo que te quitan si no haces nada, en dinero
  function riesgo(k,id){const j=S.jos,f=W().free();
    if(k==='hacienda')return Math.floor(f*MULTA);
    if(k==='cunado')return Math.min(f,Math.max(5000,Math.min(2000000,Math.floor(f*PRESTAMO))));
    if(k==='averia')return Math.min(f,Math.round(rate(id)*ARREGLO));
    if(k==='marca')return j.zap.pares*MODELOS[j.zap.m].coste;
    if(k==='purga')return Math.round(conBots().reduce((a,m)=>{const v=tema(j.temas.indexOf(m));return a+v.pend+v.resto},0));
    return Math.round(plantas().reduce((a,i)=>a+valorPlanta(i),0)+(j.plan.g/GRAMOS+j.plan.bol)*BOLSA)}
  function puede(k,id){const j=S.jos,f=W().free();
    return k==='hacienda'?f>=30000:k==='cunado'?f>=10000:k==='averia'?f>=1000&&(id?rate(id)>0:alquilados().length>0):k==='marca'?j.zap.pares>0:k==='purga'?conBots().length>0:plantas().some(i=>maceta(i).f>.1)||j.plan.g>=GRAMOS||j.plan.bol>0}
  // sin nada en BuckMe no viene nadie: quien solo juega al casino no se entera
  const conVida=()=>Object.keys(S.props).length>0||S.opened>0||S.jos.zap.pares>0||S.jos.temas.length>0||plantas().length>0||S.jos.won.zap+S.jos.won.rap+S.jos.won.plan>0;
  function llega(k,mas={}){const c=alquilados();S.ev=Object.assign({k,fase:'rumor',fin:Date.now()+T_RUMOR,int:null},k==='averia'?{id:c[Math.floor(rnd()*c.length)]}:{},mas);S.evN++;S.evU=k}
  function acaba(){S.ev=null;S.evMin=Date.now()+DESCANSO}
  const costeEvitar=()=>S.cards[VISITAS[S.ev.k].carta]?0:euros(Math.max(1000,riesgo(S.ev.k,S.ev.id)*.2));
  // s: lo bien que te has defendido, de 0 a 1
  function golpe(s){const e=S.ev,k=e.k,j=S.jos,q=1-Math.max(0,Math.min(1,s)),out={k,s,id:e.id,perdido:0,bonus:0};
    if(k==='hacienda'||k==='cunado'||k==='averia'){out.perdido=Math.min(W().free(),Math.round(riesgo(k,e.id)*q));if(out.perdido)W().spend(out.perdido);
      if(k==='hacienda'&&!q&&!e.prueba){out.bonus=Math.min(50000,euros(riesgo(k)*.1));W().set(W().get()+out.bonus)}}
    else if(k==='marca'){out.n=Math.round(j.zap.pares*q);j.zap.pares-=out.n;if(!j.zap.pares){j.zap.cli=null;j.zap.gente=0}}
    else if(k==='purga'){const c=conBots(),n=Math.round(c.length*q),fuera=c.slice(0,n);out.temas=fuera.map(m=>m.n);out.quedan=c.length-n;j.temas=j.temas.filter(m=>!fuera.includes(m));c.slice(n).forEach(m=>m.ok=1)}
    else{const p=plantas(),n=Math.round(p.length*q);for(let i=0;i<n;i++)j.plan.mac[p.splice(Math.floor(rnd()*p.length),1)[0]]=null;
      const g=j.plan.g-Math.floor(j.plan.g*(1-q)),b=j.plan.bol-Math.floor(j.plan.bol*(1-q));j.plan.g-=g;j.plan.bol-=b;Object.assign(out,{plantas:n,g,bolsas:b})}
    acaba();return done(out)}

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
    /* joseo */
    JOSEOS,NIVEL,MODELOS,LOTE,TIPOS,VIDA,TEMAS,BASE,BOTS,PROMO,MACETAS,COSECHA,SEMILLAS,get SEMILLA(){return semilla()},GRAMOS,BOLSA,CRECE,
    nivel:lv,heat,ganado:k=>S.jos.won[k],
    sube(k){sync();const n=lv(k);if(n>=NIVEL.length)return no('ya');const c=NIVEL[n],w=cantPay(c);if(w)return no(w);if(k==='plan')plantas().forEach(apunta);W().spend(c);S.jos.lv[k]++;return done()},
    // zapatillas
    zap:()=>S.jos.zap,
    zapCompra(m){sync();const z=S.jos.zap;if(z.pares||m>=lv('zap'))return no('ya');const c=MODELOS[m].coste*LOTE,w=cantPay(c);if(w)return no(w);W().spend(c);Object.assign(z,{m,pares:LOTE,gente:INTERESADOS,cli:null});return done()},
    zapCliente(){sync();const z=S.jos.zap;if(!z.pares||z.gente<1)return null;if(!z.cli){z.cli=nuevoCliente();save()}return z.cli},
    zapMas(){sync();const z=S.jos.zap,c=z.cli;if(!c)return no('ya');const T=TIPOS[c.t];let p=T.queda[c.k]??.1;if(c.u)p*=.3;c.k++;
      if(rnd()>=p){if(c.t==='experto')calienta(8);clienteFuera();return done({queda:false})}
      c.o=Math.min(c.m,euros(c.o+MODELOS[z.m].pvp*entre(...T.sube)));c.u=c.o>=c.m?1:0;return done({queda:true,oferta:c.o,ultima:!!c.u})},
    zapVale(){sync();const z=S.jos.zap,c=z.cli;if(!c||!z.pares)return no('ya');if(rnd()>=(TIPOS[c.t].cuaja??1)){clienteFuera();return done({vendido:false})}
      z.pares--;gana('zap',c.o);calienta(5);clienteFuera();return done({vendido:true,amount:c.o})},
    zapPasa(){sync();if(!S.jos.zap.cli)return no('ya');clienteFuera();return done()},
    // si se acaban los interesados y quedan pares: renovar el anuncio o quitárselos de encima
    zapAnuncio:()=>euros(MODELOS[S.jos.zap.m].coste*LOTE*.1),
    zapSaldo:()=>Math.round(S.jos.zap.pares*MODELOS[S.jos.zap.m].coste*.5),
    zapRenueva(){sync();const z=S.jos.zap;if(!z.pares||z.gente)return no('ya');const c=api.zapAnuncio(),w=cantPay(c);if(w)return no(w);W().spend(c);z.gente=3;return done()},
    zapLiquida(){sync();const z=S.jos.zap;if(!z.pares||z.gente)return no('ya');const a=api.zapSaldo();gana('zap',a);Object.assign(z,{pares:0,gente:0,cli:null});return done({amount:a})},
    // rap
    temas:()=>S.jos.temas,tema,
    rapPend:()=>S.jos.temas.reduce((a,_,i)=>a+tema(i).pend,0),
    rapPublica(n,q,art){sync();if(S.jos.temas.length>=TEMAS)return no('ya');const t=Date.now();S.jos.temas.push({n,q,art,t1:t,fin:t+VIDA,a:0,r:BASE[lv('rap')-1]*Math.pow(Math.max(0,Math.min(100,q))/100,1.4),cob:0,bots:0,promo:0});return done()},
    rapBotsCoste:()=>Math.round(BASE[lv('rap')-1]*BOTS.cuesta),rapPromoCoste:()=>Math.round(BASE[lv('rap')-1]*PROMO.cuesta),
    rapBots(i){sync();const m=S.jos.temas[i];if(!m||m.bots>=BOTS.max||tema(i).fin)return no('ya');const c=api.rapBotsCoste(),w=cantPay(c);if(w)return no(w);W().spend(c);empuja(i,BOTS.x);m.bots++;m.ok=0;calienta(14);return done()},
    rapPromo(i){sync();const m=S.jos.temas[i];if(!m||m.promo||tema(i).fin)return no('ya');const c=api.rapPromoCoste(),w=cantPay(c);if(w)return no(w);W().spend(c);
      let u=rnd(),x=PROMO.x[PROMO.x.length-1][0];for(const [k,p] of PROMO.x)if((u-=p)<0){x=k;break}empuja(i,x);m.promo=1;return done({x})},
    rapCobra(){sync();let total=0;const quedan=[];S.jos.temas.forEach((m,i)=>{const v=tema(i);m.cob+=v.pend;total+=v.pend;if(!v.fin)quedan.push(m)});
      if(!total&&quedan.length===S.jos.temas.length)return no('ya');S.jos.temas=quedan;gana('rap',total);return done({amount:total})},
    // plantación
    plan:()=>S.jos.plan,maceta,pedidos,
    plantar(i){sync();const p=S.jos.plan;if(p.mac[i]||i>=MACETAS[lv('plan')-1])return no('ya');const w=cantPay(semilla());if(w)return no(w);W().spend(semilla());p.mac[i]={f:0,a:.3,c:1,t:Date.now()};return done()},
    // hasta: nivel de agua al soltar la regadera. Entre 0,75 y 1 queda perfecta; por encima se encharca
    regar(i,hasta){sync();if(!S.jos.plan.mac[i])return no('ya');const m=apunta(i);if(m.f>=1||hasta<=m.a)return no('ya');const r=hasta>1?'charco':hasta>=.82?'bien':'corto';
      m.a=Math.min(1,hasta);m.c=r==='charco'?Math.max(.5,m.c-.2):r==='bien'?Math.min(1.25,m.c+.06):m.c;return done({r})},
    cosechar(i){sync();const v=maceta(i);if(!v||v.f<1)return no('ya');const g=Math.round(COSECHA[lv('plan')-1]*v.c);S.jos.plan.mac[i]=null;S.jos.plan.g+=g;return done({g})},
    porEmpaquetar:()=>Math.min(8,Math.floor(S.jos.plan.g/GRAMOS)),
    // de n bolsas pasadas por la mesa, las bien cerradas se guardan y las otras se pierden
    empaquetar(n,bien){sync();const p=S.jos.plan;n=Math.min(n,Math.floor(p.g/GRAMOS));if(n<1)return no('ya');bien=Math.max(0,Math.min(n,bien));p.g-=n*GRAMOS;p.bol+=bien;return done({bien})},
    vender(i){sync();const p=S.jos.plan,o=p.ped[i];if(!o||!o.q||Date.now()>=o.f||p.bol<o.n)return no('ya');const a=o.n*o.p;p.bol-=o.n;gana('plan',a);calienta(o.r?12:3);p.ped[i]={f:Date.now()+entre(5e3,12e3)};return done({amount:a})},
    /* visitas */
    VISITAS,CUELA,T_RUMOR,T_GOLPE,
    ev:()=>S.ev,riesgo,costeEvitar,conBots,
    // un paso del reloj. dt: tiempo desde el anterior · delante: hay alguien jugando. Devuelve lo que acaba de pasar
    evPaso(dt,delante){sync();const t=Date.now(),e=S.ev;
      if(!e){if(!delante||t<S.evMin||!conVida())return null;
        const h=heat(t)/100,cada=S.evN?CADA[0]+(CADA[1]-CADA[0])*h:60e3;if(rnd()>=dt/cada)return null;
        let l=Object.keys(VISITAS).filter(k=>puede(k));if(l.length>1)l=l.filter(k=>k!==S.evU);if(!l.length)return null;
        llega(pick(Object.fromEntries(l.map(k=>[k,VISITAS[k].w]))));save();return{q:'rumor'}}
      if(t<e.fin)return null;
      if(e.fase==='rumor'){const k=e.k;if(!puede(k,e.id)){acaba();save();return{q:'nada',k}}e.fase='golpe';e.fin=t+T_GOLPE;save();return{q:'golpe'}}
      return Object.assign({q:'tarde'},golpe(0))},
    // el tiempo con la página escondida no cuenta
    evPausa(ms){if(!S.ev||!(ms>0))return;sync();if(!S.ev)return;S.ev.fin+=ms;save()},
    evEvita(i){sync();const e=S.ev;if(!e||e.fase!=='rumor'||e.int!==null)return no('ya');if(!i){const c=costeEvitar(),w=c&&cantPay(c);if(w)return no(w);if(c)W().spend(c)}
      const k=e.k;if(rnd()<CUELA[i]){acaba();return done({libre:true,k})}e.int=i;return done({libre:false,k})},
    // al empezar a defenderte se para el reloj de la puerta
    evEmpieza(){sync();if(!S.ev||S.ev.fase!=='golpe')return no('ya');S.ev.fin=Date.now()+90e3;return done()},
    evPara(s){sync();return S.ev&&S.ev.fase==='golpe'?golpe(s):no('ya')},
    // para probarlas: ?evento=hacienda en la dirección
    evFuerza(k){sync();if(S.ev)return no('ya');if(!VISITAS[k]||!puede(k))return no('nada');llega(k,{prueba:1});return done()},
    /* resumen */
    worth,propsValue,cardsValue,rank:rankNow
  };
  sync();
  return api;
})();
