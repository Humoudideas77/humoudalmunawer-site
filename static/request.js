/* Request a preferred time. Only the visitor's chosen contact action opens a draft. */
(() => {
  const panel=document.querySelector('[data-preference]');
  if(!panel) return;
  const ar=document.documentElement.lang==='ar';
  const say=(en,arabic)=>ar?arabic:en;
  const day=panel.querySelector('#call-day'), start=panel.querySelector('#call-time'), topic=panel.querySelector('#call-topic');
  const email=panel.querySelector('.request-mail'), chat=panel.querySelector('.request-chat');
  const zone='Asia/Kuwait';
  const local=new Intl.DateTimeFormat(ar?'ar-KW':'en-GB',{timeZone:zone,weekday:'short',day:'numeric',month:'short',year:'numeric'});
  const here=new Intl.DateTimeFormat(ar?'ar-KW':'en-GB',{timeStyle:'short',dateStyle:'medium'});
  const stamp=()=>new Date(Date.now()+3*3600000).toISOString().slice(0,10);
  let initial;
  function populate(){
    initial=stamp();
    day.replaceChildren();
    const date=new Date(initial+'T09:00:00Z');
    while(day.options.length<10){
      date.setUTCDate(date.getUTCDate()+1);
      if(date.getUTCDay()<5) day.add(new Option(local.format(date),date.toISOString().slice(0,10)));
    }
  }
  function update(){
    if(initial!==stamp())populate();
    const date=new Date(day.value+'T'+start.value+':00+03:00');
    const localDate=local.format(date);
    const subject=say('Request for a 30-minute call','طلب مكالمة لمدة ٣٠ دقيقة');
    const message=say(
      'Hello VentraM, could we arrange a 30-minute call about '+topic.value+' on '+localDate+' at '+start.value+' Kuwait time (UTC+3)? Please confirm or suggest another time.',
      'مرحبًا فريق VentraM، أود ترتيب مكالمة لمدة ٣٠ دقيقة بخصوص '+topic.value+' يوم '+localDate+' الساعة '+start.value+' بتوقيت الكويت (UTC+3). يرجى تأكيد الموعد أو اقتراح وقت آخر.');
    panel.querySelector('.local-time').textContent=say('On your device, ','بحسب توقيت جهازك، ')+here.format(date);
    chat.href='https://wa.me/96590980302?text='+encodeURIComponent(message);
    email.href='mailto:info@ventramgroup.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(message);
  }
  for(let i=20;i<=33;i++){
    const time=String(Math.floor(i/2)).padStart(2,'0')+(i%2?':30':':00');
    start.add(new Option(time,time));
  }
  populate();
  update();
  panel.addEventListener('change',update);
  window.addEventListener('pageshow',update);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden) update()});
  panel.hidden=false;
})();
