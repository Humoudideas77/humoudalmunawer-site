/* A preferred time is a request. VentraM confirms it separately. */
(() => {
  const panel=document.querySelector('[data-preference]');
  if(!panel) return;
  const ar=document.documentElement.lang==='ar';
  const say=(en,arabic)=>ar?arabic:en;
  const day=panel.querySelector('#call-day'), topic=panel.querySelector('#call-topic');
  const email=panel.querySelector('.request-mail'), chat=panel.querySelector('.request-chat');
  const locale=ar?'ar-KW':'en-GB';
  const local=new Intl.DateTimeFormat(locale,{timeZone:'Asia/Kuwait',weekday:'short',day:'numeric',month:'short',year:'numeric'});
  const here=new Intl.DateTimeFormat(locale,{timeStyle:'short',dateStyle:'medium'});
  const stamp=()=>new Date(Date.now()+3*3600000).toISOString().slice(0,10);
  let initial;
  function populate(){
    initial=stamp();
    const previous=day.value;
    day.replaceChildren();
    const date=new Date(initial+'T09:00:00Z');
    while(day.options.length<10){
      date.setUTCDate(date.getUTCDate()+1);
      if(date.getUTCDay()<5) day.add(new Option(local.format(date),date.toISOString().slice(0,10)));
    }
    if(Array.from(day.options).some(option=>option.value===previous)) day.value=previous;
  }
  function update(){
    if(initial!==stamp())populate();
    const start=panel.querySelector('input[name="call-time"]:checked').value;
    const date=new Date(day.value+'T'+start+':00+03:00');
    const end=new Date(date.getTime()+15*60000);
    const finish=new Date(end.getTime()+3*3600000).toISOString().slice(11,16);
    const localDate=local.format(date);
    const subject=say('Request for a 15-minute call','طلب مكالمة لمدة ١٥ دقيقة');
    const message=say(
      'Hello VentraM, could we arrange a 15-minute call about '+topic.value+' on '+localDate+' from '+start+' to '+finish+' Kuwait time (UTC+3)? Please confirm or suggest another time.',
      'مرحبًا فريق VentraM، أود ترتيب مكالمة لمدة ١٥ دقيقة بخصوص '+topic.value+' يوم '+localDate+' من الساعة '+start+' إلى '+finish+' بتوقيت الكويت (UTC+3). يرجى تأكيد الموعد أو اقتراح وقت آخر.');
    const range=here.formatRange ? here.formatRange(date,end) : here.format(date)+' – '+here.format(end);
    panel.querySelector('.local-time').textContent=say('Your local time · ','بتوقيت جهازك · ')+range;
    chat.href='https://wa.me/96590980302?text='+encodeURIComponent(message);
    email.href='mailto:info@ventramgroup.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(message);
  }
  update();
  panel.addEventListener('change',update);
  window.addEventListener('pageshow',update);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden) update()});
  panel.hidden=false;
})();
