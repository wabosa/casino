/* Sonidos del casino, sintetizados con Web Audio (sin archivos de audio).
   build.py lo incrusta en cada juego; abierto por separado se carga como <script src="sfx.js">. */
const SFX=(()=>{
  let ac=null,master=null,noiseBuf=null,chipBuf=null,loseBuf=null,winBuf=null,fireBuf=null,ballBuf=null,payBuf=null;
  // sonido real de ficha (assets/colocarficha.m4a); en el archivo único va incrustado como data: URI
  const CHIP_SRC=window.CHIP_SRC||'assets/colocarficha.m4a',LOSE_SRC=window.LOSE_SRC||'assets/apuestaperdida.m4a',WIN_SRC=window.WIN_SRC||'assets/apuestaganada.m4a',FIRE_SRC=window.FIRE_SRC||'assets/fuego.m4a',BALL_SRC=window.BALL_SRC||'assets/bola.m4a';
  const muted=()=>{try{if(parent!==window&&parent.casinoSound)return parent.casinoSound.muted}catch(e){}
    try{return localStorage.getItem('casinoDemoMute')==='1'}catch(e){return false}};
  function ctx(){
    if(!ac){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
      ac=new AC();master=ac.createGain();master.gain.value=.55;master.connect(ac.destination);
      noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    if(ac.state==='suspended')ac.resume();return ac;
  }
  // se carga y decodifica al abrir el juego para que el primer clic ya suene con el audio real
  try{const AC=window.AudioContext||window.webkitAudioContext;
    if(AC){ac=new AC();master=ac.createGain();master.gain.value=.55;master.connect(ac.destination);
      noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      fetch(CHIP_SRC).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>{chipBuf=b}).catch(()=>{});
      fetch(LOSE_SRC).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>{loseBuf=b}).catch(()=>{});
      fetch(WIN_SRC).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>{winBuf=b}).catch(()=>{});
      fetch(FIRE_SRC).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>{fireBuf=b}).catch(()=>{});
      fetch(BALL_SRC).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>{ballBuf=b}).catch(()=>{});
      fetch(window.PAY_SRC||'assets/recarga.m4a').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>{payBuf=b}).catch(()=>{})}}catch(e){}
  function chipSample(vol=1){ // audio ya limpio de ruido y recortado: empieza justo en el golpe
    const s=ac.createBufferSource();s.buffer=chipBuf;const g=ac.createGain();g.gain.value=.6*vol;s.connect(g).connect(master);s.start(ac.currentTime)}
  // el navegador solo deja sonar audio tras un gesto del usuario
  addEventListener('pointerdown',()=>{if(!muted())ctx()},{once:true});
  const ok=()=>!muted()&&ctx();
  function noise(t,dur,{type='bandpass',f=2000,f2=null,q=1,vol=.5,attack=.002,out=null}={}){
    const s=ac.createBufferSource();s.buffer=noiseBuf;const fl=ac.createBiquadFilter();fl.type=type;fl.Q.value=q;
    fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);
    const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.001,t+dur);
    s.connect(fl).connect(g).connect(out||master);s.start(t,Math.random());s.stop(t+dur+.05);return g;
  }
  function tone(t,freq,dur,{type='sine',vol=.3,attack=.005,to=null,out=null}={}){
    const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(freq,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
    const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.001,t+dur);
    o.connect(g).connect(out||master);o.start(t);o.stop(t+dur+.05);
  }
  // choque cerámico de ficha: dos golpes cortos y agudos
  function clack(t,vol=1){noise(t,.045,{f:3800,q:3,vol:.55*vol});tone(t,2400+Math.random()*300,.05,{type:'triangle',vol:.12*vol});
    noise(t+.035,.035,{f:4600,q:4,vol:.3*vol});tone(t+.035,3100,.04,{type:'triangle',vol:.07*vol})}
  /* ---------- Derby Crash: galope y público en bucle, al ritmo de la carrera ---------- */
  let hoofBuf=null,race=null;
  function makeHoof(){ // un casco contra la tierra: golpe grave + chasquido de arena
    const sr=ac.sampleRate,n=Math.floor(sr*.13);hoofBuf=ac.createBuffer(1,n,sr);const d=hoofBuf.getChannelData(0);let ph=0,lp=0;
    for(let i=0;i<n;i++){const t=i/sr;ph+=2*Math.PI*(70+110*Math.exp(-t*45))/sr;lp+=.22*((Math.random()*2-1)-lp);
      d[i]=(Math.sin(ph)*.8*Math.exp(-t*30)+lp*1.5*Math.exp(-t*48))*Math.min(1,t/.002)}
  }
  function hoof(t,vol,rate,pan){const b=ac.createBufferSource();b.buffer=hoofBuf;b.playbackRate.value=rate;const g=ac.createGain();g.gain.value=vol;
    let out=g;if(ac.createStereoPanner){out=ac.createStereoPanner();out.pan.value=pan;g.connect(out)}
    b.connect(g);out.connect(race.bus);b.start(t)}
  // stride: segundos por zancada · hoof/crowd: volumen del galope y del público
  const MODES={ready:{stride:0,hoof:0,crowd:.05},run:{stride:.5,hoof:.3,crowd:.08},sprint:{stride:.36,hoof:.65,crowd:.42},end:{stride:0,hoof:0,crowd:.5},off:{stride:0,hoof:0,crowd:0}};
  function raceTick(){
    if(!race)return;const now=ac.currentTime,silent=muted()||document.hidden;
    race.bus.gain.setTargetAtTime(silent?0:1,now,.04);
    const m=MODES[race.mode];
    if(!m.stride||silent){race.next=race.next.map((_,i)=>now+.05+i*.083);return}
    for(let i=0;i<5;i++){
      if(!race.alive(i)){race.next[i]=now+.1;continue}
      while(race.next[i]<now+.22){const t=Math.max(now,race.next[i]),st=m.stride*(1+i*.017),v=m.hoof*(.8+Math.random()*.35);
        // galope a tres tiempos: ta-ta-tám y pausa
        hoof(t,v*.6,1.2+i*.04,(i-2)*.22);hoof(t+st*.2,v*.75,1.08+i*.04,(i-2)*.22);hoof(t+st*.4,v,.9+i*.04,(i-2)*.22);race.next[i]=t+st}
    }
  }
  // audios propios de Lamine: solo los carga Derby Crash (api.loadLamine)
  let lamRun=null,lamWin=null,winSrc=null;
  function stopWin(){if(winSrc){clearInterval(winSrc.iv);try{winSrc.s.stop()}catch(e){}winSrc=null}}
  let lastCash=-1,lastFall=-1,beatB=null,aguaN=null; // evita que varios a la vez suenen amontonados
  const api={
    // saldo recargado
    recarga(){if(!ok()||!payBuf)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=payBuf;g.gain.value=.8;s.connect(g).connect(master);s.start()},
    loadLamine(){if(!ac)return;const get=(u,f)=>fetch(u).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(f).catch(()=>{});
      get(window.LAMINE_RUN_SRC||'assets/lamine-corriendo.m4a',b=>{lamRun=b});get(window.LAMINE_WIN_SRC||'assets/lamine-gana.m4a',b=>{lamWin=b})},
    // de fondo mientras corre; se repite si la carrera dura más que el audio
    themeStart(){if(!race||!lamRun||race.theme)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=lamRun;s.loop=true;g.gain.value=.9;s.connect(g).connect(race.bus);s.start();race.theme={s,g}},
    themeStop(fade=.25){if(!race||!race.theme)return;const {s,g}=race.theme,t=ac.currentTime;race.theme=null;g.gain.setTargetAtTime(0,t,fade/3);s.stop(t+fade+.1)},
    // devuelve false si no está cargado, para que suene la victoria normal
    lamineWin(){if(!ok())return true;if(!lamWin)return false;stopWin();const s=ac.createBufferSource(),g=ac.createGain();s.buffer=lamWin;g.gain.value=1.2;s.connect(g).connect(master);s.start();
      winSrc={s,iv:setInterval(()=>{if(muted())stopWin()},100)};const me=winSrc;s.onended=()=>{clearInterval(me.iv);if(winSrc===me)winSrc=null};return true},
    // alive(i): si el caballo i sigue corriendo
    raceStart(alive){stopWin();if(!ok())return;api.raceStop(0);if(!hoofBuf)makeHoof();const t=ac.currentTime;
      const bus=ac.createGain(),crowd=ac.createGain(),src=ac.createBufferSource(),f1=ac.createBiquadFilter(),f2=ac.createBiquadFilter(),lfo=ac.createOscillator(),lg=ac.createGain();
      bus.connect(master);src.buffer=noiseBuf;src.loop=true;f1.type='bandpass';f1.frequency.value=750;f1.Q.value=.6;f2.type='lowpass';f2.frequency.value=2200;
      crowd.gain.value=0;src.connect(f1).connect(f2).connect(crowd).connect(bus);
      lfo.frequency.value=.7;lg.gain.value=140;lfo.connect(lg).connect(f1.frequency); // murmullo que sube y baja
      src.start(t);lfo.start(t);
      race={bus,crowd,src,lfo,alive,mode:'ready',next:[0,1,2,3,4].map(i=>t+i*.083),timer:setInterval(raceTick,80)};api.raceMode('ready')},
    raceMode(m){if(!race)return;race.mode=m;race.crowd.gain.setTargetAtTime(MODES[m].crowd,ac.currentTime,m==='sprint'?.5:m==='end'?.08:.3);raceTick()},
    raceStop(fade=.6){if(!race)return;const r=race,t=ac.currentTime;race=null;clearInterval(r.timer);r.bus.gain.cancelScheduledValues(t);r.bus.gain.setTargetAtTime(0,t,Math.max(.01,fade/3));r.src.stop(t+fade+.1);if(r.theme)r.theme.s.stop(t+fade+.1);r.lfo.stop(t+fade+.1);setTimeout(()=>r.bus.disconnect(),(fade+.3)*1000)},
    pick(on){if(!ok())return;const t=ac.currentTime;tone(t,on?620:440,.07,{type:'triangle',vol:.14})},
    count(){if(!ok())return;const t=ac.currentTime;tone(t,660,.16,{type:'triangle',vol:.26})},
    // salida: campana del hipódromo y cajones que se abren
    gate(){if(!ok())return;const t=ac.currentTime;for(let k=0;k<3;k++)[1,2.01,2.76,4.1].forEach((r,i)=>tone(t+k*.13,880*r,.5,{vol:.12/(i+1),attack:.002}));
      noise(t,.09,{f:1500,q:1.2,vol:.5});noise(t+.05,.12,{type:'lowpass',f:500,vol:.5})},
    // caída: golpe seco y "uuuh" del público
    fall(){if(!ok())return;const t=ac.currentTime;if(t-lastFall<.12)return;lastFall=t;tone(t,130,.3,{vol:.4,to:42});noise(t,.22,{type:'lowpass',f:700,f2:160,vol:.5});noise(t+.09,.12,{type:'lowpass',f:500,vol:.3});noise(t+.08,.75,{f:620,f2:330,q:2.2,vol:.22,attack:.16})},
    sprint(){if(!ok())return;const t=ac.currentTime;tone(t,220,.7,{type:'sawtooth',vol:.06,to:880,attack:.1});noise(t,.8,{f:500,f2:3200,q:.8,vol:.22,attack:.35})},
    // retirar dinero: monedas (si retiras varios a la vez suena una sola vez)
    cash(){if(!ok())return;const t=ac.currentTime;if(t-lastCash<.08)return;lastCash=t;[1319,1760,2637].forEach((f,i)=>tone(t+i*.055,f,.3,{type:'triangle',vol:.2}));noise(t,.04,{f:6000,q:2,vol:.18})},
    fireworks(){if(!ok())return;const t=ac.currentTime;for(let i=0;i<4;i++){const k=t+i*.25+Math.random()*.06;noise(k,.35,{type:'lowpass',f:900,f2:120,vol:.35});noise(k+.1,.35,{f:5000,q:.6,vol:.07,attack:.05})}},
    /* ---------- Patrimonio ---------- */
    // compra: caja registradora
    buy(){if(!ok())return;const t=ac.currentTime;noise(t,.05,{f:2400,q:2,vol:.4});noise(t+.07,.05,{f:3000,q:2,vol:.35});[1568,2093].forEach((f,i)=>tone(t+.15+i*.02,f,.7,{vol:.14}));noise(t+.16,.3,{f:7000,q:1,vol:.06})},
    // reforma: martillazos y un serrucho
    hammer(){if(!ok())return;const t=ac.currentTime;[0,.17,.34,.7,.86].forEach((d,i)=>{noise(t+d,.05,{f:1700+i*130,q:2.5,vol:.5});tone(t+d,190,.08,{type:'triangle',vol:.28,to:110})});noise(t+.46,.18,{f:2600,f2:3600,q:4,vol:.16,attack:.03})},
    // luces que se encienden una detrás de otra
    lights(n=7){if(!ok())return;const t=ac.currentTime;for(let i=0;i<n;i++){noise(t+i*.06,.02,{f:5200,q:3,vol:.24});tone(t+i*.06,660+i*95,.16,{vol:.15})}},
    // cobrar rentas: puñado de monedas
    coins(n=6){if(!ok())return;const t=ac.currentTime;for(let i=0;i<Math.min(n,12);i++){const k=t+i*.05+Math.random()*.02;tone(k,[1760,2093,2349,2637][i%4]*(.98+Math.random()*.04),.22,{type:'triangle',vol:.13});noise(k,.02,{f:6500,q:3,vol:.12})}},
    // abrir un sobre: salta el sello, se despega la solapa y salen las cartas
    envelope(){if(!ok())return;const t=ac.currentTime;noise(t,.07,{f:900,q:1.5,vol:.5});noise(t+.16,.42,{f:1800,f2:5200,q:.7,vol:.3,attack:.06});noise(t+.62,.28,{f:3200,f2:1400,q:.8,vol:.2,attack:.04})},
    // al girar cada carta, más notas cuanto más rara
    reveal(r){if(!ok())return;api.flip();const t=ac.currentTime+.14;({c:[523],r:[659,880],e:[587,880,1175],l:[523,659,784,1047,1319],m:[392,523,659,784,1047,1319,1568,2093]})[r].forEach((f,i)=>tone(t+i*.08,f,.3+i*.05,{type:'triangle',vol:.17}));if(r==='l'||r==='m')api.fire()},
    chip(){if(!ok())return;chipBuf?chipSample():clack(ac.currentTime)},
    chipOff(){if(!ok())return;clack(ac.currentTime,.5)},
    chips(n=3){if(!ok())return;if(chipBuf)return chipSample();for(let i=0;i<n;i++)clack(ac.currentTime+i*.06,.8)},
    // carta deslizándose sobre el tapete
    card(){if(!ok())return;const t=ac.currentTime;noise(t,.14,{type:'bandpass',f:1200,f2:5200,q:.8,vol:.45,attack:.01});noise(t+.12,.03,{f:2500,q:2,vol:.25})},
    flip(){if(!ok())return;const t=ac.currentTime;noise(t,.06,{f:3000,q:1.5,vol:.4});noise(t+.05,.05,{f:1800,q:2,vol:.3})},
    // número de fuego encendiéndose (audio propio, limpio y recortado)
    fire(){if(!ok())return;if(fireBuf){const s=ac.createBufferSource();s.buffer=fireBuf;const g=ac.createGain();g.gain.value=.6;s.connect(g).connect(master);return s.start(ac.currentTime)}const t=ac.currentTime;noise(t,.5,{type:'bandpass',f:400,f2:2600,q:.7,vol:.35,attack:.08});tone(t+.05,180,.45,{type:'sawtooth',vol:.05,to:520})},
    /* ---------- Joseo ---------- */
    // mensaje que llega al chat y mensaje que mandas
    msg(){if(!ok())return;const t=ac.currentTime;tone(t,988,.08,{vol:.11});tone(t+.075,1480,.14,{vol:.09})},
    send(){if(!ok())return;const t=ac.currentTime;noise(t,.1,{f:1600,f2:4200,q:1.4,vol:.16,attack:.012});tone(t+.02,740,.06,{type:'triangle',vol:.07})},
    // acierto y fallo en los minijuegos
    bien(){if(!ok())return;const t=ac.currentTime;[784,1175].forEach((f,i)=>tone(t+i*.065,f,.2,{type:'triangle',vol:.16}))},
    mal(){if(!ok())return;const t=ac.currentTime;tone(t,196,.24,{type:'square',vol:.05,to:131});noise(t,.12,{type:'lowpass',f:520,vol:.14})},
    // base de rap mientras grabas: bombo, caja, charles y un bajo, a 88 pulsaciones
    beat(on){
      if(!on){if(beatB){const b=beatB;beatB=null;clearInterval(b.iv);b.bus.gain.setTargetAtTime(0,ac.currentTime,.05);setTimeout(()=>b.bus.disconnect(),500)}return}
      if(beatB||!ok())return;const bus=ac.createGain(),paso=60/88/4,b={bus,next:ac.currentTime+.1,i:0};bus.gain.value=.85;bus.connect(master);
      b.iv=setInterval(()=>{const now=ac.currentTime;if(muted()||document.hidden){bus.gain.setTargetAtTime(0,now,.03);b.next=now+.1;return}bus.gain.setTargetAtTime(.85,now,.03);
        while(b.next<now+.25){const t=b.next,k=b.i%16;
          if(k===0||k===10||(k===7&&b.i%32>=16)){tone(t,140,.32,{vol:.6,to:42,out:bus});noise(t,.02,{type:'lowpass',f:1000,vol:.25,out:bus})}
          if(k===4||k===12){noise(t,.17,{f:1800,q:.7,vol:.42,out:bus});tone(t,185,.1,{type:'triangle',vol:.16,out:bus})}
          if(k%2===0)noise(t,.035,{type:'highpass',f:7000,q:.7,vol:k%4?.07:.11,out:bus});
          if(k===0||k===8)tone(t,[55,55,49,41][Math.floor(b.i/16)%4],.5,{type:'triangle',vol:.14,out:bus});
          b.next+=paso;b.i++}},50);
      beatB=b},
    // regar: chorro de agua mientras mantienes pulsado
    agua(on){
      if(!on){if(aguaN){const a=aguaN,t=ac.currentTime;aguaN=null;a.g.gain.cancelScheduledValues(t);a.g.gain.setTargetAtTime(0,t,.04);a.s.stop(t+.3);a.l.stop(t+.3)}return}
      if(aguaN||!ok())return;const t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();
      s.buffer=noiseBuf;s.loop=true;f.type='bandpass';f.frequency.value=1200;f.Q.value=.8;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+.08);
      l.frequency.value=6;lg.gain.value=350;l.connect(lg).connect(f.frequency);s.connect(f).connect(g).connect(master);s.start(t,Math.random());l.start(t);aguaN={s,g,l}},
    gota(){if(!ok())return;const t=ac.currentTime;tone(t,1250,.12,{vol:.13,to:520});noise(t,.03,{f:2600,q:3,vol:.08})},
    // cosechar: dos tijeretazos y las hojas
    cosecha(){if(!ok())return;const t=ac.currentTime;[0,.13].forEach(d=>{noise(t+d,.045,{f:5200,q:3.5,vol:.3});tone(t+d,2600,.03,{type:'triangle',vol:.05})});noise(t+.06,.3,{f:2400,q:.6,vol:.1,attack:.05})},
    // cerrar una bolsa con cierre
    cierra(){if(!ok())return;const t=ac.currentTime;noise(t,.09,{f:2600,f2:6500,q:2,vol:.24,attack:.01});tone(t+.085,1568,.06,{type:'triangle',vol:.1})},
    /* ---------- visitas ---------- */
    // rumor: aviso del móvil
    alerta(){if(!ok())return;const t=ac.currentTime;[0,.16].forEach(d=>{tone(t+d,1319,.12,{type:'triangle',vol:.15});tone(t+d+.06,1760,.14,{type:'triangle',vol:.12})})},
    // llaman a la puerta: tres golpes
    puerta(){if(!ok())return;const t=ac.currentTime;[0,.18,.36].forEach(d=>{noise(t+d,.07,{type:'lowpass',f:380,vol:.7});tone(t+d,92,.1,{vol:.4,to:66})})},
    tic(){if(!ok())return;noise(ac.currentTime,.015,{f:4200,q:6,vol:.18})},
    sello(){if(!ok())return;const t=ac.currentTime;tone(t,120,.12,{vol:.45,to:58});noise(t,.08,{type:'lowpass',f:900,vol:.45})},
    sirena(){if(!ok())return;const t=ac.currentTime;for(let i=0;i<2;i++){tone(t+i*.7,720,.35,{type:'triangle',vol:.07,to:960});tone(t+i*.7+.35,960,.35,{type:'triangle',vol:.07,to:720})}},
    win(){if(!ok())return;const t=ac.currentTime;[523,659,784,1047].forEach((f,i)=>tone(t+i*.09,f,.35,{type:'triangle',vol:.22}))},
    bigWin(){if(!ok())return;const t=ac.currentTime;[523,659,784,1047,1319,1568].forEach((f,i)=>tone(t+i*.08,f,.5,{type:'triangle',vol:.24}));tone(t+.5,2093,.8,{vol:.1})},
    // apuesta perdida en la ruleta (audio propio, limpio y recortado)
    lostBet(){if(!ok())return;if(!loseBuf)return api.lose();const s=ac.createBufferSource();s.buffer=loseBuf;const g=ac.createGain();g.gain.value=.6;s.connect(g).connect(master);s.start(ac.currentTime)},
    // apuesta ganada en la ruleta (audio propio, limpio y recortado)
    wonBet(big){if(!ok())return;if(!winBuf)return big?api.bigWin():api.win();const s=ac.createBufferSource();s.buffer=winBuf;const g=ac.createGain();g.gain.value=.6;s.connect(g).connect(master);s.start(ac.currentTime)},
    lose(){if(!ok())return;const t=ac.currentTime;tone(t,330,.25,{type:'triangle',vol:.16});tone(t+.16,247,.4,{type:'triangle',vol:.16})},
    push(){if(!ok())return;const t=ac.currentTime;tone(t,440,.18,{type:'triangle',vol:.14});tone(t+.12,440,.22,{type:'triangle',vol:.12})},
    ability(){if(!ok())return;const t=ac.currentTime;[880,1175,1568,2093].forEach((f,i)=>tone(t+i*.06,f,.6,{vol:.1}));noise(t,.7,{f:6000,q:.5,vol:.08,attack:.2})},
    // bola de la ruleta: rueda por el borde, rebota en los trastes y cae en la casilla (sincronizado con la animación de 7 s)
    ball(dur=7){if(!ok())return;const t=ac.currentTime,rim=dur*.4,land=dur*.8*.92;
      // con la grabación real: la bola rueda (hecho con trozos de la grabación) y luego suenan los rebotes reales hasta caer
      if(ballBuf){const cs=dur*.52;
        // rodar: decenas de trocitos (granos) de la grabación real de la bola, cada vez más espaciados y graves
        const G=[.06,.22,.38,.56,.74,.92,1.02,1.12,1.26,1.36];
        for(let k=.05;k<cs;){const p=k/cs,
          r=ac.createBufferSource();r.buffer=ballBuf;r.playbackRate.value=(1.45-.45*p)*(.94+Math.random()*.12);
          const gg=ac.createGain(),v=(p<.08?p/.08:1)*(.22+Math.random()*.18)*(1-.55*p),len=.07+.03*p;
          gg.gain.setValueAtTime(0,t+k);gg.gain.linearRampToValueAtTime(v,t+k+.004);gg.gain.exponentialRampToValueAtTime(.001,t+k+len);
          r.connect(gg).connect(master);r.start(t+k,G[Math.floor(Math.random()*G.length)]);r.stop(t+k+len+.02);
          k+=(.045+.075*p*p)*(.75+Math.random()*.5)}
        // siseo suave de la bola sobre la pista para unir los golpes
        noise(t,cs+.2,{type:'bandpass',f:2600,f2:1100,q:.9,vol:.07,attack:.3});
        // rebotes y caída reales
        const r=ac.createBufferSource();r.buffer=ballBuf;const rg=ac.createGain();rg.gain.value=.75;r.connect(rg).connect(master);r.start(t+cs);
        noise(t,dur,{type:'lowpass',f:260,q:.7,vol:.12,attack:.4});return}
      const s=ac.createBufferSource();s.buffer=noiseBuf;s.loop=true;
      const lp=ac.createBiquadFilter();lp.type='bandpass';lp.Q.value=1.2;lp.frequency.setValueAtTime(1700,t);lp.frequency.exponentialRampToValueAtTime(600,t+rim);
      const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.32,t+.25);g.gain.setValueAtTime(.32,t+rim*.6);g.gain.exponentialRampToValueAtTime(.08,t+rim);g.gain.exponentialRampToValueAtTime(.001,t+land);
      // vaivén del giro
      const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.setValueAtTime(9,t);lfo.frequency.linearRampToValueAtTime(3,t+rim);lg.gain.value=.1;lfo.connect(lg).connect(g.gain);
      s.connect(lp).connect(g).connect(master);s.start(t);s.stop(t+land+.1);lfo.start(t);lfo.stop(t+land+.1);
      // rebotes en los trastes metálicos, cada vez más lentos y suaves
      let k=rim;const n=14;for(let i=0;i<n;i++){const p=i/n,v=(1-p)*.9+.1;
        noise(t+k,.03,{f:3200+Math.random()*1200,q:5,vol:.45*v});tone(t+k,1900+Math.random()*500,.04,{type:'triangle',vol:.08*v});
        k+=(land-rim)/n*(.4+p*1.2)*(.8+Math.random()*.4);if(k>land-.05)break}
      // cae en la casilla
      noise(t+land,.08,{f:2200,q:3,vol:.6});tone(t+land,1400,.09,{type:'triangle',vol:.14});noise(t+land+.09,.05,{f:2800,q:4,vol:.25});
      // zumbido suave de la rueda hasta que se para
      noise(t,dur,{type:'lowpass',f:260,q:.7,vol:.12,attack:.4});
    }
  };
  return api;
})();
