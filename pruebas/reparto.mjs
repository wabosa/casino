import fs from 'fs';const s=fs.readFileSync(process.argv[2],'utf8');
const f=s.slice(s.indexOf('function makeRace(){'),s.indexOf('/* ---------- UI'));
const mk=new Function('const L=1.25,K0=1.3,K1=1.6,START_OK=.97,rnd=Math.random,fl2=x=>Math.floor(x*100)/100;'+f+'return makeRace')();
const g=[0,0,0,0,0];for(let i=0;i<500000;i++){const w=mk().winner;if(w!==null)g[w]++}console.log(g.map(x=>(x/5000).toFixed(1)+'%').join(' '));
