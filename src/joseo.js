/* Joseo: la pantalla de los tres trapicheos de BuckMe (zapatillas, rap y plantación).
   Las cuentas están en patrimonio.js y los dibujos en patrimonio-arte.js. Usa lo que define la página: P, $, eur, miles, toast, pago, sleep, ventana, SFX.
   build.py lo incrusta en la pestaña; abierto por separado se carga como <script src="joseo.js">. */
const JOSEO=(()=>{
  const K=['zap','rap','plan'];
  let jsel='zap';
  let ocup=0; // conversación, grabación o riego en marcha: lo que llegue de fuera espera para repintar
  const azar=a=>a[Math.floor(Math.random()*a.length)];
  const baraja=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  const plural=(n,a,b)=>`${n} ${n===1?a:b}`;
  // cambia un trozo de pantalla sin perder el foco del teclado (vuelve al botón equivalente)
  function cambia(el,html){if(!el)return;const f=document.activeElement,k=f&&el.contains(f)&&f.dataset?(f.dataset.do||'')+'|'+(f.dataset.id||''):null;el.innerHTML=html;
    if(k){const n=[...el.querySelectorAll('[data-do]')].find(b=>(b.dataset.do||'')+'|'+(b.dataset.id||'')===k);if(n)n.focus({preventScroll:true});else el.querySelector('button:not([disabled])')?.focus({preventScroll:true})}}
  const curro=()=>$('curro');

  /* ================= ARRIBA: LOS TRES TRAPICHEOS ================= */
  function estado(k){
    if(k==='zap'){const z=P.zap();return z.pares?plural(z.pares,'par por vender','pares por vender'):'Sin género'}
    if(k==='rap'){const n=P.temas().length,p=P.rapPend();return !n?'Nada sonando':p>=100?eur(p)+' por cobrar':plural(n,'tema sonando','temas sonando')}
    const p=P.plan(),ms=p.mac.map((_,i)=>P.maceta(i)).filter(Boolean),listas=ms.filter(m=>m.f>=1).length,sed=ms.filter(m=>m.f<1&&m.a<=0).length;
    return listas?plural(listas,'lista para cosechar','listas para cosechar'):sed?plural(sed,'con sed','con sed'):ms.length?'Creciendo':p.bol?plural(p.bol,'bolsa por vender','bolsas por vender'):'Macetas vacías'}
  // algo te espera dentro: punto naranja en la pestaña
  function llama(k){
    if(k==='zap')return P.zap().pares>0&&P.zap().gente>0;
    if(k==='rap')return P.rapPend()>=100||P.temas().some((_,i)=>P.tema(i).fin);
    const p=P.plan();return p.mac.some((_,i)=>{const m=P.maceta(i);return m&&(m.f>=1||m.a<=0)})||p.ped.some(o=>o&&o.q&&p.bol>=o.n)}
  const selector=()=>`<nav class="tres" aria-label="Trapicheos">${K.map(k=>`<button data-do="jIr" data-id="${k}"${k===jsel?' aria-current="true"':''}><span class="ji">${ARTE.JICO[k]()}</span><span class="jt"><b>${P.JOSEOS[k].name}</b><small id="je-${k}">${estado(k)}</small></span><i class="ojo" id="jo-${k}"${llama(k)&&k!==jsel?'':' hidden'}></i></button>`).join('')}</nav>`;

  /* ================= LA FICHA DE LA IZQUIERDA ================= */
  const NIV={zap:['Cuatro Rayas','Air Joseo','Yisus 350'],rap:['Hasta €120 por tema','Hasta €260 por tema','Hasta €600 por tema'],plan:['3 macetas','4 macetas y más cosecha','6 macetas y el agua dura el doble']};
  const TXT={zap:'Réplicas con su caja. Compras un lote de tres pares y lo colocas por chat: cada comprador regatea a su manera.',
    rap:'Grabas un tema rimando a tiempo y lo subes. Suena siete minutos y va dejando dinero, también con la página cerrada.',
    plan:'Plantas, riegas y cosechas. Sin agua no crece, pero tampoco se muere. Luego empaquetas y vendes a quien te lo pida.'};
  const REGLAS={zap:'Lee cómo escribe cada comprador antes de pedirle más: hay quien sube y hay quien se va. Si se acaban los interesados, renueva el anuncio o liquida lo que te quede a mitad de precio.',
    rap:'<b>Bots</b>: el tema suena 1,7 veces más desde ese momento, pero la plataforma puede pillarte. <b>Promo</b>: no tiene riesgo, pero no siempre funciona. Las dos solo cuentan para lo que falta por sonar: cuanto antes, mejor.',
    plan:'Mantén pulsada una maceta para regar y suelta en la franja verde. Si te pasas, se encharca y da menos. Los pedidos con <b>riesgo</b> pagan más, pero llaman más la atención.'};
  const SOSP=h=>h<20?'Nadie te mira':h<50?'Se empieza a hablar':h<80?'Das el cante':'Te están buscando';
  function ficha(){const k=jsel,n=P.nivel(k),sig=n<3?P.NIVEL[n]:0,h=P.heat();
    const pasos=P.JOSEOS[k].niveles.map((x,i)=>`<li class="${i<n?'hecho':i===n?'toca':''}"><i>${i<n?'✓':i+1}</i><span>${x}<small>${NIV[k][i]}</small></span><em>${i?eur(P.NIVEL[i]):'Gratis'}</em></li>`).join('');
    const b=sig&&pago(sig,`Subir a ${P.JOSEOS[k].niveles[n]} por ${eur(sig)}`);
    return `<h2>${P.JOSEOS[k].name}</h2><p class="txt">${TXT[k]}</p>
      <dl class="facts"><div><dt>Nivel</dt><dd>${P.JOSEOS[k].niveles[n-1]}</dd></div><div><dt>Ganado aquí</dt><dd id="jGan">${eur(P.ganado(k))}</dd></div></dl>
      <ol class="pasos">${pasos}</ol>${b?`<button class="ghost" data-do="jSube" ${b.off}>${b.txt}</button>`:''}
      <div class="sosp"><p><span>Sospecha</span><b id="jsT">${SOSP(h)}</b></p><div class="prog"><i id="jsB" style="width:${h}%"></i></div><small>Cuanto más Joseas, antes viene alguien a por ti. Son las consecuencias del joseo... Baja solo con el tiempo.</small></div>
      <div class="rules">${REGLAS[k]}</div>`}

  /* ================= ZAPATILLAS ================= */
  let mSel=0,chat=[],cliVisto=null,escribe=false,hilo=0;
  const NICK=['javi_23','LaMariii','el_pollo','sergio.vende','pakito88','nerea_zz','manu_ofertas','abuela_rock','d4vid','lore_compra','toni_m','cris92','ruben_trap','mamen_64','iker_k','sandra.rs'];
  const DICE={
    regatea:{hola:['Hola. ¿Lo último?','Buenas, ¿cuánto lo menos?','Hola, amigo. Te hago una oferta'],oferta:['Te doy {o} y voy yo a por ellas','{o} y me las llevo ya','¿{o}? Que seguro que están usadas'],
      sube:['Venga, {o}. Por ser tú','Vale, {o} y no se hable más','{o}. Me estás arruinando'],tope:['{o}. Más no tengo, de verdad','{o} y es mi última palabra'],adios:['Bueno, paso','Muy caro. Adiós','Ya encontraré otras']},
    madre:{hola:['Hola, son para mi hijo, que es muy buen niño','Buenas tardes. ¿Hay del 38?','Hola, ¿son originales? Es para un regalo'],oferta:['¿Te parece bien {o}?','Te puedo dar {o}, que es lo que tengo'],
      sube:['Bueno, {o}, que le hacen mucha ilusión','Venga, {o}. Pero no se lo digas a su padre'],tope:['{o} es lo máximo que puedo'],adios:['Uy, entonces no, gracias','Me lo pienso, gracias, guapo']},
    experto:{hola:['¿Tienen la etiqueta de dentro?','Esa costura no me cuadra','¿Me mandas foto de la suela?'],oferta:['Te doy {o} y no hago preguntas','{o}. Sé lo que estoy comprando'],
      sube:['{o}. Ni un euro más'],tope:['{o} y gracias'],adios:['Falsas. Te denuncio el anuncio','Ni de broma. Reportado']},
    prisa:{hola:['¡Las necesito hoy!','¿Puedes quedar en diez minutos?','Hola, es para un cumple de esta tarde'],oferta:['Te doy {o} ya mismo','{o} y quedamos ahora'],
      sube:['Vale, vale, {o}','¡{o}! Pero corre'],tope:['{o}, no me da para más'],adios:['Nada, ya las he pillado en otro lado']},
    visto:{hola:['¿Sigue disponible?'],oferta:['Te doy {o}','Me interesa. {o}'],sube:['{o}, ¿vale?'],tope:['{o}'],adios:['Ha dejado de escribir']}};
  const YO={mas:['Súbelo un poco','¿Y un poquito más?','Por eso no las suelto','Están nuevas, ¿eh?'],vale:['Hecho','Trato','Venga, tuyas']};
  const frase=(c,q,n=0)=>DICE[c.t][q][(Math.floor(c.v/7)+n)%DICE[c.t][q].length].replace('{o}',eur(c.o));
  const COLORES=['#3c97ff','#ff4d9d','#00a301','#b06bff','#ff7a00','#5ce1ff','#e4606a','#ffb700'];
  const inicial=c=>`<span class="m-av" style="background:${COLORES[c.v%COLORES.length]}" aria-hidden="true">${NICK[c.v%NICK.length][0].toUpperCase()}</span>`;
  const burbuja=m=>m.de==='sis'?`<p class="m-sis${m.ok?' ok':''}">${esc(m.t)}</p>`:`<p class="m-${m.de}">${esc(m.t)}</p>`;
  const listo=()=>!escribe&&!ocup&&chat.length>=2;
  function modelosHTML(){const n=P.nivel('zap');if(mSel>=n)mSel=0;const m=P.MODELOS[mSel],c=m.coste*P.LOTE,b=pago(c,`Comprar ${P.LOTE} pares por ${eur(c)}`);
    return `<div class="modelos">${P.MODELOS.map((x,i)=>`<button class="mod" data-do="zElige" data-id="${i}" aria-pressed="${i===mSel}" ${i<n?'':'disabled'}>${ARTE.zapa(i)}<b>${x.name}</b><small>${i<n?`Te cuestan ${eur(x.coste)} el par<br>En la calle, unos ${eur(x.pvp)}`:`Desde el nivel ${i+1}`}</small></button>`).join('')}</div>
      <div class="cta"><button class="play" data-do="zCompra" ${b.off}>${b.txt}</button></div>`}
  const finAnuncio=()=>{const r=P.zapAnuncio(),b=pago(r,`Renovar el anuncio por ${eur(r)}`);return `<button class="play" data-do="zRenueva" ${b.off}>${b.txt}</button><button class="ghost" data-do="zLiquida">Liquidar por ${eur(P.zapSaldo())}</button>`};
  function respHTML(c){const ok=listo()?'':'aria-disabled="true"';
    return `<p class="m-of">Ofrece <b>${eur(c.o)}</b></p><div class="m-bts"><button class="play" data-do="zVale" ${ok}>Vender por ${eur(c.o)}</button><button class="ghost" data-do="zMas" ${ok}>Pedir más</button><button class="ghost" data-do="zPasa" ${ok}>Pasar</button></div>`}
  function movilHTML(){const z=P.zap(),c=z.gente?P.zapCliente():null;
    if(!c)return `<div class="movil"><div class="m-cab"><span class="m-app">Trapi</span><span><b>Tus anuncios</b><small>Segunda mano</small></span></div><div class="m-vacio"><p>Ya nadie mira tu anuncio y te ${z.pares>1?'quedan':'queda'} ${plural(z.pares,'par','pares')}.</p>${finAnuncio()}</div></div>`;
    return `<div class="movil"><div class="m-cab">${inicial(c)}<span><b>@${NICK[c.v%NICK.length]}</b><small>${'★'.repeat(3+c.v%3)}${'☆'.repeat(2-c.v%3)} · ${plural(c.v%7+1,'valoración','valoraciones')}</small></span></div>
      <div class="m-chat" id="zChat" role="log" aria-live="polite">${chatHTML()}</div><div class="m-resp" id="zResp">${respHTML(c)}</div></div>`}
  const chatHTML=()=>chat.map(burbuja).join('')+(escribe?'<p class="m-esc"><span class="sr">Escribiendo</span><i></i><i></i><i></i></p>':'');
  function zapHTML(){const z=P.zap();if(!z.pares)return modelosHTML();const m=P.MODELOS[z.m];
    return `<div class="venta"><div class="mostrador">${ARTE.zapa(z.m,'class="zz"')}<div class="cajas">${Array.from({length:z.pares},()=>ARTE.caja(z.m,m.name)).join('')}</div>
      <p><b>${plural(z.pares,'par','pares')}</b> de ${m.name}<small id="zGente">${z.gente?plural(z.gente,'interesado','interesados')+' en el anuncio':'Nadie mira ya tu anuncio'}</small></p></div>${movilHTML()}</div>`}
  function pintaChat(){const ch=$('zChat');if(!ch)return;ch.innerHTML=chatHTML();ch.scrollTop=ch.scrollHeight;const c=P.zap().cli;if(c)cambia($('zResp'),respHTML(c))}
  // un comprador nuevo saluda y hace su oferta
  async function abreChat(){const c=P.zapCliente();if(!c||cliVisto===c.v)return;cliVisto=c.v;chat=[];const yo=++hilo;ocup++;
    try{escribe=true;pintaChat();await sleep(650);if(yo!==hilo)return;chat.push({de:'el',t:frase(c,'hola')});pintaChat();SFX.msg();
      await sleep(750);if(yo!==hilo)return;chat.push({de:'el',t:frase(c,c.k?'sube':'oferta',1)});escribe=false;SFX.msg()}
    finally{ocup--;if(yo===hilo){escribe=false;pintaChat()}}}
  function siguiente(){cliVisto=null;chat=[];escribe=false;hilo++;cambia(curro(),zapHTML());abreChat();pintaBarra()}
  const zap={
    zElige(b){mSel=+b.dataset.id;SFX.pick(1);cambia(curro(),zapHTML())},
    zCompra(){const r=P.zapCompra(mSel);if(!r.ok)return toast('No tienes saldo suficiente');SFX.buy();cliVisto=null;chat=[];pintaBarra();pintaLado();cambia(curro(),zapHTML());abreChat()},
    async zMas(b){if(b.getAttribute('aria-disabled')||!listo())return;const c=P.zapCliente();if(!c)return;const yo=hilo;ocup++;
      try{chat.push({de:'yo',t:azar(YO.mas)});escribe=true;pintaChat();SFX.send();await sleep(650+Math.random()*450);if(yo!==hilo)return;
        const r=P.zapMas();if(!r.ok){siguiente();return}
        if(!r.queda){escribe=false;chat.push({de:'el',t:frase(c,'adios',c.k)},{de:'sis',t:c.t==='visto'?'Te ha dejado en visto':'Ha cerrado el chat'});pintaChat();SFX.lose();await sleep(1300);if(yo===hilo)siguiente();return}
        escribe=false;chat.push({de:'el',t:frase({...c,o:r.oferta},r.ultima?'tope':'sube',c.k)});SFX.msg()}
      finally{ocup--;if(yo===hilo){escribe=false;pintaChat()}}},
    async zVale(b){if(b.getAttribute('aria-disabled')||!listo())return;const c=P.zapCliente();if(!c)return;const yo=hilo;ocup++;
      try{chat.push({de:'yo',t:azar(YO.vale)});pintaChat();SFX.send();await sleep(550);if(yo!==hilo)return;const r=P.zapVale();if(!r.ok){siguiente();return}
        if(r.vendido){chat.push({de:'sis',t:`Vendido por ${eur(r.amount)}`,ok:1});pintaChat();SFX.coins(5);pintaBarra();pintaLado()}
        else{escribe=true;pintaChat();await sleep(1100);escribe=false;chat.push({de:'sis',t:'Te ha dejado en visto'});pintaChat();SFX.lose()}
        await sleep(1300);if(yo===hilo)siguiente()}
      finally{ocup--}},
    zPasa(b){if(b.getAttribute('aria-disabled')||!listo())return;if(P.zapPasa().ok){SFX.pick(0);siguiente()}},
    zRenueva(){const r=P.zapRenueva();if(!r.ok)return toast('No tienes saldo suficiente');SFX.buy();siguiente()},
    zLiquida(b){if(!seguro(b,'Pulsa otra vez para liquidar'))return;const r=P.zapLiquida();if(!r.ok)return;SFX.cash();toast(`Liquidado por ${eur(r.amount)}`,1);siguiente();pintaLado()}};

  /* ================= RAP ================= */
  // verso, principio del siguiente, la rima buena y dos que no riman
  const RIMAS=[
    ['Vengo de abajo, no tengo ni un duro,','pero esta noche me como el…','futuro','desayuno','bocadillo'],
    ['Cuarenta euros tengo en la cuenta','y el día uno me suben la…','renta','luz','nómina'],
    ['Entré en la oficina con traje prestado,','salí por la puerta y ya me habían…','echado','visto','llamado'],
    ['Mi currículum vuela por toda la ciudad,','en el asunto pone «con…','necesidad»','prisa»','foto»'],
    ['Fui a la entrevista con mucha ilusión,','me ofrecen un sueldo de media…','ración','jornada','hora'],
    ['Mi primo me dice que invierta en ladrillo,','yo tengo lo justo para un…','bocadillo','café','piso'],
    ['Sello el paro con boli dorado,','el funcionario se queda…','parado','dormido','contento'],
    ['Tengo un estudio que es una monada:','la cama, la ducha y la tele en la…','entrada','cocina','pared'],
    ['La banca siempre gana, me dijo el crupier,','yo puse mi sueldo y no lo volví a…','ver','tocar','contar'],
    ['Caballo perdedor, apuesta segura,','mi ticket ganador vive en la…','basura','cartera','nevera'],
    ['Salió el treinta y dos y yo llevaba el cero,','mañana pido fiado al…','panadero','vecino','banco'],
    ['Con dos cartas malas me quiero plantar,','la mesa me mira y me pongo a…','sudar','reír','toser'],
    ['Mi vecina escucha detrás de la puerta,','a las cuatro de la mañana sigue…','despierta','mirando','cotilla'],
    ['Vendo zapatillas con media etiqueta,','si llueve un poquito se les cae la…','careta','suela','goma'],
    ['Riego mis plantas con mucho cariño,','les canto una nana como si fueran un…','niño','bebé','gato'],
    ['Quiero un chalet con piscina y jardín,','de momento tengo un cubo y un…','calcetín','balcón','flotador'],
    ['No tengo jefe, no tengo horario,','tampoco tengo dinero en el…','armario','banco','bolsillo'],
    ['Subí mi tema con mucha paciencia,','de momento el bot es toda mi…','audiencia','familia','gente'],
    ['Hacienda me escribe cartas de amor,','las leo despacio y me entra…','calor','frío','sueño'],
    ['Firmé la hipoteca a cuarenta años,','la pago con sueldos y con…','apaños','monedas','suerte'],
    ['Mi cuñado sabe de todo un montón,','arregla la tele y rompe el…','sillón','mando','sofá'],
    ['Hoy desayuno café con humo,','mañana, si cobro, me pido un…','zumo','churro','bollo'],
    ['Bajé por tabaco y volví con un plan,','lo malo del plan es que no tiene…','pan','final','dinero'],
    ['Mi abuela me dice «búscate un empleo»,','abuela, tranquila, que vivo del…','joseo','aire','cuento'],
    ['Tengo más deudas que seguidores,','me siguen los bancos y los…','cobradores','vecinos','bots'],
    ['El lunes me llaman para un contrato,','seguro que es de becario y…','barato','temprano','corto']];
  const TITULOS=['Renta antigua','Nómina cero','Flow de ladrillo','Lunes al sol','Fianza y mes','Modo becario','IVA incluido','Sin contrato','Joseo fino','Cuñado VIP',
    'Quinto sin ascensor','Hipoteca y trap','El casero llama','Ticket perdido','Cero en la cuenta','Plaza del barrio','Banca rota','Cuatro rayas','La vecina lo sabe','Bizum pendiente','Tarifa plana','Hacienda somos todos'];
  const RONDA=6000,RONDAS=4;
  let grab=null,hecho=null,rima=null;
  const etiqueta=q=>q>=90?'Temazo':q>=70?'Suena a hit de barrio':q>=45?'Se deja oír':'Ni tu madre lo pone';
  function temasHTML(){const ts=P.temas();if(!ts.length)return `<p class="vacio">Aún no has subido nada. Graba un tema y empezará a sonar.</p>`;
    const pend=P.rapPend(),fin=ts.some((_,i)=>P.tema(i).fin),cb=P.rapBotsCoste(),cp=P.rapPromoCoste(),ob=P.cantPay(cb),op=P.cantPay(cp);
    return `<ul class="lista">${ts.map((m,i)=>{const v=P.tema(i);
      return `<li class="tm"><span class="pt">${ARTE.portada(m.art)}</span><span class="tn"><b>${esc(m.n)}</b><small><span id="tEs${i}">${miles(v.escuchas)}</span> escuchas · calidad ${m.q}${m.bots?' · '+plural(m.bots,'bot','bots'):''}${m.promo?' · con promo':''}</small><span class="prog"><i id="tVi${i}" style="width:${v.vida*100}%"></i></span></span>
        <span class="tp" id="tPe${i}">${eur(v.pend,1)}</span><span class="tb">${v.fin?'<em>Terminado</em>':`<button class="ghost" data-do="rBots" data-id="${i}" ${m.bots>=P.BOTS.max||ob?'disabled':''}>Bots · ${eur(cb)}</button><button class="ghost" data-do="rPromo" data-id="${i}" ${m.promo||op?'disabled':''}>Promo · ${eur(cp)}</button>`}</span></li>`}).join('')}</ul>
      <button class="play" id="rCobra" data-do="rCobra" ${pend>=1||fin?'':'disabled'}>${pend>=1||!fin?'Cobrar '+eur(pend,1):'Quitar los terminados'}</button>`}
  function mesaRap(){const lleno=P.temas().length>=P.TEMAS;
    if(grab)return `<div class="letra" id="rLetra" aria-live="polite"></div>`;
    if(hecho){const lv=P.nivel('rap'),deja=P.BASE[lv-1]*Math.pow(hecho.q/100,1.4);
      return `<div class="hecho">${ARTE.portada(hecho.art)}<div><small>Tema grabado</small><b>${esc(hecho.n)}</b><p>Calidad <strong>${hecho.q}</strong> · ${etiqueta(hecho.q)}</p><p class="mini">Puede dejar unos ${eur(deja)} en siete minutos</p>
        <div class="bts"><button class="play" data-do="rPublica" ${lleno?'disabled':''}>${lleno?'Tienes 3 temas sonando':'Subirlo'}</button><button class="ghost" data-do="rGraba">Grabar otra vez</button></div></div></div>`}
    return `<div class="cta"><button class="play" data-do="rGraba" ${lleno?'disabled':''}>${lleno?'Tienes 3 temas sonando':'Grabar un tema'}</button></div>`}
  const rapHTML=()=>`<div class="estudio">${ARTE.estudio(P.nivel('rap'),!!grab)}<div class="sobre" id="rMesa">${mesaRap()}</div></div><div class="temas" id="rTemas">${temasHTML()}</div>`;
  function pintaRonda(v,op){const l=$('rLetra');if(!l)return;
    l.innerHTML=`<div class="compas"><i class="vital" style="animation-duration:${RONDA}ms"></i></div><p class="verso">${esc(v[0])}</p><p class="verso dos">${esc(v[1])}</p>
      <div class="rimas">${op.map((x,i)=>`<button class="ghost" data-do="rRima" data-id="${i}">${esc(x)}</button>`).join('')}</div>
      <div class="puntos">${Array.from({length:RONDAS},(_,i)=>`<i class="${i<grab.res.length?(grab.res[i]?'si':'no'):''}"></i>`).join('')}</div>`;
    l.querySelector('.rimas button')?.focus({preventScroll:true,focusVisible:tecla})}
  // una ronda: aparece el verso y hay que elegir la rima antes de que acabe el compás
  function ronda(v){return new Promise(fin=>{const op=baraja([v[2],v[3],v[4]]),t0=performance.now();let hecho2=false;
    const acaba=(i)=>{if(hecho2)return;hecho2=true;clearTimeout(to);rima=null;const bien=i!==null&&op[i]===v[2],quedan=RONDA-(performance.now()-t0);
      const l=$('rLetra');if(l){l.querySelectorAll('.rimas button').forEach((b,k)=>{b.setAttribute('aria-disabled','true');if(op[k]===v[2])b.classList.add('si');else if(k===i)b.classList.add('no')});
        l.querySelector('.compas i')?.style.setProperty('animation-play-state','paused')}
      bien?SFX.bien():SFX.mal();fin(bien?15+10*Math.min(1,Math.max(0,quedan/(RONDA-1200))):0)};
    const to=setTimeout(()=>acaba(null),RONDA);rima=acaba;pintaRonda(v,op)})}
  async function graba(){if(ocup||P.temas().length>=P.TEMAS&&!hecho)return;ocup++;hecho=null;const yo={res:[],pts:0};grab=yo;
    cambia(curro(),rapHTML());SFX.beat(true);
    try{const vs=baraja(RIMAS).slice(0,RONDAS);
      for(const v of vs){const p=await ronda(v);if(grab!==yo)return;yo.res.push(p>0);yo.pts+=p;await sleep(750);if(grab!==yo)return}
      hecho={n:azar(TITULOS),q:Math.round(yo.pts),art:Math.floor(Math.random()*6)};grab=null;SFX.beat(false);hecho.q>=70?SFX.win():SFX.pick(1);cambia(curro(),rapHTML())}
    finally{if(grab===yo)grab=null;SFX.beat(false);ocup--}}
  const rap={
    rGraba:graba,
    rRima(b){if(rima&&!b.getAttribute('aria-disabled'))rima(+b.dataset.id)},
    rPublica(){if(!hecho)return;const r=P.rapPublica(hecho.n,hecho.q,hecho.art);if(!r.ok)return toast('Ya tienes 3 temas sonando');SFX.envelope();toast(`«${hecho.n}» ya está sonando`,1);hecho=null;cambia(curro(),rapHTML());pintaBarra()},
    rBots(b){const r=P.rapBots(+b.dataset.id);if(!r.ok)return toast('No tienes saldo suficiente');SFX.chips();toast('Bots puestos: ahora suena más… y se nota más',1);cambia($('rTemas'),temasHTML());pintaBarra();pintaLado()},
    rPromo(b){const r=P.rapPromo(+b.dataset.id);if(!r.ok)return toast('No tienes saldo suficiente');r.x>3?SFX.bigWin():r.x>1.5?SFX.win():SFX.lose();
      toast(r.x>3?'¡Se ha hecho viral!':r.x>1.5?'La promo funciona: suena bastante más':'La promo apenas se ha notado',r.x>1.5);cambia($('rTemas'),temasHTML());pintaBarra()},
    rCobra(){const r=P.rapCobra();if(!r.ok)return;if(r.amount){SFX.coins(6);toast('Cobrado: '+eur(r.amount,1),1)}cambia($('rTemas'),temasHTML());cambia($('rMesa'),mesaRap());pintaBarra();pintaLado()}};

  /* ================= PLANTACIÓN ================= */
  const VEL=.65,TOPE=1.25; // agua por segundo con la regadera, y hasta dónde llega la marca
  let riego=null,visto={};
  const cubo=m=>m?`${Math.floor(m.f*30)}|${m.a<=0?1:0}|${m.a>.5?2:m.a>.2?1:0}|${Math.round(m.c*20)}`:'x';
  function macHTML(i){const m=P.maceta(i);visto[i]=cubo(m);
    if(!m){const b=pago(P.SEMILLA,'Plantar por '+eur(P.SEMILLA));return `<div class="mac vacia" data-i="${i}">${ARTE.planta(null)}<span class="ml"><button class="mb" data-do="pPlanta" data-id="${i}" ${b.off}>${b.txt}</button></span></div>`}
    const lista=m.f>=1,sed=m.a<=0;
    return `<div class="mac${lista?' lista':sed?' sed':''}" data-i="${i}">${lista?`<button class="mhit" data-do="pCosecha" data-id="${i}" aria-label="Cosechar la maceta ${i+1}">`:`<button class="mhit" data-riega="${i}" aria-label="Regar la maceta ${i+1}. Mantén pulsado y suelta en la franja verde">`}${ARTE.planta(m.f,m.a,m.c)}</button>
      ${lista?'':`<span class="gauge" aria-hidden="true"><i class="zona"></i><i class="nivel vital" style="transform:scaleY(${Math.min(1,m.a)/TOPE})"></i></span>`}<span class="lata" aria-hidden="true">${ARTE.regadera()}<i></i><i></i><i></i></span>
      <span class="ml"><b>${lista?'Lista':sed?'Tiene sed':'Creciendo'}</b><small id="mF${i}">${lista?'Toca para cosechar':Math.floor(m.f*100)+'%'}</small></span></div>`}
  const empaqueta=()=>{const n=P.porEmpaquetar();return `<button class="play" data-do="pEmpaqueta" ${n?'':'disabled'}>${n?`Empaquetar ${plural(n,'bolsa','bolsas')}`:`Faltan ${P.GRAMOS-P.plan().g%P.GRAMOS} g para una bolsa`}</button>`};
  function pedidosHTML(){const p=P.plan(),ps=P.pedidos(),t=Date.now();
    return `<h3>Pedidos</h3>${ps.map((o,i)=>{if(!o.q)return `<div class="ped hueco">Esperando a que alguien escriba…</div>`;const c=P.CARD[o.q],falta=p.bol<o.n;
      return `<div class="ped${o.r?' riesgo':''}"><span class="av r-${c.r}">${ARTE.retrato(o.q,c.r,1)}</span><span class="pd"><b>${c.name}</b><small>${plural(o.n,'bolsa','bolsas')} a ${eur(o.p)}${o.r?' · <em>con riesgo</em>':''}</small><span class="prog"><i data-f="${o.f}" style="width:${Math.max(0,Math.min(1,(o.f-t)/150e3))*100}%"></i></span></span>
        <button class="play" data-do="pVende" data-id="${i}" ${falta?'disabled':''}>${falta?`Te ${o.n-p.bol>1?'faltan':'falta'} ${plural(o.n-p.bol,'bolsa','bolsas')}`:'Vender por '+eur(o.n*o.p)}</button></div>`}).join('')}`}
  const mesaHTML=()=>{const p=P.plan();return `${ARTE.bolsa(1,'class="tbg"')}<p><b>${p.g} g</b> de cogollos<br><b>${plural(p.bol,'bolsa lista','bolsas listas')}</b></p>${empaqueta()}`};
  function planHTML(){const n=P.MACETAS[P.nivel('plan')-1];
    return `<div class="armario" style="--n:${n};--m:${Math.min(n,3)}">${Array.from({length:n},(_,i)=>macHTML(i)).join('')}</div>
      <div class="mesa2"><div class="tajo" id="pMesa">${mesaHTML()}</div><div class="peds" id="pPeds">${pedidosHTML()}</div></div>`}
  function pintaMac(i){const e=document.querySelector(`.mac[data-i="${i}"]`);if(!e)return;const f=document.activeElement&&e.contains(document.activeElement);e.outerHTML=macHTML(i);
    if(f)document.querySelector(`.mac[data-i="${i}"] button`)?.focus({preventScroll:true})}
  function flota(e,t,c){const s=document.createElement('span');s.className='sube '+(c||'');s.textContent=t;e.appendChild(s);setTimeout(()=>s.remove(),1300)}
  function empiezaRiego(i,b){if(riego)return;const m=P.maceta(i);if(!m||m.f>=1)return;const tile=b.closest('.mac'),niv=tile.querySelector('.nivel');if(!niv)return;
    riego={i,a0:m.a,t0:performance.now(),tile};ocup++;tile.classList.add('riega-on');
    // CSS dibuja la subida del agua; aquí solo se apunta cuándo empezó para saber dónde estaba al soltar
    niv.style.transition='none';niv.style.transform=`scaleY(${m.a/TOPE})`;niv.offsetHeight;niv.style.transition=`transform ${(TOPE-m.a)/VEL}s linear`;niv.style.transform='scaleY(1)';SFX.agua(true)}
  function paraRiego(){if(!riego)return;const r=riego;riego=null;ocup--;SFX.agua(false);const hasta=Math.min(TOPE,r.a0+VEL*(performance.now()-r.t0)/1000);
    r.tile.classList.remove('riega-on');const niv=r.tile.querySelector('.nivel');niv.style.transition='none';niv.style.transform=`scaleY(${Math.min(TOPE,hasta)/TOPE})`;
    if(hasta-r.a0<.03){pintaMac(r.i);return} // un toque sin mantener: no cuenta
    const x=P.regar(r.i,hasta);if(!x.ok){pintaMac(r.i);return}
    flota(r.tile,x.r==='bien'?'¡Perfecto!':x.r==='charco'?'¡Encharcada!':'Le falta agua',x.r);(x.r==='bien'?SFX.bien:x.r==='charco'?SFX.mal:SFX.gota)();
    setTimeout(()=>{pintaMac(r.i);pintaSel()},650)}
  document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-riega]');if(!b||e.button>0)return;e.preventDefault();empiezaRiego(+b.dataset.riega,b)});
  addEventListener('pointerup',paraRiego);addEventListener('pointercancel',paraRiego);addEventListener('blur',paraRiego);
  document.addEventListener('keydown',e=>{const b=e.target;if((e.key===' '||e.key==='Enter')&&b&&b.dataset&&b.dataset.riega!==undefined){e.preventDefault();if(!e.repeat)empiezaRiego(+b.dataset.riega,b)}});
  document.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')paraRiego()});
  // empaquetar y rimar con el teclado o al primer toque, sin esperar a soltar
  document.addEventListener('keydown',e=>{if(cinta&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(!e.repeat)plan.pCierra();return}
    if(rima&&/^[123]$/.test(e.key)){const b=document.querySelectorAll('.rimas button')[+e.key-1];if(b)rap.rRima(b)}});
  document.addEventListener('keyup',e=>{if(cinta&&e.key===' ')e.preventDefault()});
  document.addEventListener('pointerdown',e=>{if(cinta&&e.target.closest&&e.target.closest('#cBtn')){e.preventDefault();plan.pCierra()}});
  document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('[data-riega]'))e.preventDefault()});
  /* empaquetar: las bolsas pasan por la cinta y hay que cerrarlas sobre la marca */
  let cinta=null;
  function pasaBolsa(){const c=cinta;if(!c)return;const v=$('via');if(!v)return;c.dur=Math.max(800,1300-c.i*70);c.t0=performance.now();c.toca=false;
    v.innerHTML=`<span class="bc">${ARTE.bolsa(1)}</span>`;v.style.animation='none';v.offsetHeight;v.style.animation=`pasa ${c.dur}ms linear forwards`;
    clearTimeout(c.to);c.to=setTimeout(()=>marca(false,'Se ha pasado'),c.dur)}
  function marca(bien,txt){const c=cinta;if(!c)return;clearTimeout(c.to);c.toca=true;c.res.push(bien);const v=$('via');
    if(v){v.style.animationPlayState='paused';v.querySelector('.bc')?.classList.add(bien?'cerrada':'rota')}
    const k=$('cc');if(k)k.children[c.i].className=bien?'si':'no';bien?SFX.cierra():SFX.mal();$('cTxt').textContent=txt;c.i++;
    setTimeout(()=>{if(cinta!==c)return;c.i<c.n?pasaBolsa():acabaCinta()},520)}
  function acabaCinta(){const c=cinta;if(!c)return;cinta=null;ocup--;const ok=c.res.filter(Boolean).length,r=P.empaquetar(c.res.length,ok);
    $('winIn').innerHTML=`<h2>Empaquetado</h2><p class="txt">${ok===c.res.length?'Todas bien cerradas.':`Has cerrado bien ${ok} de ${c.res.length}. Las otras se han perdido.`}</p>
      <div class="cuenta grande">${c.res.map(x=>`<i class="${x?'si':'no'}"></i>`).join('')}</div><button class="play" data-do="cierra">Volver a la plantación</button>`;
    $('winIn').querySelector('.play').focus();if(r.ok&&ok)SFX.coins(3);pintaPlan()}
  function pintaPlan(){if(jsel!=='plan'||!curro())return;cambia($('pMesa'),mesaHTML());cambia($('pPeds'),pedidosHTML());pintaSel()}
  const plan={
    pPlanta(b){const r=P.plantar(+b.dataset.id);if(!r.ok)return toast('No tienes saldo suficiente');SFX.gota();pintaMac(+b.dataset.id);pintaBarra();pintaSel()},
    pCosecha(b){const i=+b.dataset.id,r=P.cosechar(i);if(!r.ok)return;SFX.cosecha();const e=document.querySelector(`.mac[data-i="${i}"]`);if(e)flota(e,`+${r.g} g`,'bien');setTimeout(()=>{pintaMac(i);pintaPlan()},500)},
    pEmpaqueta(){const n=P.porEmpaquetar();if(!n||ocup)return;ocup++;cinta={n,i:0,res:[]};
      ventana(`<h2>Empaquetar</h2><p class="txt">Pulsa <b>Cerrar</b> justo cuando la bolsa pase por la marca. Las mal cerradas se pierden.</p>
        <div class="cinta"><i class="marca"></i><span class="via vital" id="via"></span></div><p class="pista2" id="cTxt" aria-live="polite">&nbsp;</p>
        <div class="cuenta" id="cc">${'<i></i>'.repeat(n)}</div><button class="play" id="cBtn" data-do="pCierra">Cerrar</button>`);
      $('cBtn').focus({focusVisible:false});setTimeout(pasaBolsa,500)},
    pCierra(){const c=cinta;if(!c||c.toca||!c.t0)return;const p=(performance.now()-c.t0)/c.dur,d=Math.abs(p-.5);marca(d<.055,d<.022?'¡Clavada!':d<.055?'Bien cerrada':p<.5?'Demasiado pronto':'Demasiado tarde')},
    pVende(b){const i=+b.dataset.id,o={...P.plan().ped[i]},r=P.vender(i);if(!r.ok)return pintaPlan();SFX.coins(4);toast(`${P.CARD[o.q].name}: ${eur(r.amount)}`,1);pintaPlan();pintaBarra();pintaLado()}};
  // si se cierra la ventana a medias, cuenta lo que ya ha pasado por la cinta
  $('win').addEventListener('close',()=>{if(!cinta)return;const c=cinta;cinta=null;clearTimeout(c.to);ocup--;if(c.res.length)P.empaquetar(c.res.length,c.res.filter(Boolean).length);pintaPlan()});

  /* ================= LO QUE VE LA PÁGINA ================= */
  function tablero(){return selector()+`<section class="curro" id="curro" data-k="${jsel}">${jsel==='zap'?zapHTML():jsel==='rap'?rapHTML():planHTML()}</section>`}
  // después de pintar: lo que tiene que arrancar solo
  function monta(){if(jsel==='zap'&&P.zap().pares&&P.zap().gente)abreChat()}
  // al irse de la sección se corta lo que esté a medias
  function sale(){hilo++;cliVisto=null;chat=[];escribe=false;if(grab){grab=null;if(rima)rima(null)}SFX.beat(false);paraRiego()}
  function pintaSel(){K.forEach(k=>{const e=$('je-'+k);if(e)e.textContent=estado(k);const o=$('jo-'+k);if(o)o.hidden=!(llama(k)&&k!==jsel)})}
  // lo que cambia solo, cuatro veces por segundo
  function late(){if(!curro())return;pintaSel();const h=P.heat(),b=$('jsB');if(b){b.style.width=h+'%';$('jsT').textContent=SOSP(h)}
    if(jsel==='rap'){let rehacer=false;P.temas().forEach((m,i)=>{const v=P.tema(i),e=$('tEs'+i);if(!e){rehacer=true;return}e.textContent=miles(v.escuchas);$('tPe'+i).textContent=eur(v.pend,1);$('tVi'+i).style.width=v.vida*100+'%';if(v.fin&&!$('tPe'+i).closest('.tm').querySelector('em'))rehacer=true});
      const c=$('rCobra');if(c){const p=P.rapPend();if(p>=1){c.disabled=false;c.textContent='Cobrar '+eur(p,1)}}if(rehacer)cambia($('rTemas'),temasHTML())}
    if(jsel==='plan'){const n=P.MACETAS[P.nivel('plan')-1];for(let i=0;i<n;i++){if(riego&&riego.i===i)continue;const m=P.maceta(i);if(cubo(m)!==visto[i]){pintaMac(i);continue}
        if(m&&m.f<1){const g=document.querySelector(`.mac[data-i="${i}"] .nivel`);if(g)g.style.transform=`scaleY(${Math.min(1,m.a)/TOPE})`;const f=$('mF'+i);if(f)f.textContent=Math.floor(m.f*100)+'%'}}
      const t=Date.now();let caduca=false;document.querySelectorAll('.ped .prog i').forEach(e=>{const f=+e.dataset.f;e.style.width=Math.max(0,Math.min(1,(f-t)/150e3))*100+'%';if(t>=f)caduca=true});
      if(caduca||P.plan().ped.some(o=>o&&!o.q&&t>=o.f))cambia($('pPeds'),pedidosHTML())}}
  const DO=Object.assign({
    jIr(b){if(b.dataset.id===jsel)return;sale();jsel=b.dataset.id;SFX.pick(1);pinta()},
    jSube(){const r=P.sube(jsel);if(!r.ok)return toast('No tienes saldo suficiente');SFX.lights();toast(`Ahora: ${P.JOSEOS[jsel].niveles[P.nivel(jsel)-1]}`,1);pinta()}},zap,rap,plan);
  return{tablero,ficha,monta,late,sale,DO,aviso:()=>K.some(llama),ocupado:()=>ocup>0||!!grab||!!riego||!!cinta,get sel(){return jsel}};
})();
