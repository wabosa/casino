/* Visitas de BuckMe: Hacienda, la policía, la abogada de la marca, el robot de la plataforma, una avería y tu cuñado.
   Primero avisan (se pueden intentar evitar una vez), luego llaman a la puerta y se les hace counter con un minijuego.
   Vive en la página principal para que ninguna partida se corte. Nunca abre una ventana sola: avisa y espera a que pulses.
   Las reglas y el dinero están en patrimonio.js (casinoPatrimonio) y los dibujos en patrimonio-arte.js (ARTE).
   Usa frame y drawPat de shell.html. build.py lo incrusta; abierto por separado se carga como <script src="eventos.js">. */
(()=>{
const P=window.casinoPatrimonio,W=window.casinoWallet,A=window.ARTE;
if(!P||!W||!A||typeof SFX==='undefined')return;
const $=id=>document.getElementById(id);
const miles=n=>{const s=String(n);return s.length>4?s.replace(/\B(?=(\d{3})+$)/g,'\u202f'):s};
const eur=c=>{c=Math.round(c);const d=c%100;return'€'+miles(Math.floor(c/100))+(d?'.'+String(d).padStart(2,'0'):'')};
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const azar=n=>Math.floor(Math.random()*n);
const baraja=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=azar(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const casa=id=>id&&P.PROP[id]?P.PROP[id].name:'uno de tus pisos';
const txt=(x,id)=>typeof x==='function'?x(id):x;
const X='<svg viewBox="0 0 14 14" width="12" height="12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg>';
document.body.insertAdjacentHTML('afterbegin',A.DEFS);

/* ---------- quién viene y qué dice ----------
   t: aviso · tg: cuando llama a la puerta · pierde: lo que se lleva si no haces nada · op: las dos formas de evitarlo (con su resultado en ok/ko) */
const V={
  hacienda:{n:'Hacienda',t:'Hacienda pregunta por ti',tg:'Hacienda llama a la puerta',
    rumor:'Dicen que Hacienda está mirando tus movimientos de este mes.',golpe:'El inspector trae una carpeta muy gorda.',
    pierde:r=>`Si entra, se lleva <b>${eur(r)}</b> de tu saldo.`,
    op:['Llamar a la gestora','Hacerte el loco'],ok:['La gestora ha presentado cuatro papeles y Hacienda se ha olvidado de ti.','Te has hecho el loco y ha colado. Por ahora.'],
    ko:['La gestora no coge el teléfono. Viene igual.','No ha colado: tienen tu dirección.'],
    pista:'Se lleva una parte de lo que tengas libre: lo que gastes antes de que llegue, no lo ve.',
    juego:'Cuadra las cuentas',como:'Marca los tickets que suman justo lo que te piden. Si te pasas, no vale.'},
  redada:{n:'La policía',t:'La policía ronda tu portal',tg:'La policía está en el rellano',
    rumor:'Un vecino ha dicho que de tu casa sale un olor raro.',golpe:'Han subido y preguntan por la plantación.',
    pierde:()=>'Si entran, se llevan las plantas, los cogollos y las bolsas.',
    op:['Que la vecina vigile la escalera','Abrir las ventanas'],ok:['La vecina les ha dado conversación hasta que se han ido.','Corriente de aire y ni rastro del olor. Se van.'],
    ko:['La vecina se ha ido a misa. Suben igual.','El olor sigue ahí. Suben igual.'],
    pista:'Lo que vendas antes de que suban ya no lo pueden encontrar.',
    juego:'Esconde la plantación',como:'Toca todo lo que te delata antes de que abran. Lo demás, ni lo toques.'},
  marca:{n:'La marca',t:'La marca te ha encontrado',tg:'La abogada quiere ver tus cajas',
    rumor:'Una abogada está preguntando por tus anuncios de zapatillas.',golpe:'Dice que tus zapatillas no son lo que pone en la caja.',
    pierde:r=>`Si las revisa, se lleva tus pares (<b>${eur(r)}</b> de género).`,
    op:['Pasarle con la teleoperadora','Borrar los anuncios'],ok:['La teleoperadora la ha tenido en espera hasta que ha colgado.','Sin anuncios no hay pruebas. Se va.'],
    ko:['La teleoperadora te la ha pasado. Viene igual.','Tenía capturas. Viene igual.'],
    pista:'Si vendes o liquidas los pares antes de que llegue, no tiene nada que revisar.',
    juego:'¿Original o réplica?',como:'Enséñale la etiqueta bien escrita. Son tres rondas.'},
  purga:{n:'La plataforma',t:'La plataforma busca bots',tg:'El robot revisa tus temas',
    rumor:'La plataforma de música está mirando las escuchas raras.',golpe:'Quiere comprobar que te escucha gente de verdad.',
    pierde:r=>`Si te pilla, borra los temas con bots y lo que les queda por sonar (<b>${eur(r)}</b>).`,
    op:['Que una influencer dé la cara','Apagar los bots un rato'],ok:['La influencer ha dicho que te escucha cada mañana. Pasas la revisión.','Sin bots no hay nada raro. Pasas la revisión.'],
    ko:['La influencer no contesta. Te revisan igual.','Ya habían visto las escuchas. Te revisan igual.'],
    pista:'Lo que ya hayas cobrado de esos temas no te lo puede quitar.',
    juego:'Demuestra que eres humano',como:'Marca solo a las personas. Los robots disfrazados no cuentan.'},
  averia:{n:'La avería',t:id=>`Suena raro en ${casa(id)}`,tg:'¡Ha reventado la tubería!',
    rumor:id=>`Los inquilinos de ${casa(id)} dicen que la tubería hace ruidos.`,golpe:id=>`Sale agua por todas partes en ${casa(id)}.`,
    pierde:r=>`Si no haces nada, arreglarlo te cuesta <b>${eur(r)}</b>.`,
    op:['Llamar al manitas','Subir la tele para no oírlo'],ok:['El manitas ha cambiado una junta en diez minutos.','Con la tele alta ya no se oye nada. Y parece que ha parado.'],
    ko:['El manitas está de vacaciones. Revienta igual.','La tele no tapa el ruido. Revienta igual.'],
    pista:'Arreglarla cuesta tres horas de lo que renta ese piso.',
    juego:'Tapa las fugas',como:'Toca cada fuga en cuanto salte. Cuanta menos agua, menos pagas.'},
  cunado:{n:'Tu cuñado',t:'Tu cuñado quiere verte',tg:'Tu cuñado está en la puerta',
    rumor:'Te ha escrito: «¿Tienes un momento? Es para un negocio».',golpe:'Trae un plan infalible y una carpeta de colores.',
    pierde:r=>`Si le escuchas, te saca <b>${eur(r)}</b>.`,
    op:['Presentarle al primo que invierte','No cogerle el teléfono'],ok:['Tu primo se lo ha llevado a ver un local. Te libras.','Siete llamadas perdidas y se ha cansado.'],
    ko:['Tu primo ha salido corriendo. Viene a por ti.','Se ha presentado en tu casa sin llamar.'],
    pista:'Te pide una parte de lo que tengas libre: lo que gastes antes, no te lo puede pedir.',
    juego:'Cara de póker',como:'Para la aguja en la zona verde para que no note que tienes dinero. Tres veces.'}};

/* ---------- lo que se ve: ficha con la cuenta atrás, aviso de unos segundos y ventana ---------- */
const chip=document.createElement('button');chip.id='evChip';chip.className='evchip';chip.hidden=true;
document.querySelector('nav').appendChild(chip);
const ban=document.createElement('div');ban.id='evBan';ban.className='evban';document.querySelector('main').appendChild(ban);
const voz=document.createElement('div');voz.className='sr';voz.setAttribute('role','status');document.body.appendChild(voz);
document.body.insertAdjacentHTML('beforeend',`<dialog class="ev evwin" id="evWin" aria-labelledby="evT"><div class="ev-esc" id="evEsc"></div><button class="ev-x" id="evX" aria-label="Cerrar">${X}</button><div class="ev-in" id="evIn"></div></dialog>`);
const win=$('evWin');

let fase=null,visita=null,juego=null,origen=null,ultimoTexto='',ultimoRes=null,banT=0;
function pintaChip(){const e=P.ev();if(!e){chip.hidden=true;chip.dataset.k='';return}
  const g=e.fase==='golpe',jugando=fase==='juego',t=jugando?'':mmss(e.fin-Date.now());chip.hidden=false;chip.classList.toggle('golpe',g);
  if(chip.dataset.k!==e.k+g){chip.dataset.k=e.k+g;chip.setAttribute('aria-label',g?`${V[e.k].n} está en la puerta. Abrir`:`${V[e.k].n} viene a por ti. Abrir`);
    chip.innerHTML=`<span class="ec-av">${A.caraVisita(e.k)}</span><span class="ec-tx"><b>${esc(txt(g?V[e.k].tg:V[e.k].t,e.id))}</b><small></small></span><span class="ec-t" aria-hidden="true"></span>`}
  chip.querySelector('small').textContent=jugando?'Haciendo counter':g?'En la puerta · '+t:'Llega en '+t;chip.querySelector('.ec-t').textContent=t}
chip.onclick=()=>abre(chip);
function aviso(k,titulo,texto,{boton,tipo}={}){clearTimeout(banT);ban.className='evban'+(tipo?' '+tipo:'');
  ban.innerHTML=`<span class="eb-av">${A.caraVisita(k)}</span><span class="eb-tx"><b>${esc(titulo)}</b><small>${texto}</small></span>${boton?`<button class="eb-go">${esc(boton)}</button>`:''}<button class="eb-x" aria-label="Cerrar aviso">${X}</button>`;
  voz.textContent=titulo+'. '+texto.replace(/<[^>]+>/g,'');ban.offsetWidth;ban.classList.add('on');ban.querySelector('.eb-x').onclick=quitaAviso;
  if(boton)ban.querySelector('.eb-go').onclick=()=>{quitaAviso();abre(chip)};
  banT=setTimeout(quitaAviso,7000)}
function quitaAviso(){clearTimeout(banT);if(ban.contains(document.activeElement))frame.focus({preventScroll:true});ban.classList.remove('on')}
// mientras lo miras o lo usas con el teclado, no se va
ban.addEventListener('pointerenter',()=>clearTimeout(banT));ban.addEventListener('pointerleave',()=>{if(ban.classList.contains('on'))banT=setTimeout(quitaAviso,3000)});
ban.addEventListener('focusin',()=>clearTimeout(banT));

// algo ha cambiado el dinero o BuckMe: que se entere el juego abierto y la barra de al lado
function cambio(){try{frame.contentWindow.postMessage({casinoWallet:W.get()},'*')}catch(e){}if(typeof drawPat==='function')drawPat()}

function abre(desde){const e=P.ev();if(!e)return;origen=desde;visita={k:e.k,id:e.id};quitaAviso();
  fase=e.fase==='golpe'?'puerta':e.int===null?'aviso':'intento';ultimoTexto=e.int===null?'':V[e.k].ko[e.int];
  if(!win.open)win.showModal();pinta()}
win.addEventListener('cancel',e=>{if(fase==='juego')e.preventDefault()}); // Esc no corta un minijuego
win.addEventListener('click',e=>{if(e.target===win&&fase!=='juego')win.close()});
$('evX').onclick=()=>{if(fase==='juego'&&juego)return rendirse();win.close()};
win.addEventListener('close',()=>{if(juego)rendirse();fase=null;const o=origen;origen=null;(o&&o.isConnected&&!o.hidden?o:frame).focus({preventScroll:true});pintaChip()});

function opciones(e){const k=e.k,c=P.costeEvitar(),carta=P.VISITAS[k].carta,mia=P.have(carta)>0,falta=c&&P.cantPay(c),pc=i=>Math.round(P.CUELA[i]*100);
  return `<div class="ev-ops"><button class="ev-op" data-ev="evita" data-i="0" ${falta?'disabled':''}><b>${V[k].op[0]}</b><small>${mia?`Gratis con tu carta de ${esc(P.CARD[carta].name)}`:falta?`Cuesta ${eur(c)} y ahora no te llega`:`Cuesta ${eur(c)}`} · sale bien el ${pc(0)} % de las veces</small></button>
    <button class="ev-op" data-ev="evita" data-i="1"><b>${V[k].op[1]}</b><small>Gratis · sale bien el ${pc(1)} % de las veces</small></button></div>`}
function resumen(r){const k=r.k;
  if(k==='hacienda'||k==='cunado'||k==='averia'){let t=r.perdido?`${k==='hacienda'?'Hacienda se ha llevado':k==='cunado'?'Tu cuñado te ha sacado':'El arreglo te ha costado'} <b>${eur(r.perdido)}</b>.`:'No te ha costado nada.';
    if(r.bonus)t+=` Y encima Hacienda te devuelve <b>${eur(r.bonus)}</b> por tenerlo todo en regla.`;return t}
  if(k==='marca')return r.n?`Se ha llevado <b>${r.n} ${r.n>1?'pares':'par'}</b> de zapatillas.`:'Tus pares siguen en su caja.';
  if(k==='purga')return r.temas&&r.temas.length?`Ha borrado ${r.temas.map(n=>'«'+esc(n)+'»').join(' y ')}.${r.quedan?` ${r.quedan>1?'Los otros siguen':'El otro sigue'} sonando.`:''}`:'Tus temas siguen sonando y ya no los vuelve a revisar.';
  const p=[];if(r.plantas)p.push(r.plantas+(r.plantas>1?' plantas':' planta'));if(r.g)p.push(r.g+' g de cogollos');if(r.bolsas)p.push(r.bolsas+(r.bolsas>1?' bolsas':' bolsa'));
  return p.length?`Se han llevado ${p.join(', ').replace(/, ([^,]*)$/,' y $1')}.`:'No han encontrado nada.'}
// la ventana enseña lo que toca según la fase
function pinta(){if(!win.open)return;const e=P.ev(),k=visita.k,id=visita.id,V_=V[k];let h='';
  if((fase==='aviso'||fase==='intento'||fase==='puerta')&&!e){fase=null;return win.close()}
  if(fase==='aviso')h=`<h2 id="evT">${esc(txt(V_.t,id))}</h2><p class="ev-txt">${esc(txt(V_.rumor,id))} ${V_.pierde(P.riesgo(k,id))}</p>
    <p class="ev-cuenta">Llega en <b id="evCuenta">${mmss(e.fin-Date.now())}</b></p>${opciones(e)}
    <p class="ev-nota"><b>Solo tienes un intento.</b> ${V_.pista} Si cuando llegue no encuentra nada, se va.</p>`;
  else if(fase==='intento')h=`<h2 id="evT">No ha colado</h2><p class="ev-txt">${esc(ultimoTexto)}</p>
    <p class="ev-cuenta">Llega en <b id="evCuenta">${mmss(e.fin-Date.now())}</b></p>
    <p class="ev-nota">${V_.pista} Cuando llame a la puerta podrás hacerle counter.</p><button class="ghost" data-ev="cierra">Entendido</button>`;
  else if(fase==='libre')h=`<h2 id="evT">Te has librado</h2><p class="ev-txt">${esc(ultimoTexto)}</p><button class="play" data-ev="cierra">Seguir</button>`;
  else if(fase==='puerta')h=`<h2 id="evT">${esc(txt(V_.tg,id))}</h2><p class="ev-txt">${esc(txt(V_.golpe,id))} ${V_.pierde(P.riesgo(k,id))}</p>
    <p class="ev-cuenta peligro">Tienes <b id="evCuenta">${mmss(e.fin-Date.now())}</b> para reaccionar.</p>
    <div class="ev-bts"><button class="play" data-ev="juega">Hacer counter</button><button class="ghost" data-ev="rinde">Dejar que pase</button></div>
    <p class="ev-nota"><b>${V_.juego}.</b> ${V_.como}</p>`;
  else if(fase==='juego')h=`<h2 id="evT">${V_.juego}</h2><p class="ev-txt">${V_.como}</p><div class="ev-juego" id="evJuego"></div>`;
  else if(fase==='nada')h=`<h2 id="evT">No ha encontrado nada</h2><p class="ev-txt">${esc(V_.n)} ha venido y se ha ido con las manos vacías.</p><button class="play" data-ev="cierra">Seguir</button>`;
  else if(fase==='fin'){const r=ultimoRes;h=`<h2 id="evT">${r.tarde?'Ha pasado sin que hicieras nada':r.s>=.999?'Counter perfecto':r.s>=.5?'Te has defendido':r.s>0?'Casi no te defiendes':'No te has defendido'}</h2>
    ${r.tarde?'':`<p class="ev-pct"><b>${Math.floor(r.s*100+1e-9)} %</b> de defensa</p>`}<p class="ev-txt">${resumen(r)}</p><button class="play" data-ev="cierra">Seguir</button>`}
  win.dataset.fase=fase;$('evEsc').innerHTML=A.visita(k);$('evIn').innerHTML=h;
  if(fase!=='juego')($('evIn').querySelector('.play:not(:disabled),.ev-op:not(:disabled),.ghost')||$('evX')).focus({preventScroll:true})}
const ACC={
  evita(b){const i=+b.dataset.i,r=P.evEvita(i);if(!r.ok){pinta();return}cambio();
    if(r.libre){fase='libre';ultimoTexto=V[r.k].ok[i];SFX.win()}else{fase='intento';ultimoTexto=V[r.k].ko[i];SFX.lose()}pinta();pintaChip()},
  juega(){if(!P.evEmpieza().ok)return pinta();fase='juego';pinta();pintaChip();const k=visita.k;
    juego=JUEGOS[k]($('evJuego'),nota=>{if(!juego)return;const j=juego;juego=null;j.limpia();termina(nota)})},
  // dejar que pase: el primer toque avisa de lo que cuesta, el segundo lo hace
  rinde(b){if(!b.classList.contains('seguro')){b.classList.add('seguro');b.textContent='Pulsa otra vez para dejar que pase';setTimeout(()=>{if(b.isConnected){b.classList.remove('seguro');b.textContent='Dejar que pase'}},3000);return}termina(0)},
  cierra(){win.close()}};
win.addEventListener('click',e=>{const b=e.target.closest('[data-ev]');if(b&&!b.disabled&&win.contains(b))ACC[b.dataset.ev](b)});
function rendirse(){const j=juego;juego=null;j.limpia();termina(j.nota())}
function termina(s){const r=P.evPara(Math.max(0,Math.min(1,s)));if(!r.ok){fase=null;if(win.open)win.close();return}
  ultimoRes=r;fase='fin';cambio();r.s>=.999?SFX.bigWin():r.s>=.5?SFX.win():SFX.lose();pinta();pintaChip()}

/* ---------- los minijuegos del counter ----------
   Cada uno pinta en su caja y llama a fin(nota) al acabar, con nota de 0 (nada) a 1 (perfecto).
   Devuelve nota() para rendirse a medias y limpia() para parar sus relojes. */
const reloj=s=>`<div class="ev-reloj"><i class="vital" style="animation-duration:${s}s"></i></div>`;
const CAJA='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 26h44v28H10z" fill="#b5834f"/><path d="M10 26l7-11h30l7 11z" fill="#d1a26a"/><path d="M27 26h10v12H27z" fill="#efe0bd"/><path d="M10 26h44" stroke="#8c6238" stroke-width="2"/></svg>';
const NOMBRE={planta:'Planta',bolsa:'Bolsa con cierre',bascula:'Báscula',lampara:'Lámpara de cultivo',tarro:'Tarro de cogollos',tijeras:'Tijeras de podar',cactus:'Cactus',tetera:'Tetera',libro:'Libro',gato:'Gato',reloj:'Despertador',girasol:'Girasol'};
// tres formas mal escritas de una etiqueta
function erratas(w){const f=[s=>s.normalize('NFD').replace(/\u0301/g,'').normalize('NFC'),s=>{const i=1+azar(s.length-2);return s.slice(0,i)+s[i]+s.slice(i)},
  s=>{const i=1+azar(s.length-3);return s.slice(0,i)+s[i+1]+s[i]+s.slice(i+2)},s=>{const i=1+azar(s.length-2);return s.slice(0,i)+s.slice(i+1)},
  s=>s.replace(/[aeiou](?=[^aeiouáéíóú]*$)/,m=>({a:'á',e:'é',i:'í',o:'ó',u:'ú'})[m]),s=>/v/.test(s)?s.replace(/v/,'b'):s.replace(/b/,'v'),s=>s.replace(/c(?=[ei])/,'z').replace(/ll/,'y')];
  const out=new Set();for(let n=0;out.size<3&&n<80;n++){const v=f[azar(f.length)](w);if(v!==w&&!/\s\s|^\s|\s$/.test(v))out.add(v)}return[...out]}
const JUEGOS={
  hacienda(caja,fin){const T=20,NOM=['Gasolina','Menú del día','Taxi','Material de oficina','Cena con un cliente','Tarifa del móvil','Gimnasio','Ordenador','Parking','Dietas','Curso de inglés','Cartuchos de tinta','Peluquería','Bizum a tu madre'];
    const tk=baraja(NOM).slice(0,8).map(n=>({n,v:5*(2+azar(40))})),obj=baraja([0,1,2,3,4,5,6,7]).slice(0,3).reduce((a,i)=>a+tk[i].v,0),sel=new Set();
    const suma=()=>[...sel].reduce((a,i)=>a+tk[i].v,0),nota=()=>{const s=suma();return s===obj?1:s>obj?0:s/obj};
    caja.innerHTML=`${reloj(T)}<p class="ev-meta"><span>Te piden <b>€${obj}</b></span><span>Llevas <b id="hSum">€0</b></span></p>
      <div class="tickets">${tk.map((t,i)=>`<button class="tk" data-i="${i}" aria-pressed="false"><small>${t.n}</small><b>€${t.v}</b></button>`).join('')}</div><button class="play" id="hOk">Presentar las cuentas</button>`;
    caja.querySelectorAll('.tk').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;sel.has(i)?sel.delete(i):sel.add(i);b.setAttribute('aria-pressed',sel.has(i));SFX.pick(sel.has(i));
      const s=suma(),e=$('hSum');e.textContent='€'+s;e.className=s>obj?'pasa':s===obj?'justo':''});
    $('hOk').onclick=()=>{SFX.sello();fin(nota())};caja.querySelector('.tk').focus({preventScroll:true});
    const to=setTimeout(()=>fin(nota()),T*1000);return{nota,limpia:()=>clearTimeout(to)}},
  redada(caja,fin){const T=9,todo=baraja([...A.MALAS.map(k=>({k,m:1})),...baraja(A.BUENAS).slice(0,6).map(k=>({k,m:0}))]),malas=A.MALAS.length;let ok=0,mal=0,to=0;
    const nota=()=>Math.max(0,ok/malas-mal*.2);
    caja.innerHTML=`${reloj(T)}<p class="ev-meta"><span>Escondido <b id="rOk">0 de ${malas}</b></span><span>Fallos <b id="rMal">0</b></span></p>
      <div class="cosas">${todo.map((c,i)=>`<button class="cosa" data-i="${i}" aria-label="${NOMBRE[c.k]}">${A.cosa(c.k)}</button>`).join('')}</div>`;
    caja.querySelectorAll('.cosa').forEach(b=>b.onclick=()=>{const c=todo[+b.dataset.i];if(b.classList.contains('fuera'))return;
      if(c.m){ok++;b.classList.add('fuera');b.innerHTML=CAJA;b.setAttribute('aria-label','Escondido');SFX.pick(1);$('rOk').textContent=`${ok} de ${malas}`;if(ok===malas){clearTimeout(to);to=setTimeout(()=>fin(nota()),350)}}
      else{mal++;b.classList.remove('mal');b.offsetWidth;b.classList.add('mal');SFX.mal();$('rMal').textContent=mal}});
    caja.querySelector('.cosa').focus({preventScroll:true});to=setTimeout(()=>fin(nota()),T*1000);return{nota,limpia:()=>clearTimeout(to)}},
  marca(caja,fin){const T=5,rondas=baraja(['Edición limitada','Auténtico','Hecho a mano','Exclusivas','Zapatillas','Original','Garantía','Colección','Calidad','Diseño']).slice(0,3);let i=0,bien=0,to=0;
    const nota=()=>bien/3;
    function ronda(){if(i>=3)return fin(nota());const w=rondas[i],ops=baraja([w,...erratas(w)]);
      caja.innerHTML=`${reloj(T)}<p class="ev-meta"><span>Ronda <b>${i+1} de 3</b></span><span>Bien <b>${bien}</b></span></p><div class="etqs">${ops.map(o=>`<button class="etq2" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      caja.querySelectorAll('.etq2').forEach(b=>b.onclick=()=>elige(b));caja.querySelector('.etq2').focus({preventScroll:true});to=setTimeout(()=>elige(null),T*1000)}
    function elige(b){clearTimeout(to);const w=rondas[i];if(w===undefined)return;caja.querySelectorAll('.etq2').forEach(x=>{x.disabled=true;if(x.dataset.o===w)x.classList.add('si');else if(x===b)x.classList.add('no')});
      if(b&&b.dataset.o===w){bien++;SFX.bien()}else SFX.mal();i++;to=setTimeout(ronda,750)}
    ronda();return{nota,limpia:()=>clearTimeout(to)}},
  purga(caja,fin){const T=14,hum=baraja(P.CARDS.map(c=>c.id)).slice(0,4+azar(2)),celdas=baraja([...hum.map(id=>({h:1,id})),...Array.from({length:9-hum.length},()=>({h:0,v:azar(5)}))]),sel=new Set();
    const nota=()=>{let a=0,b=0;sel.forEach(i=>celdas[i].h?a++:b++);return Math.max(0,(a-b)/hum.length)};
    caja.innerHTML=`${reloj(T)}<div class="capt"><p class="capt-cab">Marca todas las casillas con <b>personas</b></p><div class="capt-g">${celdas.map((c,i)=>`<button class="cap" data-i="${i}" aria-pressed="false" aria-label="${c.h?esc(P.CARD[c.id].name):'Robot disfrazado'}">${c.h?A.retrato(c.id,P.CARD[c.id].r,1):A.bot(c.v,'cre'[azar(3)])}</button>`).join('')}</div></div><button class="play" id="pOk">Verificar</button>`;
    caja.querySelectorAll('.cap').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;sel.has(i)?sel.delete(i):sel.add(i);b.setAttribute('aria-pressed',sel.has(i));SFX.pick(sel.has(i))});
    $('pOk').onclick=()=>fin(nota());caja.querySelector('.cap').focus({preventScroll:true});
    const to=setTimeout(()=>fin(nota()),T*1000);return{nota,limpia:()=>clearTimeout(to)}},
  averia(caja,fin){const T=11,N=6,GRACIA=350,SUBE=.035;let agua=0,raf=0,to=0,ult=performance.now(),sig=ult+600;const fugas=new Map(); // junta -> cuándo empezó a salir agua
    const nota=()=>agua<.01?1:Math.max(0,1-agua);
    caja.innerHTML=`${reloj(T)}<div class="tubo"><i class="agua vital" id="aAgua"></i><i class="cano"></i>${Array.from({length:N},(_,i)=>`<button class="junta" data-i="${i}" style="left:${8+i*84/(N-1)}%" aria-label="Junta ${i+1}"><i></i></button>`).join('')}</div><p class="ev-meta"><span>Agua en el suelo</span><b id="aPct">0 %</b></p>`;
    const js=[...caja.querySelectorAll('.junta')];
    js.forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(!fugas.has(i))return;fugas.delete(i);b.classList.remove('fuga');b.setAttribute('aria-label','Junta '+(i+1));SFX.tic()});
    // el agua sube según las fugas abiertas: es el estado del juego, así que lo mueve JavaScript (una transformación por fotograma)
    function paso(t){const dt=(t-ult)/1000;ult=t;let abiertas=0;fugas.forEach(d=>{if(t-d>GRACIA)abiertas++});agua=Math.min(1,agua+abiertas*SUBE*dt);
      if(t>=sig&&fugas.size<N){const libres=[...Array(N).keys()].filter(i=>!fugas.has(i)),i=libres[azar(libres.length)];fugas.set(i,t);js[i].classList.add('fuga');js[i].setAttribute('aria-label',`Junta ${i+1}: sale agua, toca para taparla`);SFX.gota();sig=t+550+Math.random()*500}
      $('aAgua').style.transform=`scaleY(${agua})`;$('aPct').textContent=Math.round(agua*100)+' %';if(agua>=1)return fin(0);raf=requestAnimationFrame(paso)}
    raf=requestAnimationFrame(paso);to=setTimeout(()=>fin(nota()),T*1000);return{nota,limpia:()=>{cancelAnimationFrame(raf);clearTimeout(to)}}},
  cunado(caja,fin){const Z=[[.26,1.05],[.19,.85],[.14,.7]];let i=0,bien=0,t0=0,to=0,zona=null; // ancho de la zona verde y segundos que tarda la aguja en cruzar
    const nota=()=>bien/3;
    function ronda(){if(i>=3)return fin(nota());const[w,d]=Z[i],x=.08+Math.random()*(.84-w);
      caja.innerHTML=`<div class="poker"><span class="pk-cara">${A.caraVisita('cunado')}</span><p class="ev-meta"><span>Intento <b>${i+1} de 3</b></span><span>Bien <b>${bien}</b></span></p>
        <div class="carril"><i class="verde" style="left:${x*100}%;width:${w*100}%"></i><span class="aguja vital" id="cAg" style="animation-duration:${d}s"><i></i></span></div>
        <button class="play" id="cBt">Parar</button><p class="pista3" id="cTx" aria-live="polite">&nbsp;</p></div>`;
      zona={x,w,d};t0=performance.now();const b=$('cBt');b.addEventListener('pointerdown',e=>{e.preventDefault();para()});b.onclick=()=>para();b.focus({preventScroll:true});to=setTimeout(()=>para(true),6000)}
    function para(tarde){const z=zona;if(!z)return;zona=null;clearTimeout(to);const e=(performance.now()-t0)/1000/z.d%2,p=e<1?e:2-e,ok=!tarde&&p>=z.x&&p<=z.x+z.w;
      const ag=$('cAg');ag.style.animation='none';ag.style.transform=`translateX(${p*100}%)`;if(ok){bien++;SFX.bien()}else SFX.mal();
      $('cTx').textContent=tarde?'Te has quedado mirando':ok?'Ni se ha enterado':'Se te ha notado';i++;to=setTimeout(ronda,850)}
    // con el teclado, Espacio o Intro paran la aguja al momento (sin esperar a soltar la tecla)
    const tecla=e=>{if((e.key===' '||e.key==='Enter')&&zona&&document.activeElement&&document.activeElement.id==='cBt'){e.preventDefault();para()}};
    addEventListener('keydown',tecla,true);ronda();return{nota,limpia:()=>{clearTimeout(to);removeEventListener('keydown',tecla,true)}}}};

/* ---------- el reloj de las visitas ----------
   Cada medio segundo. El tiempo con la página escondida, con el ordenador dormido o sin nadie tocando nada no cuenta.
   El primer minuto después de abrir no empieza ninguna visita nueva, y mientras esté el aviso de inicio, tampoco. */
const t0=Date.now();let act=0,antes=performance.now(),pausa=0;
const toca=()=>{act=Date.now()},TIPOS=['pointerdown','keydown','wheel','touchstart'];
TIPOS.forEach(t=>addEventListener(t,toca,{passive:true,capture:true}));
frame.addEventListener('load',()=>{try{const w=frame.contentWindow;TIPOS.forEach(t=>w.addEventListener(t,toca,{passive:true,capture:true}))}catch(e){}});
function reacciona(r){const e=P.ev();
  if(r.q==='rumor'){SFX.alerta();if(win.open)return;aviso(e.k,txt(V[e.k].t,e.id),`Llega en ${mmss(e.fin-Date.now())}. Puedes intentar evitarlo.`,{boton:'Intentar evitarlo'})}
  else if(r.q==='golpe'){SFX.puerta();if(win.open){if(fase==='aviso'||fase==='intento'){fase='puerta';pinta()}return}
    aviso(e.k,txt(V[e.k].tg,e.id),'Hazle counter antes de que pase.',{boton:'Hacer counter',tipo:'golpe'})}
  else if(r.q==='nada'){SFX.win();cambio();if(win.open&&fase!=='juego'){visita={k:r.k,id:null};fase='nada';return pinta()}
    aviso(r.k,'No ha encontrado nada',`${esc(V[r.k].n)} ha venido y se ha ido con las manos vacías.`,{tipo:'bien'})}
  else if(r.q==='tarde'){SFX.lose();cambio();ultimoRes=Object.assign({tarde:1},r);if(win.open&&fase!=='juego'){fase='fin';return pinta()}
    aviso(r.k,'Ha pasado sin que hicieras nada',resumen(r),{tipo:'golpe'})}}
function tick(){const ahora=performance.now(),dt=ahora-antes;antes=ahora;
  const quieto=Date.now()-act>60e3,inicio=$('aviso')&&$('aviso').open;
  if(document.hidden||dt>3000||quieto&&!win.open){pausa+=dt;return}
  if(pausa){P.evPausa(pausa);pausa=0}
  const r=P.evPaso(Math.min(dt,1000),!inicio&&!quieto&&Date.now()-t0>60e3);if(r)reacciona(r);
  pintaChip();const c=$('evCuenta'),e=P.ev();if(c&&e)c.textContent=mmss(e.fin-Date.now())}
setInterval(tick,500);
pintaChip();

// para probarlas: ?evento=hacienda (o redada, marca, purga, averia, cunado) en la dirección. Llega al cerrar el aviso de inicio
const pide=new URLSearchParams(location.search).get('evento');
if(pide){const va=()=>{toca();const r=P.evFuerza(pide);if(r.ok){reacciona({q:'rumor'});pintaChip()}
    else if(r.why==='nada')aviso(V[pide]?pide:'hacienda','Esa visita no tiene a qué venir','Para probarla necesitas tener algo que pueda llevarse.')};
  const a=$('aviso');if(a&&a.open)a.addEventListener('close',()=>setTimeout(va,400),{once:true});else setTimeout(va,400)}
})();
