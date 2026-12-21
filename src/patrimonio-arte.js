/* Dibujos de BuckMe, todos en SVG: el logo, inmuebles (cambian según lo reformados que estén), personajes de las cartas, sobres,
   el joseo (zapatillas, estudio, plantas) y las visitas. Lo usan la pestaña de BuckMe y la página principal (por las visitas).
   build.py lo incrusta en la pestaña; abierto por separado se carga como <script src="patrimonio-arte.js">. */
window.ARTE=(()=>{
  const R=(x,y,w,h,f,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${a}/>`;
  const P=(d,f,a='')=>`<path d="${d}" fill="${f}" ${a}/>`;
  const L=(d,s,w=1.5,a='')=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}/>`;
  const C=(x,y,r,f,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${a}/>`;
  const E=(x,y,rx,ry,f,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${a}/>`;
  const T=(x,y,z,t,f,a='')=>`<text x="${x}" y="${y}" font-size="${z}" fill="${f}" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" ${a}>${t}</text>`;
  const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const FIRE='url(#a-fuego)';

  // degradados comunes: se ponen una vez en la página y los usan todos los dibujos
  const lg=(id,a,b,v=1)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${v?0:1}" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const DEFS=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    ${lg('a-luz','#fff0c4','#ffa53a')}${lg('a-fuego','#ffb700','#ff4d00',0)}${lg('a-mar','#1c5570','#0e2c3d')}${lg('a-agua','#7fe3ff','#1f9fd0')}
    ${lg('a-fc','#4d6b80','#22394a')}${lg('a-fr','#3c97ff','#0b3c86')}${lg('a-fe','#a85cff','#45128a')}${lg('a-fl','#ffcf4a','#f04a00')}
    <linearGradient id="a-cono" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd68a" stop-opacity=".6"/><stop offset="1" stop-color="#ffa53a" stop-opacity="0"/></linearGradient>
    <linearGradient id="a-foco" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd68a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd68a" stop-opacity="0"/></linearGradient>
    <radialGradient id="a-halo"><stop offset="0" stop-color="#ffb24d" stop-opacity=".55"/><stop offset="1" stop-color="#ff7a00" stop-opacity="0"/></radialGradient>
    <radialGradient id="a-fm"><stop offset="0" stop-color="#ff7a00" stop-opacity=".95"/><stop offset=".55" stop-color="#b32600" stop-opacity=".55"/><stop offset="1" stop-color="#1a0500" stop-opacity="0"/></radialGradient>
  </defs></svg>`;

  /* ================= INMUEBLES =================
     Cada uno recibe el nivel: 0 en ruinas · 1 lavado de cara · 2 reforma integral · 3 de revista.
     Lienzo de 200×200 con la acera en y=176. La idea común: cuanto más reformado, más luces encendidas. */
  const tono=(l,...c)=>c[l];
  let orden=0; // las ventanas se encienden una detrás de otra al reformar
  const on=(x,y,w,h,mas='')=>`<g class="lz" style="--k:${orden++%18}">${R(x,y,w,h,'url(#a-luz)')}${mas}</g>`;
  const cruz=(x,y,w,h)=>R(x+w/2-.5,y,1,h,'#8a4a12','opacity=".5"');
  const off=(x,y,w,h)=>R(x,y,w,h,'#0e1f2b')+R(x,y,w,Math.min(3,h*.25),'#1d3949');
  const tapia=(x,y,w,h)=>R(x,y,w,h,'#0a161f')+L(`M${x-1} ${y+h*.2}L${x+w+1} ${y+h*.42}M${x-1} ${y+h*.82}L${x+w+1} ${y+h*.6}`,'#71838f',2.2);
  const vent=(x,y,w,h,s)=>s==='on'?on(x,y,w,h,cruz(x,y,w,h)):s==='tab'?tapia(x,y,w,h):off(x,y,w,h);
  const azar=(a,b)=>((a*37+b*71+a*b*13+a*a*7)%50)/50;
  const grieta=(x,y,s=1)=>L(`M${x} ${y}l${4*s} 6l${-5*s} 5l${6*s} 8l${-2*s} 6`,'#0d1c27',1.2);
  const hierba=x=>L(`M${x} 177l-3-7M${x+2} 177v-10M${x+4} 177l3-6`,'#4b7a58',1.5);
  const maceta=(x,y=177,c='#c96a2b')=>C(x,y-13,6,'#3f8a57')+C(x-4,y-10,4,'#357a4b')+C(x+4,y-10,4,'#4a9a63')+P(`M${x-5} ${y-8}h10l-1.5 8h-7Z`,c);
  const palmera=(x,h=52)=>L(`M${x} 177q-3-${h*.5} 3-${h}`,'#7a5b3d',4)+rep(6,i=>{const a=[-165,-130,-95,-60,-20,15][i]*Math.PI/180,cx=x+3,cy=177-h;return L(`M${cx} ${cy}q${Math.cos(a)*10} ${Math.sin(a)*12-5} ${Math.cos(a)*20} ${Math.sin(a)*8+5}`,'#2f8a5b',3.4)});
  const guirnalda=(x1,x2,y,n)=>L(`M${x1} ${y}Q${(x1+x2)/2} ${y+12} ${x2} ${y}`,'#9fb4c2',.7)+rep(n,i=>{const t=(i+.5)/n;return `<g class="lz" style="--k:${i+4}">${C(x1+(x2-x1)*t,y+24*t*(1-t)+1.5,1.7,'#ffd68a')}</g>`});
  const farola=(x,l)=>L(`M${x} 177V128q0-6 6-6`,'#5b7486',2)+E(x+8,123,4.5,2.2,l?'#ffe9b0':'#33495a')+(l?P(`M${x+5} 124L${x-10} 177H${x+28}L${x+11} 124Z`,'url(#a-cono)','opacity=".55"'):'');
  const pintada=(x,y)=>L(`M${x} ${y}q4-13 9-3t9-5q3-5 6 4t8-3`,'#fe2247',2.3)+L(`M${x+6} ${y-11}q8-6 15 1`,'#a855ff',2.2);
  // la acera sobra por los lados para que la foto grande de la ficha no se quede sin suelo
  const ACERA=R(-700,176,1600,6,'#43606f')+R(-700,182,1600,3,'#2c4452')+R(-700,185,1600,15,'#14232e');
  // edificios lejanos: encajan de una parcela a la siguiente y la calle se ve continua
  const lejos=(i,de=0,n=5)=>rep(n,k=>{const j=k+de,H=[54,88,40,72,104,48,82,62,96,52,70,86][((i*5+j*7)%12+12)%12],x=j*40;return R(x,176-H,40.4,H,'#142a38')+rep(3,q=>R(x+7+q*11,176-H+9+((i+j+q)%3)*12,3,4,'#ffb24d',`opacity="${(i+j*q)%2?.28:.1}"`))});

  const CASAS={
    trastero(l){const x=79;
      const puerta=(x,c)=>R(x,130,42,46,c)+rep(7,i=>R(x,134+i*6,42,1.3,'#000','opacity=".22"'));
      let s=R(14,110,172,66,tono(l,'#2b404e','#355265','#3c5d72','#446a82'))+R(10,102,180,9,tono(l,'#3b5161','#4b6e85','#557d96','#5f8ba6'))+
        puerta(26,'#21353f')+puerta(132,'#21353f')+T(47,126,8,'12','#7d95a5')+T(153,126,8,'14','#7d95a5');
      if(!l)s+=puerta(x,'#4b5a64')+P('M79 176v-9l12 9Z','#0a161f')+pintada(84,160)+grieta(66,114)+grieta(140,112,-1);
      if(l===1)s+=puerta(x,'#7a94a5')+R(97,168,6,5,'#ffb700','rx="1"');
      if(l===2)s+=on(x,130,42,46)+R(84,161,15,15,'#a9743f')+R(101,165,15,11,'#c08a4e')+R(86,150,11,11,'#8c5d30')+R(x,130,42,15,'#7a94a5')+R(x,138,42,1.3,'#000','opacity=".25"');
      if(l===3)s+=on(x,130,42,46)+R(83,144,34,1.8,'#8a4a12')+R(83,160,34,1.8,'#8a4a12')+R(85,136,9,8,'#a9743f')+R(96,134,10,10,'#1475e1')+R(108,137,7,7,'#c08a4e')+R(85,151,12,9,'#c08a4e')+R(100,149,8,11,'#8f2ee6')+R(110,152,6,8,'#a9743f')+
        `<g fill="none" stroke="#14232e" stroke-width="1.6"><circle cx="91" cy="171" r="4.6"/><circle cx="108" cy="171" r="4.6"/><path d="M91 171l5-7h8l4 7m-12-7l4 7"/></g>`+L('M76.5 176V127.5H123.5V176','#ff8a00',2.6);
      if(l)s+=R(94,111,12,3,'#ffe9b0')+P('M95 114L74 176H126L105 114Z','url(#a-cono)');
      s+=T(100,125,8.5,'13',l?'#fff':'#7d95a5');
      return s+ACERA+(l?'':hierba(30)+hierba(124)+hierba(172))+(l>1?maceta(68)+maceta(132):'')},

    garaje(l){
      const coche=(c,d)=>d?P('M58 176v-7q4-6 16-7l16-8q6-3 14-3q12 0 20 7l6 4q13 1 14 8v6Z',c)+P('M84 161l9-5q5-2 10-2v7ZM106 154q8 0 14 6l1 1h-15Z','#132530')+C(77,176,7,'#0d1820')+C(77,176,3.2,'#b1bad3')+C(127,176,7,'#0d1820')+C(127,176,3.2,'#b1bad3')+E(143,168,2.4,2,'#fff6d8')
        :P('M66 176v-9q2-5 10-6l8-9q2-2 6-2h19q5 0 9 4l7 7q10 1 11 7v8Z',c)+P('M86 160l5-6h8v6ZM102 154h7q3 0 5 2l4 4h-16Z','#132530')+C(82,176,6.5,'#0d1820')+C(82,176,2.8,'#8ea4b6')+C(121,176,6.5,'#0d1820')+C(121,176,2.8,'#8ea4b6')+E(134,167,2,2,'#fff6d8');
      let s=R(12,92,176,84,tono(l,'#293d4a','#324e60','#39596d','#41667c'))+R(8,85,184,8,tono(l,'#384d5c','#476a80','#517a92','#5c88a2'))+
        P('M42 176V126q0-9 9-9h98q9 0 9 9v50Z',l?tono(l,0,'#4b4132','#6a5638','#8a6c3f'):'#0a141c');
      if(l)s+=P('M42 176l22-24h72l22 24Z','#2b2a29')+on(58,122,24,3)+on(118,122,24,3)+P('M60 125L50 160H92L80 125ZM120 125L108 160H150L140 125Z','url(#a-cono)')+L('M76 176l8-22M124 176l-8-22','#e8eef2',1.6,'opacity=".7"');
      else s+=E(100,172,26,3,'#1b3a4c')+C(140,168,8,'#16232c')+C(140,168,3.5,'#0a141c')+L('M44 150L92 171','#c8413b',4)+L('M52 153.5l8 3.5M70 161.5l8 3.5','#e8eef2',4)+grieta(24,126)+grieta(174,100,-1);
      s+=R(19,99,17,17,l?'#1475e1':'#33475a','rx="3"')+T(27.5,112.5,13,'P',l?'#fff':'#6d8293');
      if(l===3)s+=L('M42 176V126q0-9 9-9h98q9 0 9 9v50','#ff8a00',2.4);
      return s+ACERA+(l===2?coche('#5fa0d8'):'')+(l===3?coche(FIRE,1):'')+(l>1?R(163,150,5,27,'#ffb700')+L('M165 152L150 118','#fff',3)+L('M161.5 144L158.5 137M155.5 130L152.5 123','#fe2247',3):'')+(l?'':hierba(18)+hierba(168))},

    estudio(l){const f=tono(l,'#33495a','#3f6075','#4a7189','#56829d');
      let s=R(6,62,58,114,'#1b303d')+R(136,78,58,98,'#1b303d')+rep(4,i=>R(14,74+i*24,12,13,i===1?'#d98b34':'#0f202b',i===1?'opacity=".6"':'')+R(40,74+i*24,12,13,'#0f202b'))+rep(3,i=>R(146,90+i*24,12,13,'#0f202b')+R(172,90+i*24,12,13,i===2?'#d98b34':'#0f202b',i===2?'opacity=".6"':''))+
        R(64,92,72,84,f)+R(61,86,78,7,tono(l,'#43596a','#54788f','#608aa4','#6d9bb8'))+L('M120 86V70M114 74h12M116 70h8',l?'#8ea4b6':'#4c6070',1.5);
      if(!l)s+=tapia(74,102,52,34)+R(90,146,20,30,'#1a2a34')+L('M91 150l18 22M109 150l-18 22','#71838f',2.4)+grieta(68,128)+grieta(130,106,-1)+pintada(66,170);
      else{ // por la ventana se ve la casa entera: cama, cocina y ducha
        s+=on(74,102,52,34,R(74,102,52,34,'none'))+R(77,122,22,3,'#7a3f14')+R(77,116,22,6,l===3?'#ff7a00':'#1475e1','rx="1.5"')+R(78,114,7,4,'#fff','rx="1"')+R(78,125,2,11,'#7a3f14')+R(96,125,2,11,'#7a3f14')+R(83,128,11,8,'#4d6b80')+R(85,126.5,5,1.5,'#14232e')+
          L('M117 136V109q0-3-4-3','#4d6b80',1.6)+P('M109 108h8l-1.5 3h-5Z','#4d6b80')+L('M110.5 113v4M113 113v6M115.5 113v4','#5cb8e6',1)+R(74,102,52,34,'none','stroke="#14232e" stroke-width="2"')+
          R(90,146,20,30,tono(l,0,'#7a4a2a','#b5562a',FIRE),'rx="1"')+C(106,162,1.3,'#ffe9b0')}
      if(l>1)s+=R(74,137,52,4,'#7a4a2a')+rep(6,i=>C(78+i*9,135.5,3,i%2?'#ff7a00':'#4a9a63'));
      if(l===3)s+=P('M70 102l5-11h50l5 11Z',FIRE)+rep(4,i=>P(`M${82+i*11} 91l${-1+i*.6} 11h5l${-.4} -11Z`,'#fff','opacity=".85"'));
      return s+ACERA+(l?R(88,175,24,2,'#8ea4b6'):hierba(68)+hierba(116))+(l>1?maceta(80)+maceta(120):'')+(l===3?guirnalda(64,136,142,8):'')},

    piso(l){const f=tono(l,'#33495a','#3e5d70','#476b81','#527b94'),luz=[0,.18,.42,.72][l];
      let s=R(38,26,124,150,f)+R(34,20,132,7,tono(l,'#42586a','#52748a','#5e869f','#6b98b3'))+R(38,26,8,150,'#000','opacity=".1"');
      for(let p=0;p<5;p++)for(let c=0;c<4;c++){const x=48+c*28,y=33+p*26,alto=p===0;
        const s2=alto?(l?'on':c%2?'tab':'off'):azar(p+1,c+2)<luz?'on':'off';
        s+=vent(x,y,18,14,s2)+R(x-2,y+14,22,1.6,'#0f2230','opacity=".5"')+rep(6,i=>R(x-1+i*3.9,y+10,1,5,tono(l,'#5b6f7d','#7f97a7','#a9bccb','#d5e0e8')))+R(x-2,y+9.5,22,1.3,tono(l,'#5b6f7d','#7f97a7','#a9bccb','#d5e0e8'));
        if((alto&&l>1)||(!alto&&l&&azar(c+3,p+1)<.35))s+=P(`M${x-2} ${y-1}h22l3 7h-28Z`,alto&&l===3?FIRE:'#2f8052')+R(x-5,y+6,28,1.3,'#000','opacity=".18"');
        else if((p+c)%4===2)s+=R(x+20,y+6,6,5,'#8ea4b6')+C(x+23,y+8.5,1.6,'#33495a')}
      if(l<3)s+=L('M48 79Q61 82 74 79','#c9d4dc',.7)+R(51,79.5,5,7,'#fe2247')+R(58,80.2,4,6,'#fff')+R(65,79.8,5,8,'#1475e1');
      s+=l?on(89,160,22,16,cruz(89,160,22,16)):R(89,158,22,18,'#101f29');
      if(!l)s+=grieta(42,60)+grieta(156,96,-1)+grieta(70,150)+pintada(118,172);
      if(l===3)s+=rep(4,i=>C(52+i*28,46,2.6,'#4a9a63')+C(57+i*28,45.5,2.2,'#ff7a00'));
      return s+ACERA+farola(20,l)+(l?maceta(80)+maceta(120):hierba(44)+hierba(150))},

    local(l){const f=tono(l,'#2f4453','#3a5669','#42647a','#4b728a');
      let s=R(14,78,172,98,f)+R(10,70,180,9,tono(l,'#3f5566','#4f7086','#5a8099','#6692ad'))+rep(4,i=>vent(30+i*39,86,22,16,l>1||(l&&i===1)?'on':i===2&&!l?'tab':'off'));
      if(!l)s+=R(26,110,148,15,'#22343f')+T(100,121.5,10,'VIDE CLUB','#5b7486')+R(26,127,148,49,'#46555f')+rep(8,i=>R(26,131+i*6,148,1.4,'#000','opacity=".22"'))+pintada(40,162)+pintada(112,154)+grieta(20,96)+grieta(178,84,-1);
      else{s+=on(26,127,148,49)+R(26,160,148,3,'#7a3f14')+R(30,163,140,13,'#a5602a')+rep(5,i=>R(34+i*6,150-(i%2)*2,3.5,10+(i%2)*2,['#2f8052','#fe2247','#1475e1','#ffb700','#8f2ee6'][i]))+
          rep(3,i=>C(118+i*18,146,4,'#33261d')+P(`M${111+i*18} 160q0-9 7-9t7 9Z`,['#1475e1','#fe2247','#2f8052'][i]))+R(97,127,2.5,49,'#14232e')+R(26,127,148,49,'none','stroke="#14232e" stroke-width="2.5"');
        s+=R(26,108,148,17,'#111c24','rx="2"')+(l===3?`<g class="neon">${T(100,121.5,14,'BAR','#ffb700','letter-spacing="6"')}</g>`+L('M54 111h11l-5.5 6v5m-3 0h6','#ff4d9d',1.5)+L('M135 111h11l-5.5 6v5m-3 0h6','#5ce1ff',1.5):T(100,121,12,'BAR',l>1?'#ffb700':'#fff','letter-spacing="4"'))}
      if(l>1)s+=P('M20 125h160l6 13H14Z','#fff')+rep(7,i=>P(`M${25+i*23} 125h11.5l${(i-3)*.6} 13h-12.5Z`,l===3?'#ff6a00':'#2f8052'));
      const mesa=(x,c)=>R(x-9,164,18,2.2,'#c9d4dc')+R(x-1,166,2,11,'#8ea4b6')+R(x-17,167,6,1.8,c)+R(x-17,160,1.8,17,c)+R(x+11,167,6,1.8,c)+R(x+15.2,160,1.8,17,c)+(l===3?R(x-3,160,2,4,'#ffb700')+C(x+3,162,1.8,'#fe2247'):'');
      return s+ACERA+(l>1?mesa(46,'#ff8a00')+mesa(150,'#ff8a00'):'')+(l===3?guirnalda(14,186,140,12):'')+(l?'':hierba(20)+hierba(100)+hierba(176))},

    playa(l){const f=tono(l,'#4a5e6c','#5d7a8d','#7391a5','#8eaec2'),luz=[0,.22,.55,.85][l],b=tono(l,'#6a7d8a','#a9bccb','#dbe6ee','#ffffff');
      let s=C(166,42,11,'#e9f1f6')+C(166,42,22,'#e9f1f6','opacity=".08"')+R(110,146,90,30,'url(#a-mar)')+rep(5,i=>R(158-i*3,150+i*5,16+i*5,1.5,'#e9f1f6',`opacity="${.5-i*.08}"`))+P('M0 176V164Q60 156 128 176Z','#8a7350')+
        R(32,26,76,150,f)+R(28,20,84,7,tono(l,'#5a6f7e','#7e9bae','#9ab8cb','#b5d2e3'));
      for(let p=0;p<9;p++){const y=31+p*16.2;for(let c=0;c<3;c++)s+=(!l&&azar(p,c)>.72)?tapia(38+c*23,y,17,10):vent(38+c*23,y,17,10,azar(p+2,c+1)<luz?'on':'off');
        s+=R(30,y+10.5,80,2,'#000','opacity=".25"')+R(30,y+7,80,1.2,b)+rep(17,i=>R(31+i*4.8,y+7,.8,4.5,b))}
      if(!l)s+=grieta(36,60)+grieta(104,110,-1)+L('M30 54L52 59','#5a6f7e',2);
      if(l===3)s+=`<g class="neon">${T(70,15.5,11,'MIRAMAR','#ff8a00','letter-spacing="1.5"')}</g>`+L('M108 176V28M32 176V28','#5ce1ff',1.6,'opacity=".9"');
      const sombrilla=(x,c)=>L(`M${x} 178V156`,'#e8eef2',1.6)+P(`M${x-14} 158q2-12 14-12t14 12Z`,c)+P(`M${x-5} 158q0-12 5-12t5 12Z`,'#fff')+R(x+4,173,16,2.5,'#1475e1','rx="1"');
      return s+ACERA+palmera(140,l?58:46)+(l>1?sombrilla(170,'#fe2247'):'')+(l===3?palmera(18,40)+sombrilla(118,'#ff8a00').replace(/<rect[^>]*#1475e1[^>]*>/,''):'')+(l?'':hierba(24)+hierba(112))},

    chalet(l){const f=tono(l,'#46525b','#6d8494','#8ea9ba','#b7cfdd'),t=tono(l,'#4d3a33','#7a4632','#9a4f2e','#c05a2a');
      let s=C(26,132,20,'#1f4a38')+C(14,144,16,'#1a3f30')+C(176,138,20,'#1f4a38')+C(190,148,14,'#1a3f30')+R(46,108,108,68,f)+R(122,60,12,28,tono(l,'#3a464f','#5d7383','#7c97a8','#9fb9c8'))+P('M34 112L100 58L166 112Z',t)+L('M34 112L100 58L166 112',tono(l,'#5c463d','#96583f','#bd6840','#e57b44'),3);
      const v=(x,y,w,h)=>vent(x,y,w,h,l?'on':'tab');
      if(l)s+=on(92,80,16,14,C(100,87,0,'none')+cruz(92,80,16,14));else s+=C(100,88,7,'#0a161f')+P('M62 90l12-9l5 6l-12 9Z','#16222b')+P('M128 92l8 7l-5 5l-8-7Z','#16222b');
      s+=v(56,122,24,20)+v(120,122,24,20)+R(90,134,20,42,tono(l,'#1a2a34','#7a4a2a','#2f6f9f',FIRE),'rx="1"')+(l?C(106,156,1.5,'#ffe9b0'):L('M90 140l20 26','#71838f',2.4))+(l>1?P('M84 134h32l-4-7h-24Z',t):'');
      if(l>1)s+=R(54,143,28,4,'#7a4a2a')+R(118,143,28,4,'#7a4a2a')+rep(4,i=>C(58+i*6.6,142,2.8,i%2?'#fe2247':'#4a9a63')+C(122+i*6.6,142,2.8,i%2?'#ffb700':'#4a9a63'));
      if(!l)s+=grieta(50,150)+grieta(148,112,-1);
      const valla=(a,b,c)=>rep(Math.round((b-a)/7),i=>P(`M${a+i*7} 178v-13l2.5-3l2.5 3v13Z`,c))+R(a,169,b-a-2,1.8,c);
      return s+ACERA+(l?P('M90 176h20l8 6H82Z','#8ea4b6'):'')+(l===0?P('M10 178v-12l5 1v11ZM22 178l4-13l5 2l-4 11ZM38 178v-10h5v10ZM150 178v-13l5-2v15Z','#5b6f7d')+hierba(50)+hierba(70)+hierba(118)+hierba(136)+hierba(164):l===1?valla(8,84,'#a9bccb')+valla(118,192,'#a9bccb')
        :R(6,166,74,12,'#2f7a50','rx="5"')+(l===2?R(120,166,74,12,'#2f7a50','rx="5"'):E(156,177,36,6,'#e8eef2')+E(156,176.5,33,4.6,'url(#a-agua)')+L('M182 175v-11q4-3 6 0','#e8eef2',1.6)+palmera(126,44)))+(l>1?C(86,172,2,'#ffe9b0')+C(114,172,2,'#ffe9b0')+E(86,176,9,3,'url(#a-halo)')+E(114,176,9,3,'url(#a-halo)'):'')},

    atico(l){const f=tono(l,'#2f4555','#375467','#3f6176','#476f87'),luz=[0,.2,.42,.62][l];
      let s=R(50,58,100,118,f)+R(50,58,10,118,'#000','opacity=".12"');
      for(let p=0;p<8;p++)for(let c=0;c<6;c++)s+=vent(57+c*15,66+p*13,10,8,azar(p+1,c+3)<luz?'on':'off');
      s+=R(66,30,68,26,tono(l,'#3c4f5d','#4b6a7e','#56798f','#6289a1'))+R(60,24,80,7,tono(l,'#4a5e6d','#5d8096','#6b93ab','#79a5bf'));
      s+=l?on(70,34,60,20,rep(3,i=>R(84+i*15,34,1,20,'#8a4a12','opacity=".5"'))):tapia(70,34,26,20)+tapia(102,34,26,20);
      s+=R(44,54,112,5,tono(l,'#43586a','#587b91','#668da5','#739db7'))+R(44,45,112,1.5,tono(l,'#5b6f7d','#a9bccb','#d5e0e8','#fff'))+rep(20,i=>R(45+i*5.75,45,.9,9,tono(l,'#5b6f7d','#a9bccb','#d5e0e8','#fff')));
      if(!l)s+=grieta(62,90)+grieta(138,130,-1)+L('M44 45L60 49','#2f4555',3);
      if(l>1)s+=C(50,43,5,'#3f8a57')+C(56,45,4,'#4a9a63')+C(149,43,5,'#3f8a57')+C(143,45,4,'#4a9a63')+guirnalda(46,154,30,11);
      if(l===3)s+=E(144,52,10,2.5,'url(#a-agua)')+L('M50 176V60M150 176V60','#ff8a00',2)+L('M60 24H140','#ff8a00',2)+P('M100 24L84 -6H116Z','url(#a-foco)','opacity=".6"')+L('M100 24V12','#c9d4dc',1.5)+C(100,11,2,'#fe2247');
      s+=l?on(88,164,24,12,cruz(88,164,24,12)):R(88,162,24,14,'#101f29');
      return s+ACERA+farola(30,l)+(l>1?maceta(80)+maceta(120):l?'':hierba(56)+hierba(140))},

    hotel(l){const f=tono(l,'#3b4a55','#4c6474','#5b7789','#6c8ca0'),luz=[0,.28,.55,.85][l];
      let s=R(16,56,168,120,f)+R(76,40,48,136,tono(l,'#435460','#577182','#688699','#7b9cb1'))+R(12,50,64,7,tono(l,'#50626f','#668496','#7898ab','#8dafc3'))+R(124,50,64,7,tono(l,'#50626f','#668496','#7898ab','#8dafc3'))+R(72,34,56,7,tono(l,'#5a6d7a','#7492a5','#88a9bc','#9fc1d5'));
      for(let p=0;p<6;p++){const y=64+p*15.5;for(let c=0;c<4;c++){s+=vent(22+c*13,y,9,10,!l&&azar(p,c)>.8?'tab':azar(p+1,c+2)<luz?'on':'off')+vent(130+c*13,y,9,10,!l&&azar(c,p)>.8?'tab':azar(p+3,c+5)<luz?'on':'off')}
        if(p<5)for(let c=0;c<2;c++)s+=vent(84+c*19,y-8,13,10,azar(p+4,c+1)<luz?'on':'off')}
      const letras=l?['H','O','T','E','L']:['H','O','','E','L'];
      s+=R(66,12,68,20,'#111c24','rx="2"')+L('M78 34V30M122 34V30','#5b7486',2)+(l?'<g class="neon">':'<g>')+letras.map((c,i)=>T(76+i*12,27,14,c,l?(l===3?'#ffb700':'#ff8a00'):'#51697a',!l&&i===4?'transform="rotate(14 124 24)"':'')).join('')+'</g>';
      const n=[0,2,4,5][l];s+=rep(n,i=>P('M0-4l1.2 2.7 2.9.3-2.2 2 .6 2.9L0 2.4l-2.5 1.5.6-2.9-2.2-2 2.9-.3Z','#ffd34d',`transform="translate(${100+(i-(n-1)/2)*8.5} 46)"`));
      s+=l?on(84,150,32,26,cruz(84,150,32,26)):R(84,150,32,26,'#0f1d27')+L('M84 154l32 18M116 154l-32 18','#71838f',2.4);
      s+=P('M74 150l5-9h42l5 9Z',tono(l,'#3a4954','#2f6f9f','#b3262f',FIRE));
      if(!l)s+=grieta(20,96)+grieta(178,70,-1)+grieta(70,130);
      if(l===3)s+=L('M16 176V58M184 176V58','#ff8a00',2)+P('M30 56L6 -4H40ZM170 56L160 -4H194Z','url(#a-foco)','opacity=".7"');
      return s+ACERA+(l>1?P('M86 176h28l10 9H76Z','#c22433')+L('M80 177v-9M120 177v-9M80 169q-1-4-1-6M120 169q1-4 1-6','#ffb700',2):'')+(l?maceta(66)+maceta(134):hierba(30)+hierba(120)+hierba(160))},

    casino(l){const f=tono(l,'#333f49','#3d4f5d','#4a4350','#5a3d45');
      const bombillas=(x1,y1,x2,y2,n)=>rep(n,i=>{const t=i/(n-1);return `<g class="bmb" style="--k:${i%4}">${C(x1+(x2-x1)*t,y1+(y2-y1)*t,1.7,l?'#ffe08a':'#4a5d6b')}</g>`});
      let s=R(12,96,176,80,f)+R(8,89,184,8,tono(l,'#4a5863','#566f80','#8a5a3a','#c97a2a'));
      s+=P('M46 96V70Q46 18 100 18T154 70V96Z',tono(l,'#3b4852','#465c6c','#564c58','#6d454b'));
      // la ruleta de la fachada
      s+=C(100,62,33,tono(l,'#25323c','#1a2c38','#1a2c38','#1a2c38'))+`<g class="${l>1?'gira':''}">`+rep(16,i=>{const a=i*22.5*Math.PI/180,b=(i+1)*22.5*Math.PI/180,p=(r,t)=>`${(100+r*Math.cos(t)).toFixed(1)} ${(62+r*Math.sin(t)).toFixed(1)}`;
        return P(`M${p(17,a)}L${p(29,a)}A29 29 0 0 1 ${p(29,b)}L${p(17,b)}A17 17 0 0 0 ${p(17,a)}Z`,l?(i===0?'#419e3f':i%2?'#fe2247':'#2f4553'):(i%2?'#4a3b42':'#22313c'),'stroke="#14232e" stroke-width=".8"')})+'</g>'+C(100,62,11,l?FIRE:'#3b4c59')+C(100,62,4.5,'#14232e')+
        `<circle cx="100" cy="62" r="33" fill="none" stroke="${l?'#ff8a00':'#51697a'}" stroke-width="2.5"/>`;
      if(l>1)s+=rep(20,i=>{const a=i*18*Math.PI/180;return `<g class="bmb" style="--k:${i%4}">${C(100+37.5*Math.cos(a),62+37.5*Math.sin(a),1.7,'#ffe08a')}</g>`});
      s+=R(22,101,156,21,'#0e171e','rx="3"')+(l?`<g class="neon">${T(100,116.5,15.5,'desempleo.com',l>1?'#ffb700':'#ff8a00')}</g>`:T(94,116.5,15.5,'desemp&#160;eo.c&#160;m','#51697a'));
      s+=bombillas(26,98.5,174,98.5,l>1?19:2)+(l>1?bombillas(26,124.5,174,124.5,19):'');
      s+=rep(4,i=>R([24,58,132,166][i],128,10,48,tono(l,'#4c5a65','#7f97a7','#c9a36a','#ffcf6a'))+R([22,56,130,164][i],126,14,4,tono(l,'#5b6f7d','#94acbb','#dcb87e','#ffe09a')));
      s+=l?on(74,134,52,42,R(99,134,2,42,'#7a3f14')+C(95,156,1.6,'#7a3f14')+C(105,156,1.6,'#7a3f14')):R(74,134,52,42,'#0b151c')+L('M74 140l52 28M126 140l-52 28','#71838f',3);
      s+=(l?on(38,138,16,26)+on(146,138,16,26):tapia(38,138,16,26)+tapia(146,138,16,26));
      if(!l)s+=grieta(18,130)+grieta(182,104,-1)+grieta(60,60);
      if(l===3)s=P('M40 96L-8 -6H40ZM160 96L160 -6H208ZM100 40L72 -10H128Z','url(#a-foco)','opacity=".8"')+s;
      return s+ACERA+(l>1?P('M74 176h52l14 9H60Z','#c22433')+L('M66 178v-11M134 178v-11','#ffcf6a',2.4)+C(66,166,2,'#ffe09a')+C(134,166,2,'#ffe09a'):'')+(l?maceta(18)+maceta(182):hierba(16)+hierba(66)+hierba(178))}
  };
  const IDS=Object.keys(CASAS);
  // el cartel naranja de toda la vida, colgado en la fachada
  const CARTEL={trastero:[100,152],garaje:[100,140],estudio:[100,124],piso:[100,96],local:[100,148],playa:[70,98],chalet:[100,142],atico:[100,112],hotel:[100,104],casino:[100,150]};
  function cartel(id,precio,hip){const [x,y]=CARTEL[id],w=Math.max(hip?98:78,precio.length*7.2+14);
    return `<g class="cartel"><g transform="translate(${x} ${y}) rotate(-3)">${R(-w/2-1.5,-20.5,w+3,42,'#0b151c','opacity=".45" rx="3"')}${R(-w/2,-22,w,41,hip?'#fe2247':'#ff8412','rx="2.5"')}${T(0,-8,13,hip?'HIPOTECADO':'SE VENDE',hip?'#fff':'#1b0f04')}${R(-w/2+4,-3,w-8,18,'#fff','rx="1.5"')}${T(0,10.5,12.5,precio,'#14232e')}</g></g>`}
  // precio: texto del cartel si está en venta · hip: lo que se debe si está hipotecado, con el edificio a oscuras
  const letrero=(id,precio,hip)=>hip?R(-700,-10,1600,186,'#0b1822','opacity=".55"')+cartel(id,hip,1):precio?cartel(id,precio):'';
  function casa(id,nivel,precio,hip){orden=0;return `<svg viewBox="0 0 200 200" aria-hidden="true" preserveAspectRatio="xMidYMax slice">${lejos(IDS.indexOf(id))}${CASAS[id](nivel)}${letrero(id,precio,hip)}</svg>`}

  // foto grande de la ficha: encuadra cada edificio según su altura
  const TOPE={trastero:84,garaje:72,estudio:56,piso:8,local:58,playa:0,chalet:46,atico:0,hotel:0,casino:4};
  function foto(id,nivel,precio,hip){orden=0;const t=TOPE[id];return `<svg viewBox="0 ${t} 200 ${186-t}" aria-hidden="true" preserveAspectRatio="xMidYMax meet">${lejos(IDS.indexOf(id),-17,40)}${CASAS[id](nivel)}${letrero(id,precio,hip)}</svg>`}

  /* ================= PERSONAJES =================
     Busto en un lienzo de 120×100: misma cabeza para todos y cada uno con su pelo, su ropa y su objeto. */
  const PIEL={a:'#f4cdab',b:'#e2aa80',c:'#bd7e53',d:'#8d5a3b'},TINTA='#18222a',LABIO='#7d3428';
  const OJOS={n:E(52,46,2.1,2.6,TINTA)+E(68,46,2.1,2.6,TINTA),
    cerrados:L('M48 46.5q4 3 8 0M64 46.5q4 3 8 0',TINTA,1.8),
    lado:E(52,46,3.8,3.2,'#fff')+E(68,46,3.8,3.2,'#fff')+C(54.2,46,2,TINTA)+C(70.2,46,2,TINTA),
    sueno:E(52,47,2.1,2.1,TINTA)+E(68,47,2.1,2.1,TINTA)+L('M47.5 44.8h9M63.5 44.8h9',TINTA,1.6),
    brasa:E(52,46,3,2.2,'#ffb700')+E(68,46,3,2.2,'#ffb700')+C(52,46,1.1,'#fff')+C(68,46,1.1,'#fff'),nada:''};
  const BOCA={n:L('M53.5 58q6.5 4.5 13 0',LABIO,1.9),seria:L('M54 59.5h12',LABIO,1.9),lado:L('M54 60.5q8 .5 12.5-4',LABIO,1.9),
    risa:P('M51.5 56.5h17q-1.5 8.5-8.5 8.5t-8.5-8.5Z','#6b241c')+R(53,56.5,14,2.7,'#fff','rx="1"'),triste:L('M54 61q6-4 12 0',LABIO,1.9),labios:P('M53.5 58.5q3.5-2.5 6.5-1q3-1.5 6.5 1q-6.5 5-13 0Z','#c22a4a'),nada:''};
  const CEJAS={n:c=>L('M47.5 40.5q4-2.6 8.5-.6M64 39.9q4.5-2 8.5.6',c,2),firmes:c=>L('M47.5 38.8l8.5 2.2M64 41l8.5-2.2',c,2.2),
    pena:c=>L('M47.5 41.5q4-1 8-3.5M64.5 38q4 2.5 8 3.5',c,2),alta:c=>L('M47.5 41q4-1.5 8.5 0M64 37q4.5-3 8.5.4',c,2),nada:()=>''};
  const PELO={
    corto:c=>P('M40 43C36 22 47 14 60 14S84 22 80 43C78 35 76 31 72 29C62 31 52 30 47 28C43 32 42 37 40 43Z',c),
    revuelto:c=>P('M39 43C33 30 37 19 45 19C46 11 57 9 61 13C67 8 78 12 78 19C86 22 86 33 81 43C80 36 77 32 73 31L69 26L65 32L58 26L54 32L48 28C43 32 41 37 39 43Z',c),
    recto:c=>P('M40 45C35 19 48 12 60 12S85 19 80 45C79 39 78 36 76 33H44C42 36 41 39 40 45Z',c),
    gomina:c=>P('M40 42C36 19 50 11 63 12C79 13 85 25 80 42C78 32 74 27 66 26C55 25 46 28 40 42Z',c)+L('M47 23q12-8 27-1','#fff',1.3,'opacity=".35"'),
    calva:c=>P('M40 48C35 40 37 31 42 30L43.5 45Z',c)+P('M80 48C85 40 83 31 78 30L76.5 45Z',c)+E(54,29,6,2.2,'#fff','opacity=".3"'),
    raya:c=>P('M39 48C34 18 48 11 60 11S87 18 81 48C80 38 75 29 63 24C54 31 44 34 39 48Z',c),
    bob:c=>P('M36 58C30 14 50 10 60 10S90 14 84 58C82 61 78 61 77 57C80 44 78 34 72 29C62 34 50 34 45 31C41 36 41 46 43 57C42 61 38 61 36 58Z',c)};
  const LARGO=c=>P('M36 44C31 10 89 10 84 44L89 84C83 91 76 89 73 82H47C44 89 37 91 31 84Z',c);
  const BIGOTE=c=>P('M49 56C53 52 58 52.5 60 54.5C62 52.5 67 52 71 56C68 60 62 59.5 60 57.5C58 59.5 52 60 49 56Z',c);
  const BARBA=c=>P('M41.5 47C41.5 63 50 72.5 60 72.5S78.5 63 78.5 47C77 54 72 56 68 54.5C64 52.5 56 52.5 52 54.5C48 56 43 54 41.5 47Z',c);
  const GAFAS=(c,r=6.5,f='#fff',o=.15)=>`<g fill="${f}" fill-opacity="${o}" stroke="${c}" stroke-width="1.9"><circle cx="52" cy="46" r="${r}"/><circle cx="68" cy="46" r="${r}"/></g>`+L(`M${52+r} 46h${16-2*r}M${52-r} 45l-4-1M${68+r} 45l4-1`,c,1.6);
  const CUELLO=c=>P('M50 73L60 86L46 91L43 76ZM70 73L60 86L74 91L77 76Z',c);
  const SOLAPAS=(c,camisa='#fff')=>P('M50 73L60 100L70 73Z',camisa)+P('M50 73L60 100H46L38 78ZM70 73L60 100H74L82 78Z',c);
  const CORBATA=c=>P('M57 78h6l-1.5 5L64 98l-4 4l-4-4L58.5 83Z',c);
  const PAJARITA=c=>P('M60 80l-9-5v10ZM60 80l9-5v10Z',c)+C(60,80,2,c);
  // detrás · hombros · cuello · ropa · cabeza · cara · pelo · delante
  function gente({s='a',top,ancho=0,detras='',ropa='',ojos='n',boca='n',cejas='n',cc='#4a3323',barba='',pelo='',delante=''}){const p=PIEL[s]||s;
    return detras+P(`M${13-ancho} 101C${13-ancho} 84 32 77 50 74H70C88 77 ${107+ancho} 84 ${107+ancho} 101Z`,top)+
      P('M50.5 58h19v16q-9.5 9-19 0Z',p)+P('M50.5 61q9.5 11 19 0v6q-9.5 8-19 0Z','#000','opacity=".16"')+ropa+
      C(41,47,4.2,p)+C(79,47,4.2,p)+P('M41 37C41 17 79 17 79 37L78 50C77 62 68 69 60 69S43 62 42 50Z',p)+P('M60 22C75 22 79 29 79 37L78 50C77 62 68 69 60 69Z','#000','opacity=".07"')+
      barba+OJOS[ojos]+CEJAS[cejas](cc)+L('M60.5 47l-2.3 6.5h3.6','#000',1.5,'opacity=".28"')+BOCA[boca]+pelo+delante}

  const taza=(x,y)=>P(`M${x} ${y}h11l-1.6 18h-7.8Z`,'#fff')+R(x-1,y-3,13,3.5,'#6b432a','rx="1"')+R(x+.8,y+6,9.4,6,'#ff7a00');
  const carta=(x,y,a,t,c)=>`<g transform="translate(${x} ${y}) rotate(${a})">${R(-8,-24,16,23,'#fff','rx="2" stroke="#c9d4dc" stroke-width=".8"')}${T(0,-9,11,t,c)}</g>`;
  const GENTE={
    becario:()=>gente({top:'#dfe7ed',ropa:CUELLO('#fff')+L('M49 77L60 96L71 77','#ff7a00',2.4)+R(53.5,91,13,10,'#fff','rx="1.5"')+R(55.5,93,4,5,'#1475e1'),ojos:'sueno',boca:'triste',cejas:'pena',cc:'#6b432a',pelo:PELO.revuelto('#7a4c2e'),
      delante:L('M49 51q3 1.5 6 0M65 51q3 1.5 6 0','#b98a6c',1.2)+taza(81,64)+taza(95,64)+R(77,82,34,6,'#b98d5a','rx="2"')+C(84,90,5,PIEL.a)}),
    cunado:()=>gente({top:'#e4606a',ancho:4,ropa:CUELLO('#fff')+C(60,92,1.4,'#fff'),boca:'lado',cejas:'alta',cc:'#5a3a26',pelo:PELO.corto('#5a3a26'),
      delante:R(43,18,15,8,'#111a22','rx="3.5"')+R(62,18,15,8,'#111a22','rx="3.5"')+L('M58 20.5h4','#111a22',1.8)+L('M46 20.5l4 0M65 20.5l4 0','#5cb8e6',1.5)+P('M88 60h18l-2.5 34h-13Z','#ffc53d')+E(97,60,9.8,4.5,'#fff')+C(92,57,3.5,'#fff')+C(101,57,3.5,'#fff')+C(89,84,5,PIEL.a)}),
    vecina:()=>gente({top:'#b07ad0',ropa:P('M50 74L60 92L70 74L78 78L62 101H58L42 78Z','#c99be3'),ojos:'lado',boca:'seria',cejas:'alta',cc:'#8d9aa3',pelo:PELO.raya('#b9c4cb')+rep(5,i=>{const a=(-150+i*30)*Math.PI/180;return `<g transform="translate(${60+22*Math.cos(a)} ${36+23*Math.sin(a)}) rotate(${-60+i*30})">${R(-6.5,-4,13,8,i%2?'#ff7ab0':'#5cb8e6','rx="3"')}${R(-2.5,-4,1.2,8,'#fff','opacity=".6"')}${R(1.5,-4,1.2,8,'#fff','opacity=".6"')}</g>`}),
      delante:GAFAS('#8f2ee6',6.5)+R(93,-2,30,106,'#7a4a2c')+R(93,-2,3,106,'#5c3620')+R(101,10,14,30,'#6a3f25','rx="1.5"')+R(101,50,14,40,'#6a3f25','rx="1.5"')+C(98,60,2.6,'#ffc53d')+L('M94 72q-9 6-18 1','#c9d4dc',1.8,'stroke-dasharray="1.5 3"')}),
    repartidor:()=>gente({top:'#1d3a49',detras:'<g class="tras">'+R(14,24,92,80,'#ff7a00','rx="7"')+R(14,24,92,9,'#d95f00','rx="4"')+R(18,40,84,3,'#fff','opacity=".55"')+'</g>',ropa:P('M13 101q0-9 5-14l12-6v20ZM107 101q0-9-5-14l-12-6v20Z','#16303d')+R(30,88,60,4,'#e8f27a')+L('M60 76v26','#0f212e',1.5),boca:'n',cejas:'n',pelo:P('M38 42C34 12 86 12 82 42L79 36H41Z','#eef3f6')+P('M56 13.5h8V36h-8Z','#ff7a00')+R(38,34,44,4.5,'#c9d4dc','rx="2"')+L('M42 38q1 24 18 32q17-8 18-32','#33495a',1.5)}),
    opositor:()=>gente({s:'b',top:'#3f6b55',ropa:CUELLO('#e8eef2'),ojos:'sueno',boca:'seria',cejas:'pena',cc:'#20262c',pelo:PELO.recto('#262d34'),
      delante:GAFAS('#20262c',7)+R(20,80,80,8,'#c22433','rx="1.5"')+R(25,81.5,2.5,5,'#ffd34d')+R(26,88,72,7,'#1475e1','rx="1.5"')+R(88,89.5,2.5,4,'#fff')+R(17,95,84,8,'#8f2ee6','rx="1.5"')+R(88,58,12,22,'#00a301','rx="2"')+R(88,64,12,5,'#e8f27a')+R(89.5,56,9,2.5,'#c9d4dc')}),
    autonoma:()=>gente({s:'c',top:'#ffb23d',detras:P('M76 24C96 20 100 48 92 70C88 76 82 72 84 66C88 50 86 40 74 34Z','#2a1c16'),ropa:P('M50 74q10 12 20 0l4 2q-14 18-28 0Z','#ffd08a'),cejas:'firmes',cc:'#2a1c16',boca:'lado',pelo:PELO.gomina('#33221a'),
      delante:P('M27 74h66q3 0 3 3v24H24V77q0-3 3-3Z','#8ea4b6')+R(27,77,66,24,'#6d8495')+C(60,88,4.5,'#c9d4dc')+`<g transform="rotate(8 98 74)">${R(90,58,18,24,'#fff')}${R(93,62,12,1.5,'#8ea4b6')}${R(93,66,12,1.5,'#8ea4b6')}${R(93,72,8,3.5,'#fe2247')}</g>`}),
    jubilado:()=>gente({top:'#6b7a66',ropa:CUELLO('#dfe7ed')+L('M60 86v16','#4d5a49',2),boca:'nada',cejas:'firmes',cc:'#dfe5e9',barba:'',pelo:PELO.calva('#dfe5e9')+BIGOTE('#e9eef1')+P('M36 31C38 14 64 8 82 20C90 25 88 32 82 32C68 26 50 26 36 31Z','#22394a')+L('M66 13l3-5','#22394a',2.5),
      delante:L('M46 52l-3 1.5M46 55l-2.5 2M74 52l3 1.5M74 55l2.5 2','#000',1,'opacity=".25"')+R(6,82,108,9,'#fff')+rep(7,i=>P(`M${8+i*16} 91l6-9h7l-6 9Z`,'#fe2247'))+R(14,82,4,20,'#c9d4dc')+R(102,82,4,20,'#c9d4dc')}),
    camarero:()=>gente({s:'b',top:'#1b242b',ropa:P('M50 73L60 101L70 73L76 77L66 101H54L44 77Z','#fff')+PAJARITA('#fe2247'),boca:'n',cejas:'alta',cc:'#1a1f24',pelo:PELO.gomina('#1f252b')+BIGOTE('#1f252b').replace('<path','<path transform="translate(24 22) scale(.6)"'),
      delante:L('M10 100Q8 78 22 66','#1b242b',9)+C(22,64,5,PIEL.b)+E(23,57,20,3.5,'#c9d4dc')+E(23,56,20,2.5,'#eef3f6')+P('M12 45h12v6q0 4-6 4t-6-4Z','#fff')+L('M24 47q5 0 2.5 5','#fff',1.5)+P('M30 40h7l-1.2 15h-4.6Z','#5cb8e6','opacity=".85"')+L('M16 42q-2-3 0-5M20 42q-2-3 0-5','#fff',1.2,'opacity=".6"')}),
    teleoperadora:()=>gente({s:'b',top:'#1475e1',detras:rep(9,i=>{const a=(-200+i*27.5)*Math.PI/180;return C(60+27*Math.cos(a),42+26*Math.sin(a),11,'#4a2c1c')}),ropa:P('M50 74q10 10 20 0l5 3q-15 17-30 0Z','#5fa9ff'),boca:'risa',cc:'#4a2c1c',pelo:rep(5,i=>C(43+i*8.5,24-(i===2?3:i%2?2:0),7.5,'#5a3724')),
      delante:L('M39 44C36 8 84 8 81 44','#e8eef2',3)+R(35,40,8,14,'#22303a','rx="3.5"')+R(77,40,8,14,'#22303a','rx="3.5"')+L('M39 54q2 12 13 10','#22303a',2)+C(53,64,2.6,'#ff7a00')}),
    primo:()=>gente({top:'#2c3e4a',ropa:P('M44 77q16 16 32 0l5 3q-21 24-42 0Z','#3d5566')+L('M54 88v10M66 88v10','#e8eef2',1.6),boca:'lado',cejas:'alta',cc:'#5a3a26',barba:P('M54 64q6 9 12 0q-1 8-6 8t-6-8Z','#5a3a26'),pelo:P('M39 38C36 12 84 12 81 38Q60 29 39 38Z','#8f2ee6')+R(47,31,26,5,'#6d1fc0','rx="2.5"')+P('M52 34q8-7 16 0Z',PIEL.a),
      delante:`<g transform="rotate(-9 96 74)">${R(83,52,25,42,'#0f1a22','rx="3.5"')}${R(85.5,55.5,20,34,'#fff','rx="1"')}${L('M88 62l4 5l3-3l4 9l3-2l2.5 13','#fe2247',2)}</g>`+C(84,84,5,PIEL.a)}),
    manitas:()=>gente({s:'b',top:'#d8a23a',ancho:2,ropa:P('M38 101V80l7-2v9q15 6 30 0v-9l7 2v21Z','#1f63b0')+C(45,87,2,'#ffd34d')+C(75,87,2,'#ffd34d')+R(52,91,16,10,'#18508f','rx="1.5"'),boca:'nada',cc:'#4a2f1e',pelo:BIGOTE('#4a2f1e')+P('M38 38C36 12 84 12 82 38Z','#c22433')+P('M38 38q28-10 56-1q2 5-5 5Q62 32 38 40Z','#9c1a28')+T(60,31,9,'24H','#fff'),
      delante:L('M100 98L94 62','#a9743f',4.5)+P('M82 54q12-8 25 0l-2 9l-8-2l-4 2l-10-1Z','#9fb2bf')+`<circle cx="20" cy="84" r="9" fill="none" stroke="#a9b7c1" stroke-width="7"/><circle cx="20" cy="84" r="5.5" fill="none" stroke="#7a4a2c" stroke-width="1.5"/>`}),
    gestora:()=>gente({s:'d',top:'#5b3f73',detras:C(60,9,9.5,'#3a3f45'),ropa:SOLAPAS('#6d4c89','#f2ecdf')+C(60,90,1.3,'#5b3f73'),boca:'seria',cejas:'alta',cc:'#3a3f45',pelo:PELO.gomina('#454b52')+L('M47 20q-3 6-3 14','#8d959c',2),
      delante:P('M43 42l14-1l1.5 4q0 6-7 6t-7.5-5ZM77 42l-14-1l-1.5 4q0 6 7 6t7.5-5Z','#fff','fill-opacity=".2" stroke="#fe2247" stroke-width="2"')+L('M58.5 44h3','#fe2247',1.8)+R(78,86,34,16,'#fff')+R(81,90,20,1.5,'#9fb2bf')+R(81,94,14,1.5,'#9fb2bf')+C(95,58,6,'#a9743f')+R(92.5,62,5,11,'#8c5d30')+P('M85 73h20v9H85Z','#a9743f')+R(84,82,22,3.5,'#fe2247')}),
    crupier:()=>gente({s:'d',top:'#e8eef2',ropa:P('M36 101V79l12-3l12 25l12-25l12 3v22Z','#1b242b')+PAJARITA('#ff7a00'),boca:'n',cc:'#20262c',pelo:PELO.corto('#20262c')+L('M48 20q11-6 23-1','#fff',1.3,'opacity=".3"')+P('M38 33Q60 24 82 33L96 44Q60 31 24 44Z','#19c43a','opacity=".72"')+L('M38.5 32.5Q60 23.5 81.5 32.5','#0c5c14',3.6),
      delante:carta(86,92,-20,'A','#e9113c')+carta(94,92,2,'K','#1a2c38')+carta(102,94,24,'7','#e9113c')+C(94,94,6,PIEL.d)}),
    influencer:()=>gente({s:'c',top:'#ff5c9d',detras:`<circle cx="60" cy="42" r="40" fill="none" stroke="#fff" stroke-width="7"/><circle cx="60" cy="42" r="40" fill="none" stroke="#ffe3f0" stroke-width="2.5"/>`+LARGO('#e7b04a'),ropa:P('M50 74q10 16 20 0l3 1q-13 24-26 0Z',PIEL.c)+C(60,87,2.4,'#ffd34d'),boca:'risa',cejas:'alta',cc:'#8a5a24',pelo:PELO.raya('#f0bd58'),
      delante:L('M49 42.5l-3-2M50.5 41.5l-1.5-3M71 42.5l3-2M69.5 41.5l1.5-3',TINTA,1.3)+C(99,84,6,PIEL.c)+L('M96 82L91 64M101 81L104 63',PIEL.c,4.6)+C(23,24,8,'#fe2247')+P('M23 28.5l-4.5-4.5a2.7 2.7 0 0 1 4.5-3a2.7 2.7 0 0 1 4.5 3Z','#fff')}),
    portero:()=>gente({top:'#11181d',ancho:11,ropa:SOLAPAS('#1d272e','#fff')+CORBATA('#2b3840'),ojos:'nada',boca:'seria',cejas:'firmes',cc:'#4a3323',barba:BARBA('#4a3323')+BOCA.seria,pelo:E(54,29,6,2.2,'#fff','opacity=".35"'),
      delante:R(43.5,41,15,9.5,'#0b1116','rx="3"')+R(61.5,41,15,9.5,'#0b1116','rx="3"')+L('M58 43.5h4M43.5 43.5l-3-1M76.5 43.5l3-1','#0b1116',2)+L('M46 44l4 0M64 44l4 0','#5b7486',1.6)+L('M80 50q5 4 2 8t2 8t-3 7','#dfe7ed',1.7)+P('M4 101Q24 84 52 92L90 94Q100 98 96 101Z','#1a242b')+C(88,95,5.5,PIEL.a)}),
    vidente:()=>gente({top:'#5a1fa0',detras:LARGO('#d9772e'),ropa:P('M36 80q24 22 48 0l8 4v17H28V84Z','#7b35c9')+rep(7,i=>C(36+i*8,88+Math.sin(i/6*Math.PI)*9,1.8,'#ffd34d')),ojos:'n',boca:'labios',cejas:'alta',cc:'#a9531c',pelo:PELO.raya('#e98a3c')+P('M37 36C38 10 82 10 83 36Q60 22 37 36Z','#8f2ee6')+P('M60 14l5 6l-5 7l-5-7Z','#5ce1ff'),
      delante:L('M41 53v3M79 53v3','#ffd34d',1.5)+`<circle cx="41" cy="60" r="4" fill="none" stroke="#ffd34d" stroke-width="2"/><circle cx="79" cy="60" r="4" fill="none" stroke="#ffd34d" stroke-width="2"/>`+E(60,86,30,14,'#5ce1ff','opacity=".25"')+C(60,88,15,'#a9ecff')+C(60,88,15,'#1475e1','opacity=".45"')+E(54,82,4.5,3,'#fff','opacity=".8"')+C(56,90,4,'#fe2247')+C(65,88,4,'#0e171e')}),
    casero:()=>gente({top:'#dfe7ed',ancho:4,ropa:CUELLO('#fff')+R(38,78,5,24,'#b3262f')+R(77,78,5,24,'#b3262f'),boca:'nada',cejas:'firmes',cc:'#77828a',pelo:PELO.calva('#8d979e')+BIGOTE('#77828a'),
      delante:C(88,82,6,PIEL.a)+`<circle cx="92" cy="72" r="8" fill="none" stroke="#ffd34d" stroke-width="2.6"/>`+[[-30,'#ffc53d'],[5,'#c9d4dc'],[38,'#ff9d2e']].map(([a,c])=>`<g transform="rotate(${a} 92 72) translate(92 80)">${C(0,3,4,c)}${R(-1.5,5,3,15,c)}${R(1,13,4,2.2,c)}${R(1,17,3,2.2,c)}</g>`).join('')}),
    guru:()=>gente({top:'#22303a',detras:P('M8 92L40 66L58 76L98 28','none','stroke="#5dff9b" stroke-width="5" stroke-linejoin="round" opacity=".85"')+P('M104 18l-3 20l-17-13Z','#5dff9b','opacity=".95"'),ropa:SOLAPAS('#2f4350','#fff')+P('M54 74l6 9l6-9Z',PIEL.a),boca:'risa',cejas:'alta',cc:'#3a2a1e',pelo:PELO.gomina('#3a2a1e'),
      delante:L('M80 48q-2 13-15 14','#111a22',2)+C(64.5,62,2.5,'#111a22')+R(77,42,5,10,'#111a22','rx="2.5"')+L('M20 101L24 74','#22303a',10)+C(25,68,6,PIEL.a)+L('M25 66V52',PIEL.a,4.6)}),
    inmobiliaria:()=>gente({s:'b',top:'#c22433',ropa:SOLAPAS('#d93344','#fff'),boca:'risa',cc:'#5c3a24',pelo:PELO.bob('#6b4128'),
      delante:L('M41 58v4M79 58v4','#ffd34d',2.2)+`<g transform="rotate(-7 92 74)">${R(70,58,46,32,'#ff8412','rx="2.5"')}${T(93,70,9,'SE VENDE','#1b0f04')}${R(73.5,74,39,12,'#fff','rx="1"')}${T(93,83.5,8.5,'COQUETO','#14232e')}</g>`+C(74,92,5.5,PIEL.b)}),
    obras:()=>gente({top:'#4b5a66',ancho:5,ropa:P('M30 101V81l12-4l10 24ZM90 101V81l-12-4l-10 24Z','#ff8a00')+R(30,90,17,4,'#f3ffb0')+R(73,90,17,4,'#f3ffb0'),boca:'nada',cejas:'n',cc:'#5a4030',barba:BARBA('#c79a78').replace('fill=','opacity=".55" fill='),pelo:BIGOTE('#5a4030')+P('M36 36C36 8 84 8 84 36Z','#ffc53d')+R(31,33,58,6,'#e6a91f','rx="3"')+R(56,11,8,23,'#e6a91f','rx="2"'),
      delante:`<g transform="rotate(24 24 76)">${R(16,52,15,52,'#eaf4fb','rx="2"')}${R(16,52,15,5,'#5cb8e6')}${R(16,70,15,3,'#fe2247')}${L('M19 80h9M19 85h9M19 90h6','#5cb8e6',1.3)}</g>`+C(28,88,5.5,PIEL.a)}),
    jefa:()=>gente({s:'d',top:'#0e151a',ancho:2,detras:rep(4,i=>{const x=[1,1,89,89][i],y=[6,34,6,34][i];return R(x,y,30,23,'#16222b','rx="2"')+R(x+2,y+2,26,19,'#0d3b46')+[L(`M${x+4} ${y+16}q8-9 13-4t9-6`,'#5ce1ff',1.3),C(x+15,y+11,5.5,'none','stroke="#5ce1ff" stroke-width="1.3"'),R(x+6,y+6,6,11,'#5ce1ff','opacity=".6"')+R(x+15,y+9,6,8,'#fe2247','opacity=".8"'),L(`M${x+4} ${y+7}h18M${x+4} ${y+11}h12M${x+4} ${y+15}h15`,'#5ce1ff',1.3)][i]}),ropa:SOLAPAS('#1b252c','#8f2ee6')+C(43,88,2.6,'#ffd34d'),ojos:'lado',boca:'labios',cejas:'alta',cc:'#14100e',pelo:PELO.bob('#1a1512')+L('M46 24q10-9 24-5','#fff',1.4,'opacity=".3"')}),
    rentista:()=>gente({s:'d',top:'#f3e3c4',detras:C(80,14,10,'#2a1c16'),ropa:P('M50 74L60 96L70 74L82 78L64 101H56L38 78Z','#ff9d2e')+P('M53 74l7 14l7-14Z',PIEL.d),ojos:'cerrados',boca:'n',cejas:'n',cc:'#2a1c16',pelo:PELO.raya('#33221a')+P('M40 27q20-9 40 0q3 9-6 10q-9 1-14-4q-5 5-14 4q-9-1-6-10Z','#8f2ee6')+L('M47 32q3 2 6 0M67 32q3 2 6 0','#fff',1.4),
      delante:P('M86 56h22L97 72Z','#ff6fa8','opacity=".95"')+L('M97 72v18M90 91h14','#eaf4fb',2)+L('M99 64L109 46','#fff',1.5)+P('M101 48q4-9 15-5q0 7-8 8Z','#5ce1ff')+C(91,56,3.5,'#ffb700')+C(95,84,5.5,PIEL.d)}),
    banca:()=>gente({s:'#f2b233',top:'#10161a',ancho:4,ropa:SOLAPAS('#1b242b','#fff')+rep(5,i=>L(`M${22+i*5} ${84-i*1.5}v18`,'#fff',.6,'opacity=".25"')+L(`M${98-i*5} ${84-i*1.5}v18`,'#fff',.6,'opacity=".25"'))+CORBATA(FIRE),ojos:'brasa',boca:'lado',cejas:'firmes',cc:'#8a5200',pelo:P('M44 24Q60 18 76 24L74 -4H46Z','#141b20')+R(44.5,14,31,7,'#ff5a00')+E(60,25,29,5,'#141b20'),
      delante:L('M44 34q1 12 0 20','#fff',1.6,'opacity=".4"')+[[88,0],[88,1],[88,2],[88,3],[102,0],[102,1]].map(([x,i])=>E(x,97-i*5,9,3.6,['#fe2247','#1475e1','#00a301','#ffb700'][(i+(x>90?2:0))%4])+E(x,95.8-i*5,9,3.3,'#fff','opacity=".25"')).join('')}),
    joseador:()=>gente({s:'b',top:'#111113',ancho:6,ropa:'',ojos:'brasa',boca:'lado',cejas:'firmes',cc:'#20140c',
      detras:'<g class="tras">'+P('M60 -12C72 6 92 4 96 26C108 30 112 52 104 70C112 78 110 92 104 101H16C8 92 8 78 16 70C8 52 12 30 24 26C28 6 48 6 60 -12Z','url(#a-fuego)')+P('M60 4C68 16 84 18 87 34C97 42 98 58 92 72C98 82 96 94 92 101H28C24 94 22 82 28 72C22 58 23 42 33 34C36 18 52 16 60 4Z','#ffd34d','opacity=".75"')+'</g>',
      pelo:P('M60 5C84 4 94 24 91 46C89 64 84 74 73 81L66 72C75 66 79 58 79.5 46C80 28 72 21 60 21S40 28 40.5 46C41 58 45 66 54 72L47 81C36 74 31 64 29 46C26 24 36 4 60 5Z','#1a1a1d')+P('M60 5C84 4 94 24 91 46C89 64 84 74 73 81L70 77.5C82 68 86 54 85 40C83 22 74 13 60 13Z','#000','opacity=".28"')+
        P('M41 39C42 26 50 21 60 21S78 26 79 39Q60 30 41 39Z','#000','opacity=".5"')+L('M54 72C45 66 41 58 40.5 46C40 28 48 21 60 21S80 28 79.5 46C79 58 75 66 66 72','#ff8a00',1.8)+L('M36 26q6-12 18-15M33 44q0 14 7 24','#fff',1.2,'opacity=".16"')+L('M50 78v14M70 78v14','#e8eef2',2)+C(50,93,1.5,'#c9d4dc')+C(70,93,1.5,'#c9d4dc')+'<path id="jos-cap" d="M38 19Q60 2 82 19" fill="none"/><text font-size="2.6" font-family="\'Old English Text MT\',\'UnifrakturMaguntia\',Luminari,\'Apple Chancery\',Georgia,serif" font-weight="700" fill="#fff" letter-spacing=".1"><textPath href="#jos-cap" startOffset="50%" text-anchor="middle">F*CK YOU</textPath></text>',
      delante:L('M60 74V101','#9aa4ab',2.2)+rep(9,i=>L(`M58.6 ${77+i*2.7}h2.8`,'#d7dde1',.9))+R(58.2,79,3.6,5,'#d7dde1','rx=".8"')+[[8,1],[112,-1]].map(([x,k])=>`<g transform="translate(${x} 0) scale(${k} 1)">`+P('M2 101C2 94 4 89 8 86C6 91 7 96 10 101Z','#fff')+L('M5 101C5 95 7 90 11 87M9 92q5-1 6 3q-4 1-6-3ZM7 97q5-2 7 2q-4 2-7-2Z','#fff',1.1,'fill="none"')+C(11,87,1.6,'#fff')+'</g>').join('')+P('M44 101V97q16-4 32 0v4','none','stroke="#2a2a2e" stroke-width="1"')})
  };
  const rayos=(c,o)=>rep(12,i=>{const a=i*Math.PI/6,b=a+.24,q=(t)=>`${(60+130*Math.cos(t)).toFixed(1)} ${(50+130*Math.sin(t)).toFixed(1)}`;return P(`M60 50L${q(a)}L${q(b)}Z`,c,`opacity="${o}"`)});
  const FONDO={
    c:()=>R(0,0,120,100,'url(#a-fc)')+rep(9,i=>P(`M${-20+i*18} 100L${20+i*18} 0h6L${-14+i*18} 100Z`,'#fff','opacity=".045"')),
    r:()=>R(0,0,120,100,'url(#a-fr)')+rep(35,i=>C(8+(i%7)*17.5+((i/7|0)%2)*8,10+(i/7|0)*19,1.8,'#fff','opacity=".16"')),
    e:()=>R(0,0,120,100,'url(#a-fe)')+rayos('#fff',.1),
    l:()=>R(0,0,120,100,'url(#a-fl)')+rayos('#fff',.26),
    m:()=>R(0,0,120,100,'#140602')+C(60,50,74,'url(#a-fm)')+rayos('#ffb700',.12)};
  // retrato para la carta (caja completa) o para un avatar redondo (solo la cara)
  function retrato(id,r,cerca){return `<svg viewBox="${cerca?'27 9 66 66':'0 0 120 100'}" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><g class="fondo">${FONDO[r]()}</g><g class="quien">${cerca?GENTE[id]().replace(/<text[^>]*><textPath href="#jos-cap"[\s\S]*?<\/text>/,''):GENTE[id]()}</g></svg>`} // en el avatar redondo no cabe el texto de la capucha

  /* ================= SOBRES =================
     Un sobre de los de carta, con su solapa. Las piezas van sueltas para poder abrirlo. */
  const ENCHUFE=(c)=>`<g fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"><path d="M-3.5-8v4M3.5-8v4"/><path d="M-6-4H6V0q0 5-6 5t-6-5Z" fill="${c}"/><path d="M0 5v4"/></g>`;
  const SOBRES={
    barrio:{papel:'#cfa872',solapa:'#bd935b',dentro:'#7d5d35',borde:'#9c7644',tinta:'#4a3115',
      sello:`<g transform="rotate(-6)">${R(-17,-7,34,14,'#e9e0c8','opacity=".88"')}${R(-17,-7,34,2,'#fff','opacity=".4"')}</g>`,
      extra:`<g transform="translate(80 96) rotate(8)">${R(-10,-12,20,24,'#f4efe2')}${R(-8,-10,16,20,'#5cb8e6')}${C(0,-1,5,'#ffd34d')}${T(0,9,5,'0,90','#fff')}</g>`+L('M60 88q6-5 12 0t12 0M60 93q6-5 12 0t12 0','#4a3115',1.2,'opacity=".5"')},
    enchufe:{papel:'#2b83ec',solapa:'#1a6bd0',dentro:'#0b3570',borde:'#0f4fa3',tinta:'#fff',
      sello:C(0,0,13,FIRE)+C(0,0,10,'none','stroke="#fff" stroke-width=".8" opacity=".5"')+`<g transform="scale(.85)">${ENCHUFE('#fff')}</g>`,
      extra:`<g transform="translate(74 104) rotate(-9)" opacity=".9">${R(-19,-7,38,14,'none','rx="2" stroke="#fff" stroke-width="1.6"')}${T(0,3,7.6,'URGENTE','#fff')}</g>`},
    enb:{papel:'#1b1f24',solapa:'#282e35',dentro:'#07090b',borde:'#ff7a00',tinta:'#ffb700',filo:'#ff7a00',
      sello:C(0,0,14,FIRE)+C(0,0,11,'none','stroke="#fff" stroke-width=".9" opacity=".55"')+T(0,6,17,'B','#fff'),extra:'',
      detras:[[-13,-4,'#3f9a5f'],[9,-7,'#52b374'],[16,-2,'#378a54']].map(([a,y,c])=>`<g transform="rotate(${a} 50 70) translate(0 ${y})">${R(20,-6,60,40,c)}${R(23,-3,54,34,'none','stroke="#d9f5e2" stroke-width="1"')}${C(50,12,8,'#d9f5e2','opacity=".7"')}</g>`).join('')}
  };
  function sobre(id,nombre,cuantas){const o=SOBRES[id],s=(c,h)=>`<svg class="${c}" viewBox="0 0 100 140" aria-hidden="true">${h}</svg>`;
    return `<span class="env env-${id}">${o.detras?s('e-bil',o.detras):''}${s('e-bk',P('M4 3H96Q100 3 100 7V136Q100 140 96 140H4Q0 140 0 136V7Q0 3 4 3Z',o.dentro))}<span class="e-in"></span>${
      s('e-fr',P('M0 6L45 61Q50 66 55 61L100 6V136Q100 140 96 140H4Q0 140 0 136Z',o.papel)+(o.filo?P('M.7 6V136Q.7 139.3 4 139.3H96Q99.3 139.3 99.3 136V6','none',`stroke="${o.filo}" stroke-width="1.2" opacity=".6"`):'')+L('M3 137L42 88M97 137L58 88',o.filo||'#000',1,'opacity=".16"')+L('M1 7L45 61Q50 66 55 61L99 7',o.borde,1.2)+o.extra+T(50,128,nombre.length>16?8.2:9,nombre,o.tinta)+T(50,136,5.6,cuantas+' cartas',o.tinta,'opacity=".75"'))}${
      s('e-fl',P('M4 3H96Q100 3 100 6L55 62Q50 67 45 62L0 6Q0 3 4 3Z',o.solapa)+L('M1 7L45 62Q50 67 55 62L99 7',o.borde,1.4))}${
      s('e-sl',`<g transform="translate(50 60)">${o.sello}</g>`)}</span>`}

  /* ================= LOGO DE BUCKME =================
     La b con rayas de velocidad, calcada del logo original y pintada con el naranja de la casa. */
  const LOGO_F='M124.1 85.4L108.6 167.2H77A40.85 40.85 0 0 0 77 248.9H94.1L75.8 346.3H42.2A40.8 40.8 0 0 0 42.2 427.9H73.8C80 465.6 90.4 491.9 109.5 522.2A41.2 41.2 0 0 0 123.7 602.2H286.7C410 602.2 530.5 496.5 557 378.3C564.2 346.1 565.4 311.7 558.9 279.2C547.6 222.3 506.4 168.7 453.4 144.2C422.5 129.9 389.2 124.8 355.3 125.6C320.1 126.4 286.4 135.4 254.1 148.7L268.3 70.6A59 59 0 0 0 210.3 1H68.2A42.2 42.2 0 0 0 68.2 85.4ZM410.2 294A41 41 0 0 0 416.3 376C405.1 403 393.1 420.6 370 438.7C355.2 450.4 337.7 459.5 319.2 463.3C250.4 477.5 205.1 430.7 218.3 362.3C219.6 355.6 222.3 348.9 224.9 342.6C246.1 292.5 303.7 255.8 358.6 265.4C379.5 269.1 398.8 278.6 410.2 294Z',LOGO_D='M145.8 95.4L128.1 189.8H77.2A17.65 17.65 0 0 0 77.2 225.1H168.6A17.35 17.35 0 0 1 168.6 259.8H115.8L94.9 368.9H42.2A17.7 17.7 0 0 0 42.2 404.3H128.7A17.25 17.25 0 0 1 128.7 438.8H99.5C110.9 484.1 125.1 512.7 161.2 543.3H123.7A17.6 17.6 0 0 0 123.7 578.5H293.8C313.8 578.5 334.7 573.7 353.5 567.3C418.5 544.9 474.3 498.4 508.1 438.5C522 413.8 532.5 387.2 536.7 359.1C540.7 332.4 540.8 305.1 534.7 278.7C529.3 255.8 518.6 233.8 504.1 215.3C461.3 160.8 399.9 141.9 332.4 150.5C291.3 155.7 257.8 171 222.1 190.9L244.9 66.9A35.3 35.3 0 0 0 210.3 25.3H67.6A18.05 18.05 0 0 0 67.6 61.4H162A17 17 0 0 1 162 95.4ZM444.1 317.2H408.2A17.7 17.7 0 0 0 408.2 352.6H479.8A17.15 17.15 0 0 1 479.8 386.9H436.8C431.6 398.5 426.2 409.9 418.9 420.5C396.1 453.5 358.6 479.5 318.9 486.7C237.1 501.4 178.2 439.2 195.1 358.3C206.3 304.8 250.1 262.2 301.4 246.2C352 230.5 414.4 245.4 437.8 296.9C440.7 303.5 442.3 310.2 444.1 317.2Z';
  const logo=(t='')=>`<svg viewBox="-4 -4 572 611" aria-hidden="true" ${t}><path fill-rule="evenodd" fill="#140a06" d="${LOGO_F}"/><path fill-rule="evenodd" fill="${FIRE}" d="${LOGO_D}"/></svg>`;

  /* ================= JOSEO: ZAPATILLAS =================
     Perfil de zapatilla mirando a la derecha, lienzo de 200×110 con el suelo en y=102. */
  const ZAPA=[
    {cuerpo:'#f2f5f7',talon:'#d5dde3',suela:'#e8eef2',goma:'#2b3840',puntera:'#dfe6eb',cordon:'#fff',
      deco:rep(4,i=>P(`M${64+i*15} 84L${92+i*13} 34h7.5L${72+i*15} 84Z`,i===3?'#ff7a00':'#14232e'))},
    {cuerpo:'#c22433',talon:'#14232e',suela:'#f2f5f7',goma:'#14232e',puntera:'#14232e',cordon:'#f2f5f7',alta:1,
      deco:P('M78 70c-6-10 4-14 1-24c8 5 12 13 9 20c4-2 5-6 5-9c5 7 3 15-4 18Z',FIRE)+T(44,95.5,8,'AIR','#c22433','letter-spacing="1"')},
    {cuerpo:'#cdbb9b',talon:'#b7a37f',suela:'#efe4cd',goma:'#a8957a',puntera:'#bfad8c',cordon:'#efe4cd',gorda:1,
      deco:L('M30 60Q70 50 110 58T186 70','#8d7a5c',5)+rep(9,i=>L(`M${40+i*15} 88v10`,'#d9ccb3',1.6))+`<ellipse cx="104" cy="14" rx="26" ry="6" fill="none" stroke="#ffd34d" stroke-width="3.2" opacity=".95"/>`}];
  function zapa(m,t=''){const z=ZAPA[m],hi=z.alta?12:0,g=z.gorda?5:0;
    const arriba=z.alta?'M18 82C12 60 14 34 22 16C26 10 36 10 42 14C52 24 62 28 74 26L90 22C94 18 100 18 104 24L128 54'
      :'M18 82C14 64 16 46 24 34C28 28 36 28 40 34C48 46 60 50 74 44L88 30C92 26 98 26 102 30L128 56';
    return `<svg viewBox="0 0 200 110" aria-hidden="true" ${t}>${E(102,104,88,4.5,'#000','opacity=".35"')}
      ${P(arriba+'C146 64 172 66 186 78Q192 82 190 84H18Z',z.cuerpo)}
      ${P(z.alta?'M18 82C12 60 14 34 22 16C25 12 29 11 33 12C26 34 26 60 34 82Z':'M18 82C14 64 16 46 24 34C26 31 30 30 33 31C28 46 28 66 34 82Z',z.talon)}
      ${P('M150 66C168 68 186 74 190 84H148Q143 75 150 66Z',z.puntera)}${z.deco}
      ${z.alta?L('M24 44Q50 52 70 40','#14232e',5)+C(26,44,3,'#c9d4dc'):''}
      ${rep(4,i=>{const x=96+i*8.5,y=(z.alta?28:34)+i*7;return L(`M${x-5} ${y+5}L${x+6} ${y-4}`,z.cordon,2.6)+C(x+7,y-5,1.4,'#14232e')})}
      ${P(`M16 ${82-g}C14 ${90} 15 ${98} 22 100H176C186 100 192 94 192 ${88-g}L190 ${84-g}Z`,z.suela)}
      ${P('M18 96Q20 100 23 100H176Q184 100 189 95Z',z.goma)}${z.gorda?'':L('M24 90H186','#000',.8,'opacity=".15"')}</svg>`}
  // caja de zapatos, con el nombre del modelo en la etiqueta
  const CAJA=[['#1f63b0','#174f8e'],['#c22433','#9a1b28'],['#a9845a','#8c6c47']];
  function caja(m,nombre,t=''){const[c,o]=CAJA[m];return `<svg viewBox="0 0 120 56" aria-hidden="true" ${t}>${R(5,14,110,40,c,'rx="2"')}${R(5,14,110,6,o)}${R(1,6,118,11,o,'rx="2"')}${R(1,6,118,3,'#fff','opacity=".14" rx="1"')}${R(34,26,52,18,'#f2f5f7','rx="1.5"')}${T(60,38.5,nombre.length>11?6.4:7.4,nombre.toUpperCase(),'#14232e')}</svg>`}

  /* ================= JOSEO: RAP ================= */
  /* sala de rap, 640×260: el micro en el centro (lo único que se ve entero en el móvil) y los extras a los lados.
     Cambia con el nivel: 1 el cuarto (hueveras, micro de mano con cinta, lámpara de lava), 2 un micro de verdad (espuma, monitores, vinilos),
     3 el estudio (ON AIR, consola, altavoces de suelo, disco de platino). Se mueve con CSS (clases es-*); al grabar, todo va al compás. */
  function estudio(n,graba,t=''){
    const d=i=>`style="animation-delay:${i}s"`;
    // pared
    let pared=R(0,0,640,214,n<2?'#1b2c38':n<3?'#172836':'#101d27');
    if(n<2)pared+=rep(8,f=>rep(22,c=>{const x=4+c*29+(f%2)*8,y=6+f*25;return R(x,y,25,21,'#b9a688','rx="3" opacity=".88"')+rep(2,i=>rep(2,j=>E(x+6.5+i*12,y+5.5+j*10,4.2,3.4,'#9c8b6e')))}));
    else if(n<3)pared+=rep(7,f=>rep(17,c=>P(`M${c*38} ${f*31}h36l-18 28Z`,(c+f)%2?'#22384a':'#1c3042')+P(`M${c*38} ${f*31+29}h36l-18-27Z`,(c+f)%2?'#1a2d3c':'#20354a')));
    else pared+=rep(40,i=>R(i*16+2,0,12,214,i%2?'#16293a':'#13243a'))+R(0,0,640,6,'#0b151c')+R(0,6,640,3,'#ff7a00','class="es-led" opacity=".8"');
    // luz cálida detrás del micro
    const glow=`<radialGradient id="es-g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${n>2?'#ff7a00':'#ffb24d'}" stop-opacity=".55"/><stop offset="1" stop-color="#ff7a00" stop-opacity="0"/></radialGradient>`+C(320,112,128,'url(#es-g)','class="es-glow"');
    // ventana con la ciudad
    const vx=n>2?452:480,ventana=R(vx,26,104,84,'#0a1620','rx="3"')+C(vx+82,44,9,'#e9f1f6','opacity=".8"')+rep(6,i=>{const h=[38,58,30,50,42,26][i];return R(vx+4+i*17,110-h,15,h,'#142a38')})+
      rep(10,i=>R(vx+8+(i*31)%92,62+(i*17)%40,3,3.5,'#ffb24d',`class="es-tw" ${d(-(i*.7)%3)}`))+R(vx,26,104,84,'none','rx="3" stroke="#3d5566" stroke-width="4"')+L(`M${vx+52} 26v84M${vx} 68h104`,'#3d5566',3);
    // lado izquierdo según el nivel
    let izq='';
    if(n<2)izq=L('M0 14Q160 50 320 14Q480 50 640 14','#0b151c',1.5)+rep(15,i=>{const x=12+i*44,y=14+18*Math.sin(Math.PI*(x%320)/320);return C(x,y+4,4.5,['#ffb700','#fe2247','#5ce1ff','#5dff9b'][i%4],`class="es-tw" ${d(-(i*.37)%2)}`)})+
      R(108,40,62,84,'#ff7a00','rx="2"')+R(112,44,54,76,'#14232e')+P('M139 112c-14-8-16-22-4-36c0 8 4 12 8 12c-4-10 0-18 6-26c6 14 14 22 10 36c-2 8-8 14-20 14Z',FIRE)+T(139,58,8,'JOSEO','#fff','letter-spacing="1"');
    else if(n<3)izq=R(70,58,150,6,'#5b3f2a')+rep(4,i=>`<g transform="translate(${88+i*34} 40)">${C(0,0,15,'#0b151c')}${C(0,0,5,['#fe2247','#ffb700','#3c97ff','#5dff9b'][i])}${C(0,0,1.5,'#0b151c')}</g>`)+
      R(96,84,90,60,'#0b151c','rx="4"')+T(141,120,18,'BARRIO','#ff7a00','class="es-neon"')+R(96,84,90,60,'none','rx="4" stroke="#2f4553" stroke-width="3"');
    else izq=`<g class="es-neon">${R(250,8,140,34,'#0b151c','rx="7"')}${T(320,33,19,'ON AIR',graba?'#fe2247':'#5a2a33','letter-spacing="4"')}${R(250,8,140,34,'none',`rx="7" stroke="${graba?'#fe2247':'#3a2229'}" stroke-width="2"`)}</g>`+
      R(112,40,70,70,'#2b3840','rx="3"')+R(116,44,62,62,'#0b151c')+C(147,75,24,'#d9e2e8')+rep(4,i=>C(147,75,22-i*4,'none','stroke="#aab8c2" stroke-width=".8"'))+C(147,75,7,'#ff7a00')+C(147,75,2,'#0b151c')+R(132,98,30,6,'#c9a227','rx="1"');
    // altavoces: monitores en la mesa (nivel 2) o de suelo (nivel 3)
    const cono=(x,y,r)=>C(x,y,r,'#2f4553')+`<g class="es-cono">${C(x,y,r*.72,'#1a2a35')}${C(x,y,r*.3,'#3d5566')}</g>`;
    let alt='';
    if(n===2)alt=rep(2,i=>{const x=i?470:146;return R(x,150,40,58,'#0b151c','rx="4"')+cono(x+20,165,8)+cono(x+20,190,13)});
    if(n>2)alt=rep(2,i=>{const x=i?566:28;return R(x,104,50,110,'#0b151c','rx="4"')+cono(x+25,126,10)+cono(x+25,164,19)+cono(x+25,198,8)});
    // el micro, en el centro: de mano con cinta americana (nivel 1), de condensador con antipop (nivel 2) o de radio dorado (nivel 3)
    const rejilla=(cx,cy,r,c)=>rep(9,f=>rep(9,k=>{const x=cx-r+r/4.5*(k+.5),y=cy-r+r/4.5*(f+.5);return (x-cx)**2+(y-cy)**2<(r*.86)**2?C(x,y,1.3,c):''}));
    let pie,micro;
    if(n<2){pie=E(320,204,30,5,'#0b151c')+L('M320 204V168M296 204l24-36l24 36','#3d5566',4);
      micro=P('M305 116h30l-6 58h-18Z','#2b3840')+R(303,110,34,9,'#7f97a7','rx="2"')+C(320,84,30,'#9fb2bf')+rejilla(320,84,30,'#55697a')+P('M296 74q8-18 26-20','none','stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5" class="es-brillo"')+
        `<g transform="rotate(-8 320 146)">${R(301,138,38,11,'#c9d4dc','rx="1"')}${T(320,146.5,7,'JOSEO','#3d5566')}</g>`+R(316,158,8,6,graba?'#fe2247':'#5a2a33','rx="1"')}
    else if(n<3){pie=L('M320 206V176','#3d5566',5)+E(320,206,28,5,'#0b151c');
      micro=E(320,120,40,11,'none','stroke="#2b3840" stroke-width="4"')+L('M282 120l12-18M358 120l-12-18M282 120l12 18M358 120l-12 18','#ff7a00',1.5)+
        R(296,42,48,118,'#c9d4dc','rx="24"')+R(296,42,48,62,'#9fb2bf','rx="24"')+rep(8,i=>R(300,52+i*6,40,2,'#55697a'))+R(296,104,48,5,'#7f97a7')+C(320,124,4,'#ffb700')+
        P('M302 50q6-6 14-7','none','stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6" class="es-brillo"')+E(320,120,40,11,'none','stroke="#3d5566" stroke-width="4" stroke-dasharray="64 200" stroke-dashoffset="-6"')+L('M320 160v16','#3d5566',6)+
        L('M234 206Q226 150 248 122','#3d5566',3)+C(258,96,26,'#0b151c','fill-opacity=".35" stroke="#7f97a7" stroke-width="3"')+rejilla(258,96,26,'#2f4553')}
    else{pie=L('M320 206V176','#c9a227',6)+E(320,206,30,6,'#0b151c')+C(320,104,62,'none',`class="es-anillo" stroke="${graba?'#ff7a00':'#2f4553'}" stroke-width="3"`);
      micro='<g transform="translate(0 8)">'+P('M282 96v40q0 10 10 10h56q10 0 10-10v-40','none','stroke="#c9a227" stroke-width="6"')+C(282,96,5,'#8a6d1a')+C(358,96,5,'#8a6d1a')+
        R(290,40,60,112,'#d4a537','rx="28"')+R(290,52,60,6,'#f2d478')+R(290,134,60,6,'#f2d478')+rep(9,i=>R(296+i*6,62,3,68,'#7a5a12','rx="1.5"'))+
        P('M296 52q4-8 14-10','none','stroke="#fff6d8" stroke-width="3" stroke-linecap="round" opacity=".7" class="es-brillo"')+L('M320 152v18','#c9a227',6)+T(320,48,6,'BM','#7a5a12')+'</g>'}
    // las ondas salen del micro hacia los dos lados
    const ondas=rep(3,i=>L(`M${270-i*13} ${78-i*8}q-11 ${20+i*8} 0 ${40+i*16}`,'#ff8a00',2.5,`class="es-ola" ${d(i*.227)}`)+L(`M${370+i*13} ${78-i*8}q11 ${20+i*8} 0 ${40+i*16}`,'#ff8a00',2.5,`class="es-ola der" ${d(i*.227)}`));
    const notas=rep(4,i=>T([228,412,248,394][i],[90,74,56,110][i],[16,13,12,15][i],i%2?'♫':'♪','#ffb700',`class="es-nota" ${d(-i*.68)}`));
    const centro=pie+`<g class="es-mic">${micro}</g>`;
    // mesa y lo que hay encima
    let mesa=R(0,206,640,54,'#0f1c25')+R(0,202,640,8,'#5b3f2a')+R(0,202,640,2,'#8a6040');
    const eq=(x,y,w,h,c,k)=>`<g class="es-eq">${rep(k,i=>R(x+i*(w/k),y-h,w/k-1.5,h,c,`${d(-((i*.29)%1).toFixed(2))}`))}</g>`;
    if(n<2)mesa+=`<g>${R(192,154,26,48,'#ff4d9d','rx="10" opacity=".35"')}${E(205,168,6,8,'#ff7a00','class="es-lava"')}${E(203,186,5,6,'#ff7a00','class="es-lava" '+d(-2.5))}${P('M188 202l6-10h22l6 10Z','#3d5566')}${P('M192 154l4-8h18l4 8Z','#3d5566')}</g>`+
      R(408,196,92,6,'#9fb2bf','rx="2"')+P('M414 196l6-46h76l6 46Z','#2b3840')+P('M420 190l5-36h66l5 36Z','#0b151c')+eq(428,182,56,22,graba?'#ff8a00':'#3c97ff',12);
    else if(n<3)mesa+=R(400,186,56,16,'#2b3840','rx="3"')+rep(3,i=>C(412+i*16,194,3,['#5dff9b','#ffb700','#fe2247'][i],`class="es-tw" ${d(-i*.4)}`))+
      R(516,196,82,6,'#9fb2bf','rx="2"')+P('M522 196l5-40h68l5 40Z','#2b3840')+P('M527 190l4-30h60l4 30Z','#0b151c')+eq(534,184,50,20,graba?'#ff8a00':'#3c97ff',10);
    else mesa+=P('M150 214l14-14h312l14 14Z','#2b3840')+R(150,214,340,30,'#1d2b36')+rep(14,i=>R(164+i*22,220,3,18,'#0b151c')+R(160+i*22,224+(i*7)%12,11,5,i%4?'#c9d4dc':'#ff7a00','rx="1"'))+
      R(418,170,80,28,'#0b151c','rx="2"')+eq(424,194,68,20,graba?'#ff8a00':'#5dff9b',12)+R(142,170,80,28,'#0b151c','rx="2"')+eq(148,194,68,20,graba?'#fe2247':'#3c97ff',12);
    const rec=n<3?`<g class="${graba?'parpadea':''}">${C(230,26,7,graba?'#fe2247':'#3a2229')}${graba?C(230,26,14,'#fe2247','opacity=".25"'):''}</g>`+T(230,48,8,'REC',graba?'#fe2247':'#51697a'):'';
    return `<svg viewBox="0 0 640 260" aria-hidden="true" preserveAspectRatio="xMidYMin slice" class="es${graba?' graba':''}" ${t}>${pared}${glow}${ventana}${izq}${rec}${alt}${centro}${ondas}${notas}${mesa}</svg>`}
  // portadas de los temas: seis dibujos, cada uno con su fondo
  const PORTADAS=[
    ()=>R(0,0,100,100,'url(#a-fl)')+C(50,62,26,'#fff3c4','opacity=".85"')+rep(6,i=>R(6+i*15,58-[18,32,24,40,20,30][i],13,60,'#14232e'))+rep(10,i=>R(9+(i%6)*15,40+(i%3)*8,3,3,'#ffd34d')),
    ()=>R(0,0,100,100,'#140602')+C(50,56,40,'url(#a-fm)')+P('M50 18c14 18 26 26 22 46c-2 12-12 20-22 20s-20-8-22-20c-2-12 6-18 10-24c0 8 4 12 8 12c-4-14 0-24 4-34Z',FIRE)+P('M50 52c6 6 10 12 8 20c-1 6-5 9-8 9s-8-3-8-9c0-6 4-10 8-20Z','#ffe08a'),
    ()=>R(0,0,100,100,'url(#a-fe)')+P('M18 66L24 34L38 50L50 26L62 50L76 34L82 66Z','#ffd34d')+R(18,66,64,10,'#ffb700','rx="2"')+C(50,26,4,'#fe2247')+C(24,34,3.4,'#5ce1ff')+C(76,34,3.4,'#5ce1ff'),
    ()=>R(0,0,100,100,'url(#a-fr)')+C(36,40,18,'none','stroke="#ffd34d" stroke-width="8"')+L('M50 52L80 82M68 70l8-8M74 76l7-7','#ffd34d',8),
    ()=>R(0,0,100,100,'#ff4d9d')+`<g transform="rotate(-12 50 50)">${R(24,24,52,52,'#fff','rx="10"')}${[[38,38],[62,38],[50,50],[38,62],[62,62]].map(([x,y])=>C(x,y,5,'#14232e')).join('')}</g>`,
    ()=>R(0,0,100,100,'#0b1822')+C(68,30,14,'#e9f1f6')+C(74,26,12,'#0b1822')+rep(12,i=>C((i*37)%96+2,(i*53)%50+4,1,'#fff','opacity=".6"'))+R(0,78,100,22,'url(#a-mar)')+L('M30 100q-4-26 6-48','#7a5b3d',4)+rep(5,i=>{const a=[-160,-120,-80,-40,-10][i]*Math.PI/180;return L(`M36 52q${Math.cos(a)*10} ${Math.sin(a)*12-5} ${Math.cos(a)*20} ${Math.sin(a)*8+5}`,'#2f8a5b',4)})];
  const portada=(i,t='')=>`<svg viewBox="0 0 100 100" aria-hidden="true" ${t}>${PORTADAS[((i%6)+6)%6]()}</svg>`;

  /* ================= JOSEO: PLANTACIÓN =================
     Una maceta bajo su lámpara, lienzo de 100×140 con la tierra en y=110. f: cuánto ha crecido · a: agua · c: calidad. */
  function hoja(x,y,l,giro,col){const w=l*.2;return `<g transform="translate(${x} ${y}) rotate(${giro})">${[-82,-56,-29,0,29,56,82].map((g,i)=>{const k=[.42,.66,.88,1,.88,.66,.42][i]*l;
    return `<path transform="rotate(${g})" d="M0 0C${w*.7} ${-k*.3} ${w*.7} ${-k*.72} 0 ${-k}C${-w*.7} ${-k*.72} ${-w*.7} ${-k*.3} 0 0Z" fill="${col}"/>`}).join('')}</g>`}
  function planta(f,a,c,t=''){const vacia=f===null,sed=!vacia&&a<=0,tierra=vacia?'#6b4f36':a>.5?'#3a2618':a>.2?'#4e3624':'#7a5b3d';
    const col=sed?'#9a9d52':c>1.08?'#4fae5e':c<.8?'#6f9a4a':'#3f9a55',col2=sed?'#878a48':'#2f7d45';
    let s=R(0,0,100,140,'#13242f')+rep(6,i=>R(4+i*16,0,1.2,140,'#fff','opacity=".035"'));
    s+=vacia?'':P('M26 14L8 108H92L74 14Z','url(#a-cono)','opacity=".45"');
    s+=R(30,0,40,6,'#2b3840')+P('M24 6H76L70 14H30Z','#3d5566')+R(30,12,40,3,vacia?'#33495a':'#ffe9b0');
    if(!vacia){const h=12+74*f,top=110-h,n=f<.08?0:1+Math.floor(f*4.2),caida=sed?28:0;
      s+=L(`M50 110Q${50+(sed?6:2)} ${110-h/2} ${50+(sed?8:0)} ${top}`,col2,2.2+f*1.6);
      if(f<.08)s+=E(45,104,5,2.6,col,'transform="rotate(-24 45 104)"')+E(55,104,5,2.6,col,'transform="rotate(24 55 104)"');
      for(let k=1;k<=n;k++){const y=110-h*(k/(n+.5)),l=9+17*(1-k/(n+1))*Math.min(1,f*1.6);
        s+=hoja(48,y,l,-58+caida,k%2?col:col2)+hoja(52,y,l,58-caida,k%2?col2:col)}
      s+=hoja(50+(sed?8:0),top,6+6*f,caida/2,col);
      if(f>.62){const b=(f-.62)/.38;for(let k=0;k<=Math.min(n,3);k++){const y=k?110-h*(k/(n+.5))-2:top+2,x=k?(k%2?44:56):50+(sed?8:0),r=2+3.4*b*(k?.75:1);
        s+=E(x,y,r*.8,r*1.15,'#a9d86e')+E(x-r*.3,y-r*.3,r*.35,r*.45,'#d8f0a8','opacity=".8"')+(b>.4?L(`M${x-r*.5} ${y-r*.2}l-2-2M${x+r*.4} ${y}l2.4-1.6M${x} ${y-r}l.4-2.6`,'#ff8a00',.9):'')}}}
    s+=E(50,111,22,4.5,tierra)+P('M26 112H74L69 136H31Z','#c96a2b')+R(24,108,52,7,'#d97c3a','rx="2"')+R(31,118,38,2.2,'#a8551f','opacity=".6"');
    return `<svg viewBox="0 0 100 140" aria-hidden="true" ${t}>${s}</svg>`}
  // bolsa con cierre para empaquetar
  const bolsa=(llena=1,t='')=>`<svg viewBox="0 0 44 54" aria-hidden="true" ${t}>${R(4,8,36,44,'#e9f1f6','rx="3" opacity=".9"')}${R(4,8,36,6,'#5ce1ff','opacity=".8" rx="2"')}${llena?E(22,38,11,8,'#7cbf5e')+E(18,34,4,3,'#a9d86e')+E(26,40,3.5,2.6,'#a9d86e')+L('M15 38l-2-2M27 34l2.4-1.6M22 30l.3-2','#ff8a00',.8):''}${R(4,8,36,44,'none','rx="3" stroke="#c9d4dc" stroke-width="1.2"')}</svg>`;
  // regadera, para cuando riegas
  const regadera=(t='')=>`<svg viewBox="0 0 60 44" aria-hidden="true" ${t}>${P('M14 14h26l4 24H10Z','#3c97ff')}${P('M40 22L58 8l2 3L44 30Z','#3c97ff')}${R(54,4,8,8,'#1257b8','rx="2" transform="rotate(-36 58 8)"')}${L('M12 18Q2 20 6 32','#1257b8',3.2)}${R(14,14,26,4,'#8cc6ff','opacity=".6"')}</svg>`;
  // los iconos de las tres pestañas del joseo
  const JICO={
    zap:()=>`<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="translate(1 10) scale(.23)">${zapa(0).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g></svg>`,
    rap:()=>`<svg viewBox="0 0 48 48" aria-hidden="true">${R(17,5,14,24,'#c9d4dc','rx="7"')}${rep(4,i=>R(19,9+i*4,10,1.6,'#7f97a7'))}${L('M12 22q0 12 12 12t12-12M24 34v8M17 43h14','#ff8a00',3)}</svg>`,
    plan:()=>`<svg viewBox="0 0 48 48" aria-hidden="true">${hoja(24,30,22,0,'#3f9a55')}${L('M24 30v12','#2f7d45',2.4)}${P('M14 40h20l-2 7H16Z','#c96a2b')}</svg>`};

  /* ================= VISITAS =================
     Quién viene a por ti. Cada una tiene su escena (360×104, el personaje en el centro) y su cara para el aviso. */
  const VIS={
    hacienda:()=>gente({s:'b',top:'#3c4752',ropa:SOLAPAS('#4b5864','#e8eef2')+CORBATA('#1475e1'),ojos:'lado',boca:'seria',cejas:'firmes',cc:'#2a1c16',
      detras:C(60,12,9,'#2a1c16'),pelo:P('M39 44C35 16 85 16 81 44C79 33 73 27 60 27S41 33 39 44Z','#2a1c16'),
      delante:GAFAS('#11181d',6.6,'#fff',.12)+`<g transform="rotate(-8 92 80)">${R(72,60,42,32,'#d9c39a','rx="2"')}${R(72,60,42,7,'#c4ab7c')}${T(93,80,7.5,'MODELO','#6b4f2a')}${T(93,89,8.5,'100','#6b4f2a')}</g>`+C(76,90,5.5,PIEL.b)}),
    redada:()=>gente({s:'c',top:'#17324a',ancho:3,ropa:P('M46 75L60 90L74 75L80 78L64 101H56L40 78Z','#204563')+R(30,84,12,8,'#ffd34d','rx="1.5"')+R(84,80,8,18,'#14232e','rx="2"')+L('M88 80v-8','#14232e',2),ojos:'n',boca:'seria',cejas:'firmes',cc:'#20140c',
      pelo:P('M39 36C37 28 40 24 44 24H76C80 24 83 28 81 36Z','#20140c')+P('M36 29Q60 6 84 29L86 33H34Z','#17324a')+rep(9,i=>R(34+i*5.8,28,5.8,4.5,i%2?'#fff':'#17324a'))+P('M34 33H86Q93 35 95 39H40Z','#0b1822')+P('M60 12l2.6 4.4h4.8l-3.8 3.2l1.4 4.6l-5-2.8l-5 2.8l1.4-4.6l-3.8-3.2h4.8Z','#ffd34d')}),
    marca:()=>gente({s:'a',top:'#11181d',ropa:SOLAPAS('#1b252c','#fff')+CORBATA('#c22433'),ojos:'lado',boca:'labios',cejas:'alta',cc:'#5a3a26',detras:C(60,13,10,'#6b4128'),pelo:PELO.gomina('#6b4128'),
      delante:`<g transform="translate(70 56) scale(.21)">${zapa(0).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>`+C(97,72,9,'#5ce1ff','fill-opacity=".25" stroke="#c9d4dc" stroke-width="2.6"')+L('M90 79l-7 8','#c9d4dc',3.4)+C(82,88,5,PIEL.a)}),
    purga:()=>R(36,72,48,30,'#2f4553','rx="5"')+R(42,78,36,4,'#557086')+R(50,62,20,12,'#557086')+R(34,16,52,48,'#9fb2bf','rx="10"')+R(40,24,40,28,'#0b1822','rx="5"')+C(60,38,9,'#fe2247')+C(60,38,4,'#ffd0d6')+L('M60 16V6','#9fb2bf',3)+C(60,5,3.5,'#fe2247')+
      rep(4,i=>R(44+i*9,56,6,3,'#557086'))+C(92,74,10,'#5ce1ff','fill-opacity=".2" stroke="#c9d4dc" stroke-width="3"')+L('M84 82L76 92','#c9d4dc',4),
    averia:()=>R(0,30,120,12,'#8ea4b6')+R(0,30,120,3,'#c9d4dc')+R(52,26,16,20,'#7f97a7','rx="2"')+C(60,22,9,'none','stroke="#c22433" stroke-width="4"')+L('M51 22h18M60 13v18','#c22433',3)+
      P('M66 42q20 10 22 40','none','stroke="#8cc6ff" stroke-width="6" stroke-linecap="round" opacity=".9"')+P('M64 42q8 14 4 44','none','stroke="#5cb8e6" stroke-width="5" stroke-linecap="round" opacity=".85"')+rep(7,i=>C(70+i*5,48+(i*7)%30,2,'#c3e8ff'))+E(72,96,34,5,'#5cb8e6','opacity=".55"')+P('M28 90q0-8 8-8q2-6 8-4q6 2 2 8h8q0 8-10 8H32Z','#ffd34d')+C(38,82,1.2,'#14232e')+P('M44 84l6-1-5 3Z','#ff8a00'),
    cunado:()=>GENTE.cunado()};
  const ESCENA={
    hacienda:R(0,0,360,104,'#1b2f3c')+rep(3,i=>R(14+i*34,26,28,78,'#2f4553','rx="2"')+rep(3,j=>R(18+i*34,32+j*24,20,18,'#3d5566','rx="1"')+R(25+i*34,40+j*24,6,2,'#9fb2bf')))+R(262,14,80,58,'#0b1822')+rep(9,i=>R(262,18+i*6,80,3,'#557086'))+R(250,86,110,18,'#5b3f2a'),
    redada:R(0,0,360,104,'#101c25')+rep(6,i=>P(`M${i*60} 104L${i*60+60} ${60-i*6}V104Z`,'#1a2c38'))+R(260,10,70,94,'#5b3f2a')+C(318,60,2.5,'#ffd34d')+
      `<g class="sirena">${C(28,8,46,'#1475e1','opacity=".16"')}${C(28,8,22,'#3c97ff','opacity=".22"')}</g>`,
    marca:R(0,0,360,104,'#162a37')+rep(4,i=>rep(3,j=>R(8+i*24+(j%2)*10,78-j*24,40,22,['#1f63b0','#c22433','#a9845a'][(i+j)%3],'rx="1.5"')+R(22+i*24+(j%2)*10,85-j*24,14,8,'#f2f5f7')))+rep(3,i=>rep(3,j=>R(262+i*32,78-j*24,30,22,['#a9845a','#1f63b0','#c22433'][(i+j)%3],'rx="1.5"'))),
    purga:R(0,0,360,104,'#0b1822')+rep(2,s=>rep(3,i=>{const x=(s?262:14)+i*30;return R(x,8,26,96,'#16232c','rx="2"')+rep(9,j=>R(x+3,14+j*10,20,6,'#1d3949')+C(x+19,17+j*10,1.4,(i+j+s)%3?'#5dff9b':'#fe2247'))})),
    averia:R(0,0,360,104,'#1a2c38')+rep(12,i=>R(i*30,0,1,104,'#fff','opacity=".04"'))+R(0,30,360,12,'#8ea4b6')+R(0,30,360,3,'#c9d4dc')+R(0,94,360,10,'#22394a')+E(180,98,140,6,'#5cb8e6','opacity=".35"'),
    cunado:R(0,0,360,104,'#1f3442')+R(140,0,80,104,'#14232e')+R(136,0,4,104,'#5b3f2a')+R(220,0,4,104,'#5b3f2a')+R(260,40,60,64,'#2b4150')+rep(3,i=>R(266+i*18,52,12,30,'#ffb700','opacity=".7"'))+R(130,96,100,8,'#8a6040')};
  const FONVIS={hacienda:'#3c4752',redada:'#17324a',marca:'#2b3840',purga:'#0b1822',averia:'#1a2c38',cunado:'#e4606a'};
  const visita=k=>`<svg viewBox="0 0 360 104" aria-hidden="true" preserveAspectRatio="xMidYMax slice">${ESCENA[k]}<g transform="translate(120 4)">${VIS[k]()}</g></svg>`;
  const caraVisita=k=>`<svg viewBox="${k==='averia'?'20 4 80 80':'27 9 66 66'}" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${R(0,0,120,104,FONVIS[k])}${VIS[k]()}</svg>`;

  /* ---------- redada: lo que hay que esconder y lo que no ---------- */
  const COSAS={
    planta:()=>P('M20 50h24l-3 12H23Z','#c96a2b')+R(18,46,28,6,'#d97c3a','rx="2"')+hoja(32,46,20,0,'#3f9a55')+hoja(26,36,12,-40,'#2f7d45')+hoja(38,36,12,40,'#2f7d45'),
    bolsa:()=>bolsa(1).replace('<svg viewBox="0 0 44 54"','<svg x="10" y="6" width="44" height="54" viewBox="0 0 44 54"'),
    bascula:()=>R(10,22,44,30,'#9fb2bf','rx="5"')+R(14,26,36,10,'#0b1822','rx="2"')+T(32,34.5,8,'5.0g','#5dff9b')+C(22,44,3,'#557086')+C(42,44,3,'#557086')+E(32,20,16,3,'#c9d4dc'),
    lampara:()=>L('M32 4v10','#557086',2.5)+P('M14 30L22 14H42L50 30Z','#3d5566')+R(14,29,36,4,'#ff4d9d')+P('M14 33L6 60H58L50 33Z','#ff4d9d','opacity=".3"'),
    tarro:()=>R(18,14,28,8,'#c9d4dc','rx="2"')+R(16,22,32,36,'#e9f1f6','rx="6" opacity=".55"')+E(26,44,6,5,'#7cbf5e')+E(38,48,6,5,'#6fae52')+E(32,36,6,5,'#a9d86e')+L('M24 42l-2-2M37 46l2-1.6','#ff8a00',.9),
    tijeras:()=>C(20,46,7,'none','stroke="#fe2247" stroke-width="4"')+C(34,52,7,'none','stroke="#fe2247" stroke-width="4"')+L('M24 40L50 12M30 46L54 22','#c9d4dc',3.4)+hoja(46,58,12,-120,'#3f9a55'),
    cactus:()=>P('M22 50h20l-3 12H25Z','#c96a2b')+R(27,18,10,34,'#4a9a63','rx="5"')+R(18,28,8,14,'#4a9a63','rx="4"')+R(38,24,8,14,'#4a9a63','rx="4"')+C(32,16,3,'#ff7ab0'),
    tetera:()=>E(32,40,18,15,'#f2f5f7')+P('M14 36q-10 2-6 12','none','stroke="#f2f5f7" stroke-width="4"')+P('M48 38q10-8 12-16','none','stroke="#f2f5f7" stroke-width="4"')+R(24,22,16,5,'#c9d4dc','rx="2"')+C(32,20,3,'#c9d4dc')+rep(3,i=>C(22+i*10,42,2.4,'#3c97ff')),
    libro:()=>R(12,14,40,44,'#1475e1','rx="2"')+R(16,14,4,44,'#0b3c86')+R(24,24,22,4,'#ffd34d')+R(24,32,16,3,'#ffd34d'),
    gato:()=>E(32,46,16,12,'#ff9d2e')+C(32,28,11,'#ff9d2e')+P('M22 22l2-10 6 7ZM42 22l-2-10-6 7Z','#ff9d2e')+C(28,27,1.6,'#14232e')+C(36,27,1.6,'#14232e')+P('M30 32h4l-2 2Z','#fe7a90')+P('M48 50q12-2 8-14','none','stroke="#ff9d2e" stroke-width="4" stroke-linecap="round"'),
    reloj:()=>C(32,36,18,'#fe2247')+C(32,36,14,'#f2f5f7')+L('M32 36V26M32 36l7 4','#14232e',2.4)+C(18,18,6,'#c9d4dc')+C(46,18,6,'#c9d4dc')+L('M22 54l-4 6M42 54l4 6','#c9d4dc',3),
    girasol:()=>P('M22 50h20l-3 12H25Z','#c96a2b')+L('M32 50V30','#3f9a55',3)+rep(10,i=>`<ellipse cx="32" cy="12" rx="3.4" ry="7" fill="#ffd34d" transform="rotate(${i*36} 32 22)"/>`)+C(32,22,6,'#7a4a2c')};
  const MALAS=['planta','bolsa','bascula','lampara','tarro','tijeras'],BUENAS=['cactus','tetera','libro','gato','reloj','girasol'];
  const cosa=(k,t='')=>`<svg viewBox="0 0 64 64" aria-hidden="true" ${t}>${COSAS[k]()}</svg>`;
  /* ---------- purga: bots disfrazados para el captcha ---------- */
  const DISFRAZ=[
    {encima:PELO.bob('#f0bd58'),cara:BOCA.labios},
    {encima:P('M36 26Q60 6 84 26H90V32H30V26Z','#14232e')+R(42,10,36,18,'#14232e','rx="4"'),cara:BIGOTE('#3a2a1e')},
    {encima:P('M38 32Q40 12 60 12T82 32Z','#1475e1')+P('M82 30H98Q98 36 82 36Z','#0b3c86'),cara:R(43.5,41,15,9.5,'#0b1116','rx="3"')+R(61.5,41,15,9.5,'#0b1116','rx="3"')+L('M58 44h4','#0b1116',2)},
    {encima:P('M38 32C38 12 82 12 82 32Z','#c22433')+R(36,28,48,6,'#9a1b28','rx="3"'),cara:BARBA('#4a2f1e')},
    {encima:rep(7,i=>C(40+i*6.6,20+Math.abs(i-3)*3,8,'#2a1c16')),cara:C(41,58,2.6,'#ffd34d')+C(79,58,2.6,'#ffd34d')}];
  function bot(v,r,t=''){const d=DISFRAZ[v%DISFRAZ.length];
    return `<svg viewBox="27 9 66 66" aria-hidden="true" preserveAspectRatio="xMidYMid slice" ${t}><g>${FONDO[r]()}</g>${P('M13 101C13 84 32 77 50 74H70C88 77 107 84 107 101Z','#557086')}${R(52,62,16,14,'#7f97a7')}${R(38,24,44,44,'#9fb2bf','rx="9"')}${R(38,24,44,6,'#c9d4dc','rx="3"')}
      ${R(44,38,12,7,'#5ce1ff','rx="2"')}${R(64,38,12,7,'#5ce1ff','rx="2"')}${rep(4,i=>R(48+i*6,55,3.6,6,'#557086'))}${C(35,46,4,'#7f97a7')}${C(85,46,4,'#7f97a7')}${d.encima}${d.cara}</svg>`}

  return{DEFS,casa,foto,retrato,sobre,IDS,logo,visita,caraVisita,cosa,MALAS,BUENAS,bot,zapa,caja,estudio,portada,planta,bolsa,regadera,JICO,gente,GENTE,PIEL,PELO,GAFAS,SOLAPAS,CORBATA,BIGOTE,BARBA,FONDO};
})();
