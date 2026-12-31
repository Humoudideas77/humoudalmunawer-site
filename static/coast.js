// Time, sky controls, progressive entrances and small scroll-linked details.
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const hero = $('#hero');
  const rtl = root.lang === 'ar';
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-aspect-ratio: 9/10)');
  const hover = matchMedia('(hover:hover) and (pointer:fine)');
  const read = key => {try {return localStorage.getItem('ha-'+key)} catch {return null}};
  const save = (key,v) => {try {localStorage.setItem('ha-'+key,v)} catch {}};
  let paused=preference.matches || read('pause')==='1';
  let day=read('light')==='day';
  let visible=true, frame=0, elapsed=0, last=0, sweepTimer;
  let draw = () => {};
  let dawnLight=null, dawnBeam=null, dawnWatch=0;
  const sky = $('.sky');
  const portrait=$('.ha-portrait img');
  const plays=new Set();
  const session = (key, value) => {
    try {
      if (value===undefined) return sessionStorage.getItem('ha-'+key);
      sessionStorage.setItem('ha-'+key, value);
    } catch { return null; }
  };

  function animate(node,from,delay=0,duration=740) {
    if(!node?.animate || paused) return;
    const a=node.animate([from,{opacity:1,transform:'none'}],
      {duration,delay,easing:'cubic-bezier(.17,.78,.25,1)',fill:'backwards'});
    plays.add(a);
    a.onfinish=a.oncancel=()=>plays.delete(a);
  }
  const rise={opacity:0,transform:'translate3d(0,28px,0)'};
  function intro(){
    animate($('.ha-nav'),{opacity:0,transform:'translateY(-14px)'});
    all('.intro h1 span,.intro p,.intro-links,.directory h1,.directory p').forEach((node,i)=>{
      animate(node,{opacity:.06,transform:'translateY('+ (i<2?40:22)+'px)'},50+i*95,860);
    });
    animate($('.dock'),rise,375);
    if ('IntersectionObserver' in window) {
      const incoming=new IntersectionObserver(items=>{
        for(const entry of items){
          if(!entry.isIntersecting) continue;
          const node=entry.target;
          incoming.unobserve(node);
          if(paused||!node.animate)continue;
          if(node.matches('.cartons')) {
            [...node.querySelectorAll('.pack')].forEach((pack,i)=>{
              const a=pack.parentNode.animate([{opacity:0,translate:'0 -28px'},{opacity:1,translate:'0 0'}],{duration:630,delay:i*46,easing:'cubic-bezier(.2,.86,.25,1)',fill:'backwards'}); plays.add(a); a.onfinish=a.oncancel=()=>plays.delete(a);
            });
          } else animate(node,rise);
        }
      },{threshold:.04,rootMargin:'0px 0px -3%'});
      all('.gauge,.calculation h2,.cartons,.stage-copy,.group-head,.ha-line,.bio>*,.reach h2,.reach p').forEach(el=>incoming.observe(el));
    }
  }
  // Avoid a hot animation loop in hidden tabs, daylight, or away from the hero.
  function tick(now){
    if(!last || now-last>=32){
      if(last) elapsed+=Math.min(now-last,90)/1000;
      last=now;
      draw(elapsed);
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    last=0;
    const active=visible&&!document.hidden;
    hero.classList.toggle('offstage',!active);
    if(!paused&&!day&&active) frame=requestAnimationFrame(tick);
    else if(!day&&active)draw(elapsed);
  }
  function cancelDawn(){
    clearTimeout(dawnWatch);
    dawnWatch=0;
    if(dawnLight){dawnLight.cancel();dawnLight=null}
    if(dawnBeam){dawnBeam.cancel();dawnBeam=null}
    hero?.classList.remove('preview');
  }
  function setMotion(pause){
    paused=pause;
    root.classList.toggle('is-paused',paused);
    if(paused){
      cancelDawn();
      plays.forEach(a=>a.cancel());
      $('.cartons')?.style.removeProperty('--rx');
      $('.cartons')?.style.removeProperty('--ry');
      $('.stage')?.style.removeProperty('--shine');
    }
    if(!hero)return;
    const text=paused?(rtl?'تشغيل الحركة':'Play motion'):(rtl?'إيقاف الحركة':'Pause motion');
    $('.motion').setAttribute('aria-label',text);
    $('.motion').title=text;
    scrollDetails();
    sync();
  }
  function lighting(next,wipe=true){
    if(wipe) cancelDawn();
    if(wipe && next===day)return;
    day=next;
    const sweeping=wipe&&!paused&&!preference.matches;
    clearTimeout(sweepTimer);
    hero.classList.toggle('sweep',sweeping);
    if(sweeping)sweepTimer=setTimeout(()=>hero.classList.remove('sweep'),1330);
    hero.classList.toggle('day',day);
    all('[data-sky]').forEach(btn=>{
      btn.setAttribute('aria-pressed',String((btn.dataset.sky==='day')===day));
      btn.title=btn.getAttribute('aria-label');
    });
    sync();
  }
  function clock(){
    const el=$('.place time');
    const fmt=new Intl.DateTimeFormat(rtl?'ar-KW-u-nu-arab':'en-GB',
      {timeZone:'Asia/Kuwait',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    const update=()=>{el.textContent=fmt.format(new Date());el.hidden=false;};
    update();
    setInterval(update,10000);
  }
  let scrollPending=false;
  function scrollDetails(){
    scrollPending=false;
    if(!hero)return;
    const b=hero.getBoundingClientRect();
    if(b.bottom>0)sky.style.transform=paused?'none':'translateY('+Math.max(0,-b.top*.18)+'px)';
    if(portrait){
      const box=portrait.parentNode.getBoundingClientRect();
      if(box.top<innerHeight&&box.bottom>0){
        const f=(innerHeight/2-box.top-box.height/2)/(innerHeight+box.height);
        portrait.style.setProperty('--portrait-y',(paused?0:7*f)+'%');
      }
    }
  }
  function requestScroll(){
    if(!paused&&!scrollPending){scrollPending=true;requestAnimationFrame(scrollDetails)}
  }
  function startDawn(){
    if(!hero||day||paused||preference.matches||document.hidden||!visible) return;
    if(read('light')!=null||session('dawn')==='1') return;
    const img=$('.light img');
    const light=$('.light');
    const beam=$('.beam');
    if(!img||!light||!beam||!light.animate||!beam.animate) return;
    const began=performance.now();
    const play=()=>{
      if(session('dawn')==='1'||day||paused||preference.matches||document.hidden||!visible) return;
      if(performance.now()-began>1300) return;
      if(!(img.complete&&img.naturalWidth)) return;
      session('dawn','1');
      hero.classList.add('preview');
      const ease='cubic-bezier(.45,0,.2,1)';
      dawnLight=light.animate([
        {clipPath:'inset(0 0 0 100%)',offset:0},
        {clipPath:'inset(0)',offset:.42},
        {clipPath:'inset(0)',offset:.58},
        {clipPath:'inset(0 0 0 100%)',offset:1}
      ],{duration:3600,easing:ease,fill:'forwards'});
      dawnBeam=beam.animate([
        {left:'100%',opacity:0,offset:0},
        {left:'80.95238%',opacity:.94,offset:.08},
        {left:'0%',opacity:.94,offset:.42},
        {left:'0%',opacity:.94,offset:.58},
        {left:'80.95238%',opacity:.94,offset:.92},
        {left:'100%',opacity:0,offset:1}
      ],{duration:3600,easing:ease,fill:'forwards'});
      const finish=()=>{
        if(day) return;
        cancelDawn();
        lighting(false,false);
      };
      dawnLight.onfinish=finish;
      dawnLight.oncancel=()=>{hero.classList.remove('preview')};
    };
    if(img.complete&&img.naturalWidth) play();
    else img.addEventListener('load',play,{once:true});
    dawnWatch=setTimeout(()=>{
      if(session('dawn')!=='1') session('dawn','1');
    },1300);
  }
  if(hero){
    const night=$('.sky canvas');
    if(window.Path2D)draw=startLights(night,phone);
    $('.motion').addEventListener('click',()=>{
      cancelDawn();
      session('dawn','1');
      setMotion(!paused);save('pause',paused?'1':'0');
    });
    all('[data-sky]').forEach(btn=>btn.addEventListener('click',()=>{
      cancelDawn();
      session('dawn','1');
      lighting(btn.dataset.sky==='day');save('light',btn.dataset.sky);
    }));
    $('.controls').hidden=false;
    if(day){
      hero.classList.add('is-restoring');
      lighting(true,false);
      requestAnimationFrame(()=>requestAnimationFrame(()=>hero.classList.remove('is-restoring')));
    }else lighting(false,false);
    if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{
      visible=e.isIntersecting;sync();
    }).observe(hero);
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden) cancelDawn();
      sync();
    });
    startDawn();
    window.addEventListener('resize',()=>{scrollDetails();sync()});
    window.addEventListener('scroll',requestScroll,{passive:true});
    clock();
  }
  setMotion(paused);
  preference.addEventListener?.('change',e=>{
    if(e.matches) cancelDawn();
    setMotion(e.matches||read('pause')==='1');
  });
  if(!paused)intro();
  const stage=$('.stage'), cases=$('.cartons');
  if(stage&&cases){
    stage.addEventListener('pointermove',e=>{
      if(paused||!hover.matches)return;
      const r=stage.getBoundingClientRect();
      const x=e.clientX/innerWidth,y=(e.clientY-r.top)/r.height;
      cases.style.setProperty('--rx',((.5-y)*11)+'deg');
      cases.style.setProperty('--ry',((x-.5)*16)+'deg');
      stage.style.setProperty('--shine',((rtl?68:32)+(x-.5)*37)+'%');
    });
    stage.addEventListener('pointerleave',()=>{
      stage.style.removeProperty('--shine');
      cases.style.removeProperty('--rx');cases.style.removeProperty('--ry');
    });
    new MutationObserver(()=>animate($('#result'),{opacity:.25,transform:'translateY(6px)'},0,280))
      .observe($('#result'),{childList:true});
  }

  function startLights(canvas,portrait) {
  const ctx=canvas.getContext('2d');
  if(!ctx)return ()=>{};
  const {sin,cos,PI,round,max,min,pow}=Math;
  const tau=2*PI;
  const wide={
    w:1672,h:941,x:.76,y:.42,sky:385,
    beacons:[[1328,70],[1465,239],[1521,361]],
    road:[[756,589],[888,600],[995,608],[1090,617],[1172,626],[1233,636],[1264,643],[1289,653]],
    glints:[[711,598,100,11],[873,607,105,10],[909,610,140,10],[934,618,135,12],[1004,620,64,12],[1056,634,35,9],[1042,782,155,19],[1106,791,140,13],[1131,795,112,11],[1207,805,130,14],[1340,821,111,40],[1464,840,97,23],[1607,870,65,10]]
  };
  const tall={
    w:863,h:1823,x:.6,y:.76,sky:1038,
    beacons:[[651,772],[749,926],[791,1035]],
    road:[[245,1247],[328,1251],[429,1260],[522,1270],[578,1281],[607,1290],[625,1299]],
    glints:[[260,1253,75,10],[347,1257,100,13],[387,1264,125,14],[420,1269,55,15],[495,1278,40,12],[454,1381,163,15],[493,1390,154,11],[582,1400,160,15],[653,1410,220,29],[764,1433,164,22],[831,1450,170,17]]
  };
  // Fixed celestial positions. Vary luminosity rather than moving the sky.
  let seed=417;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const stars=Array.from({length:140},()=>[rand(),rand(),.48+rand()**3*.93,rand()*tau,rand()*1.6+1]);
  const flecks=Array.from({length:36},()=>[rand(),rand()+.25,rand()*tau,.8+rand()*1.8,rand()-.5]);
  function halo(inner,outer) {
    const sprite=document.createElement('canvas');
    sprite.width=sprite.height=72;
    const c=sprite.getContext('2d'),grad=c.createRadialGradient(36,36,0,36,36,36);
    grad.addColorStop(0,'#fffde4');grad.addColorStop(.1,inner);
    grad.addColorStop(.36,outer);grad.addColorStop(1,'transparent');
    c.fillStyle=grad;c.fillRect(0,0,72,72);
    return sprite;
  }
  const gold=halo('#ffcd7f','#ff972748'),red=halo('#ff502e','#ff341c66'),white=halo('#e2f7ff','#b4ddfe42');
  const glow=(img,x,y,r,a)=>{ctx.globalAlpha=a;ctx.drawImage(img,x-r,y-r,r*2,r*2)};
  const plane=new Path2D('M12 0 Q10 -1.75 6 -1.75 H2 L-5 -10 L-7 -10 L-3 -1.55 L-8 -1 L-11 -4 L-12 -4 L-11 0 L-12 4 L-11 4 L-8 1 L-3 1.55 L-7 10 L-5 10 L2 1.75 H6 Q10 1.75 12 0Z');
  let width=0,height=0,dpr=0;
  return time=>{
    const w=canvas.clientWidth,h=canvas.clientHeight,d=min(1.5,window.devicePixelRatio||1);
    if(!w||!h)return;
    if(w!==width||h!==height||dpr!==d){
      width=w;height=h;dpr=d;canvas.width=round(w*d);canvas.height=round(h*d);
    }
    const p=portrait.matches?tall:wide,s=max(w/p.w,h/p.h),ox=(w-p.w*s)*p.x,oy=(h-p.h*s)*(p===tall&&w<=560?.4:p.y);
    ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation='lighter';
    ctx.fillStyle='#fff';
    const skyBottom=p.sky*s+oy;
    for(const [u,v,r,phase,speed] of stars){
      const x=u*w,y=v*skyBottom;
      const k=.5+.5*sin(time*speed+phase);
      if(y<0||v>.91||x>p.beacons[0][0]*s+ox-30&&v>.48)continue;
      const alpha=(.16+.62*k)*(1-v*.68)*(w<620?.72:1);
      ctx.globalAlpha=alpha;
      ctx.beginPath();ctx.arc(x,y,r*(.55+.39*k),0,tau);ctx.fill();
      if(r>1.18)glow(white,x,y,r*4,alpha*.72);
    }
    ctx.setTransform(d*s,0,0,d*s,d*ox,d*oy);
    p.beacons.forEach(([x,y],i)=>{
      const pulse=pow(.5+.5*cos(time*3.3-i*.5),6);
      glow(red,x,y,(9+15*pulse)/s,.3+.69*pulse);
      glow(gold,x,y,6/s,.4+.5*pulse);
    });
    ctx.fillStyle='#ffcf77';
    for(const [x0,y0,span,spread] of p.glints){
      if(y0*s+oy>h||x0*s+ox>w+50)continue;
      for(const [u,len,phase,speed,jitter] of flecks){
        const a=time*speed+phase+x0;
        const lit=.5+.5*sin(a*2.3);
        if(lit<.24)continue;
        const x=x0+(jitter+sin(a)*.28)*spread*1.8;
        const y=y0+span*u+cos(a*.95)*2.1;
        const size=(4+.6*spread)*len*(.35+lit);
        ctx.globalAlpha=lit*lit*(1-u*.66)*.67;
        ctx.fillRect(x-size*.5,y,size,1.55);
      }
    }
    const road=p.road;
    function headlight(f,reverse){
      const i=min(road.length-2,Math.floor(f*(road.length-1)));
      const a=road[i],b=road[i+1],delta=f*(road.length-1)-i;
      const x=a[0]+(b[0]-a[0])*delta,y=a[1]+(b[1]-a[1])*delta+(reverse?3:0);
      glow(reverse?red:gold,x,y,5+f*5,.89);
      ctx.globalAlpha=.9;ctx.strokeStyle=reverse?'#ff481c':'#ffe1aa';ctx.lineWidth=.65+f;
      const tail=(reverse?1:-1)*(5+8*f);
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+tail,y+tail*(b[1]-a[1])/(b[0]-a[0]));ctx.stroke();
    }
    for(let i=0;i<12;i++){
      const f=(time*(.062+i%4*.008)+i*.618)%1;
      headlight(i%2?1-f:f,i%2);
    }
    // Fly through the open portion of the sky, independently of the ground scale.
    ctx.setTransform(d,0,0,d,0,0);
    const mobile=p===tall,span=(mobile?17:21);
    const progress=(time/span+.53)%1;
    const left=mobile?-.09*w:.36*w;
    const right=min(w*1.03,p.beacons[0][0]*s+ox-19);
    const lift=(mobile?.044:.079)*h;
    const start=(w<=560?(h<=680?.704:.62):mobile?.506:.32)*h;
    const X=u=>left+(right-left)*u;
    const Y=u=>start-lift*(sin(u*2.2)+.29*u);
    const x=X(progress),y=Y(progress);
    const fade=min(1,progress*7,(1-progress)*7);
    const from=max(0,progress-.32);
    const trail=ctx.createLinearGradient(X(from),Y(from),x,y);
    trail.addColorStop(0,'#f9ab4b00');trail.addColorStop(.6,'#ffb66c82');trail.addColorStop(1,'#fff5c7');
    ctx.beginPath();ctx.moveTo(X(from),Y(from));
    for(let i=1;i<=22;i++){const u=from+(progress-from)*i/22;ctx.lineTo(X(u),Y(u))}
    ctx.lineWidth=1.45;ctx.strokeStyle=trail;ctx.globalAlpha=fade*.86;ctx.stroke();
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(-lift*(2.2*cos(progress*2.2)+.29),right-left));
    const scale=mobile?.68:.93;
    ctx.scale(scale,scale);
    glow(gold,-5,0,14,.65*fade);ctx.globalAlpha=.96*fade;ctx.fillStyle='#fff2d5';ctx.fill(plane);
    const flash=pow(.5+.5*cos(time*4.7),9);
    glow(red,-5,-9,7,.39*fade+flash*.6*fade);glow(white,9,0,6+flash*5,.82*fade);
    ctx.restore();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  };
}

})();
