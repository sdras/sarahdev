export const ROUTE = 'neon-nook-4';
const KEY = 'midnight-mischief-race-v4';
export function formatTime(ms) {
  if(!Number.isFinite(ms)||ms<0)return '—';
  const tenths=Math.floor(ms/100),minutes=Math.floor(tenths/600),seconds=Math.floor(tenths/10)%60;
  return `${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}.${tenths%10}`;
}
export function readChallenge(search) {
  const p=new URLSearchParams(search),value=Number(p.get('beat'));
  return p.get('route')===ROUTE&&Number.isInteger(value)&&value>=1000&&value<=86400000 ? value : null;
}
export function createRace(storage,now=()=>Date.now()) {
  let data={start:null,finish:null,best:null,history:[]};
  try {const v=JSON.parse(storage?.getItem(KEY)||'null');if(v){data.start=Number.isFinite(v.start)&&v.start>0?v.start:null;data.finish=Number.isFinite(v.finish)&&v.finish>=0?v.finish:null;data.best=Number.isFinite(v.best)&&v.best>=0?v.best:null;data.history=Array.isArray(v.history)?v.history.filter(n=>Number.isFinite(n)&&n>=0).slice(0,5):[];}}catch{}
  const save=()=>{try{storage?.setItem(KEY,JSON.stringify(data));}catch{}};
  const elapsed=()=>data.finish??(data.start===null?null:Math.max(0,now()-data.start));
  return {
    snapshot:()=>({...data,history:[...data.history],elapsed:elapsed()}),elapsed,
    begin(){if(data.start===null){data.start=now();data.finish=null;save();}},
    restart(){data.start=now();data.finish=null;save();},
    finish(){if(data.start===null)return null;if(data.finish!==null)return data.finish;data.finish=elapsed();data.best=data.best===null?data.finish:Math.min(data.best,data.finish);data.history=[data.finish,...data.history].slice(0,5);save();return data.finish;},
    clearCurrent(){data.start=null;data.finish=null;save();}
  };
}
export function resultShare(ms,base){
  const url=new URL(base);url.search='';url.hash='';url.searchParams.set('beat',String(Math.round(ms)));url.searchParams.set('route',ROUTE);
  return {title:'Midnight Mischief · Beat my time',text:`I found every snack and made a complicated friend in ${formatTime(ms)}! Can you beat my Midnight Mischief time?`,url:url.href};
}
export function canReachSnack(snack,position,jump){
  const close=Math.hypot(position.x-snack.x,position.z-snack.z)<(snack.kind==='porch'?1.15:1.45);
  return close && (snack.kind!=='porch'||jump>=.65);
}
