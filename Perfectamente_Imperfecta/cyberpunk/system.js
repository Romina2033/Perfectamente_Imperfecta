const rail = document.querySelector('.control-rail');
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
const closeMenu = () => {
  if (!toggle || !nav) return;
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Abrir navegación');
  nav.classList.remove('is-open');
};
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar navegación' : 'Abrir navegación');
    nav.classList.toggle('is-open', open);
  });
  nav.querySelectorAll('a').forEach(link => {
    const currentFile = location.pathname.split('/').pop() || 'index.html';
    const linkFile = new URL(link.href).pathname.split('/').pop();
    if (currentFile === linkFile) link.setAttribute('aria-current', 'page');
    link.addEventListener('click', closeMenu);
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
}
document.documentElement.classList.add('js-ready');
const silentLoops = document.querySelectorAll('video.silent-loop');
const reduceVideoMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
silentLoops.forEach(video => {
  video.muted = true;
  video.defaultMuted = true;
  video.removeAttribute('controls');
  if (reduceVideoMotion) { video.pause(); video.removeAttribute('autoplay'); return; }
  if ('IntersectionObserver' in window) {
    const videoObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    }), { threshold: 0.15 });
    videoObserver.observe(video);
  }
});
const targets = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.12 });
  targets.forEach(target => observer.observe(target));
} else targets.forEach(target => target.classList.add('is-visible'));

const signalCanvas = document.querySelector('#signal-canvas');
const signalContext = signalCanvas && signalCanvas.getContext('2d');
const portraitCanvas = signalCanvas && document.createElement('canvas');
if (portraitCanvas) { portraitCanvas.width = signalCanvas.width; portraitCanvas.height = signalCanvas.height; }
const portraitContext = portraitCanvas && portraitCanvas.getContext('2d');
let signalFrame = 0;
let lastSignalFrame = 0;
const motionOff = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const drawPortrait = (ctx, width, height, time) => {
  const pulse = Math.sin(time / 1200) * 2;
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#c6beb1'); bg.addColorStop(.48, '#77736b'); bg.addColorStop(1, '#282523');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = 'rgba(20,18,17,.2)';
  for (let x = 12; x < width; x += 42) ctx.fillRect(x, 0, 1, height);
  // Torso and shoulders, drawn as a shadow emerging from the bottom of the tube.
  const torso = ctx.createRadialGradient(width*.5, height*.77, 20, width*.5, height*.9, width*.5);
  torso.addColorStop(0, '#181615'); torso.addColorStop(.72, '#24211f'); torso.addColorStop(1, '#0b0a09');
  ctx.fillStyle = torso; ctx.beginPath(); ctx.moveTo(width*.05,height); ctx.quadraticCurveTo(width*.12,height*.71,width*.38,height*.69); ctx.lineTo(width*.42,height*.56); ctx.lineTo(width*.59,height*.56); ctx.lineTo(width*.64,height*.69); ctx.quadraticCurveTo(width*.9,height*.73,width*.96,height); ctx.closePath(); ctx.fill();
  // A single, humanlike face, inspired by the project's monochrome CRT references.
  const face = ctx.createRadialGradient(width*.43,height*.32,8,width*.5,height*.42,width*.31);
  face.addColorStop(0,'#e5dfd4'); face.addColorStop(.62,'#b9b2a7'); face.addColorStop(1,'#5b5752');
  ctx.fillStyle=face; ctx.beginPath(); ctx.ellipse(width*.5,height*.39+pulse*.002,width*.205,height*.3,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#171514'; ctx.beginPath(); ctx.moveTo(width*.3,height*.31); ctx.quadraticCurveTo(width*.26,height*.08,width*.49,height*.08); ctx.quadraticCurveTo(width*.73,height*.08,width*.71,height*.34); ctx.quadraticCurveTo(width*.63,height*.23,width*.53,height*.24); ctx.quadraticCurveTo(width*.42,height*.19,width*.3,height*.31); ctx.fill();
  ctx.fillStyle='#302b28';
  for (const eyeX of [.425,.575]) { ctx.beginPath(); ctx.ellipse(width*eyeX,height*.39,width*.025,height*.012,0,0,Math.PI*2); ctx.fill(); }
  ctx.strokeStyle='rgba(47,37,33,.72)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(width*.5,height*.39); ctx.lineTo(width*.48,height*.49); ctx.lineTo(width*.52,height*.5); ctx.stroke();
  ctx.strokeStyle='#332724'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(width*.455,height*.56); ctx.quadraticCurveTo(width*.5,height*.585,width*.545,height*.56); ctx.stroke();
  // Pale registration marks suggest the interrupted, looping thought in the source work.
  ctx.strokeStyle='rgba(26,24,22,.56)'; ctx.lineWidth=2;
  for(const [x,y,r] of [[.39,.39,5],[.61,.39,7],[.5,.46,4]]) { ctx.beginPath(); ctx.arc(width*x,height*y,r,0,Math.PI*2); ctx.stroke(); }
  const vignette=ctx.createRadialGradient(width*.5,height*.43,height*.18,width*.5,height*.48,width*.68);
  vignette.addColorStop(.55,'transparent'); vignette.addColorStop(1,'rgba(0,0,0,.72)'); ctx.fillStyle=vignette; ctx.fillRect(0,0,width,height);
};
const renderSignal = (now=0) => {
  if (!signalCanvas || !signalContext || !portraitContext) return;
  if (!motionOff && now-lastSignalFrame < 38) { signalFrame=requestAnimationFrame(renderSignal); return; }
  lastSignalFrame=now;
  const w=signalCanvas.width, h=signalCanvas.height, people=Number(slider?.value || 0);
  const intensity=Math.max(0,(people-1)/5);
  signalContext.fillStyle='#050504'; signalContext.fillRect(0,0,w,h);
  if (people > 0) {
    drawPortrait(portraitContext,w,h,now);
    signalContext.save();
    signalContext.globalAlpha=1;
    signalContext.drawImage(portraitCanvas,0,0);
    if(intensity>0){
      const bands=Math.round(2+intensity*30);
      for(let i=0;i<bands;i++){
        const y=Math.random()*h, bandHeight=2+Math.random()*(5+intensity*34);
        const offset=(Math.random()-.5)*(8+intensity*140);
        signalContext.drawImage(portraitCanvas,0,y,w,bandHeight,offset,y,w,bandHeight);
      }
      signalContext.fillStyle=`rgba(238,228,220,${.035+intensity*.09})`;
      const flecks=Math.floor(90+intensity*1600);
      for(let i=0;i<flecks;i++){
        const size=Math.random()*(1+intensity*3);
        signalContext.fillRect(Math.random()*w,Math.random()*h,size,size);
      }
      if(Math.random()<intensity*.55){const tearY=Math.random()*h;signalContext.fillStyle=`rgba(195,75,70,${.16+intensity*.3})`;signalContext.fillRect(0,tearY,w,2+intensity*9);}
    }
    signalContext.globalAlpha=.12+intensity*.16;
    signalContext.fillStyle='#0d0a08';
    for(let y=1;y<h;y+=4) signalContext.fillRect(0,y,w,1);
    signalContext.restore();
  } else {
    const reflection=signalContext.createLinearGradient(0,0,w,h);
    reflection.addColorStop(0,'rgba(226,212,200,.06)'); reflection.addColorStop(.3,'transparent'); reflection.addColorStop(1,'rgba(226,212,200,.015)');
    signalContext.fillStyle=reflection; signalContext.fillRect(0,0,w,h);
  }
  if(!motionOff && people>0) signalFrame=requestAnimationFrame(renderSignal);
  else signalFrame=0;
};
const slider = document.querySelector('#presence-level');
const output = document.querySelector('#presence-output');
const screen = document.querySelector('#demo-screen');
const signalState = document.querySelector('#signal-state');
const meterFill = document.querySelector('#demo-meter-fill');
const tvLabel = document.querySelector('#tv-label');
if (slider && output && screen) {
const updateDemo = () => {
    const people = Number(slider.value);
    const extraPresence = Math.max(0, people - 1);
    const intensity = extraPresence / 5;
    const description = people === 0 ? 'apagada' : people === 1 ? 'encendida, señal normal' : intensity < .4 ? 'interferencia leve' : intensity < .8 ? 'interferencia progresiva' : 'interferencia intensa';
    const countText = `${people} ${people === 1 ? 'persona' : 'personas'}`;
    screen.dataset.state = people === 0 ? 'off' : people === 1 ? 'normal' : intensity < .8 ? 'unstable' : 'critical';
    screen.style.setProperty('--demo-intensity', intensity.toFixed(2));
    screen.setAttribute('aria-label', `Un televisor ${description}; ${countText}`);
    slider.setAttribute('aria-valuetext', `${countText}, televisor ${description}`);
    output.value = countText;
    output.textContent = countText;
    if (signalState) signalState.textContent = people === 0 ? 'APAGADA' : people === 1 ? 'SEÑAL NORMAL' : intensity < .4 ? 'INTERFERENCIA LEVE' : intensity < .8 ? 'INTERFERENCIA EN AUMENTO' : 'SEÑAL CRÍTICA';
    if (tvLabel) tvLabel.textContent = people === 0 ? 'SIN SEÑAL / APAGADA' : people === 1 ? 'SEÑAL RECIBIDA / NORMAL' : intensity < .4 ? 'INTERFERENCIA / LEVE' : intensity < .8 ? 'INTERFERENCIA / EN AUMENTO' : 'SEÑAL / CASI IRRECONOCIBLE';
    if (meterFill) meterFill.style.width = `${people === 0 ? 0 : 12 + intensity * 88}%`;
  };
  slider.addEventListener('input', () => {
    updateDemo();
    if (signalFrame) cancelAnimationFrame(signalFrame);
    signalFrame = requestAnimationFrame(renderSignal);
  });
  updateDemo();
  renderSignal();
}
const lightbox = document.querySelector('.archive-lightbox');
if (lightbox && typeof lightbox.showModal === 'function') {
  const image = lightbox.querySelector('img');
  const caption = lightbox.querySelector('p');
  document.querySelectorAll('.archive-open').forEach(button => button.addEventListener('click', () => {
    image.src = button.dataset.image;
    image.alt = button.dataset.alt || '';
    caption.textContent = button.dataset.alt || '';
    lightbox.showModal();
  }));
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) lightbox.close();
  });
}
if (rail) rail.dataset.ready = 'true';
