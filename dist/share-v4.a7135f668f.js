import {formatTime,resultShare,readChallenge} from './race-v4.c851f3f9a9.mjs';
export function createResults({race,onReplay}){
  const $=s=>document.querySelector(s),base='https://midnight-mischief.silverscout16.chatgpt.site/';
  const challenge=readChallenge(location.search);
  let shareData=null;
  async function copy(){
    if(!shareData)return;
    const value=`${shareData.text}\n${shareData.url}`;
    try{await navigator.clipboard.writeText(value);$('#share-status').textContent='Challenge copied. Paste it into your favorite social app.';}
    catch{const field=$('#share-fallback');field.hidden=false;field.value=value;field.focus();field.select();$('#share-status').textContent='Select and copy this challenge to share it.';}
  }
  $('#share-result').onclick=async()=>{
    if(!shareData)return;
    if(typeof navigator.share==='function'){
      try{await navigator.share(shareData);$('#share-status').textContent='Thanks for sharing your midnight adventure.';}
      catch(error){if(error.name!=='AbortError')await copy();}
    }else await copy();
  };
  $('#copy-result').onclick=copy;
  $('#race-again').onclick=()=>{onReplay();};
  $('#save-card').onclick=()=>{
    const ms=race.snapshot().finish;if(ms===null)return;
    const c=document.createElement('canvas');c.width=1200;c.height=630;const x=c.getContext('2d');
    const grad=x.createLinearGradient(0,0,1200,630);grad.addColorStop(0,'#244d49');grad.addColorStop(1,'#142e39');x.fillStyle=grad;x.fillRect(0,0,1200,630);
    x.strokeStyle='#91bbab';x.lineWidth=2;x.strokeRect(28,28,1144,574);
    for(let i=0;i<35;i++){x.fillStyle=i%2?'#e9b4b3':'#91d9bc';x.beginPath();x.arc(70+(i*137)%1080,65+(i*83)%500,2+(i%3),0,Math.PI*2);x.fill();}
    x.textAlign='center';x.fillStyle='#a6d7be';x.font='600 20px sans-serif';x.fillText('MIDNIGHT MISCHIEF · THE NEON NOOK RUN',600,108);
    x.fillStyle='#ffe0bd';x.font='700 60px sans-serif';x.fillText('Little paws. Fast finish.',600,211);
    x.fillStyle='#ffffff';x.font='700 110px monospace';x.fillText(formatTime(ms),600,353);
    x.fillStyle='#c2e4cf';x.font='26px sans-serif';x.fillText('Three snacks. One dinner. One complicated friend.',600,423);
    x.fillStyle='#ffb39f';x.font='bold 28px sans-serif';x.fillText('CAN YOU BEAT MY TIME?',600,495);
    x.fillStyle='#9cbaaf';x.font='16px sans-serif';x.fillText(new URL(base).host,600,558);
    c.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`midnight-mischief-${formatTime(ms).replaceAll(':','-')}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);},'image/png');
  };
  $('#results-reopen').onclick=()=>{$('#guide').close();render();$('#celebration').hidden=false;};
  $('#start-race').onclick=onReplay;
  if(challenge!==null){$('#challenge-target').hidden=false;$('#challenge-target').textContent=`TIME TO BEAT · ${formatTime(challenge)}`;}
  function render(){
    const data=race.snapshot(),ms=data.finish;
    $('#result-time').textContent=ms===null?'A lovely night':formatTime(ms);
    $('#result-best').textContent=data.best===null?'Finish a fresh run to set a personal best.':`PERSONAL BEST · ${formatTime(data.best)}`;
    $('#result-verdict').textContent=ms===null?'Start a fresh timed run and challenge a friend.':challenge===null?(ms===data.best?'A new personal best. Nice paws.':'Can you make your next midnight run faster?'):ms<challenge?`You beat the challenge by ${formatTime(challenge-ms)}!`:ms===challenge?'A photo finish. You tied the challenge!':`The challenge is ${formatTime(ms-challenge)} faster. One more run?`;
    $('#share-actions').hidden=ms===null;$('#results-reopen').hidden=ms===null;
    if(ms!==null){shareData=resultShare(ms,base);$('#share-status').textContent='Challenge a friend to beat your time.';$('#share-fallback').hidden=true;
      $('#share-x').href='https://twitter.com/intent/tweet?'+new URLSearchParams({text:shareData.text,url:shareData.url});
      $('#share-bluesky').href='https://bsky.app/intent/compose?'+new URLSearchParams({text:shareData.text+' '+shareData.url});
    }
  }
  function tick(){const ms=race.elapsed();$('#run-clock').textContent=ms===null?'—':formatTime(ms).split('.')[0];$('#run-state').textContent=race.snapshot().finish!==null?'FINISHED':ms===null?'MIDNIGHT RUN':'TIME ELAPSED';}
  render();tick();return {render,tick,challenge};
}
