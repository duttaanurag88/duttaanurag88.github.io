const menu=document.querySelector('.menu');const links=document.querySelector('.links');menu?.addEventListener('click',()=>{const open=links.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});document.querySelectorAll('.links a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');menu?.setAttribute('aria-expanded','false');}));document.getElementById('year').textContent=new Date().getFullYear();const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.12});document.querySelectorAll('.section,.project,.journey-inner,.hero-copy,.art').forEach(el=>{el.classList.add('reveal');observer.observe(el);});

// Rotating developer-role typing effect.
const roleNode = document.getElementById('typed-role');
if (roleNode && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const roles = ['Software Developer', 'Web Developer', 'Problem Solver', 'Lifelong Learner'];
  let roleIndex = 0, charIndex = roles[0].length, deleting = true;
  const type = () => {
    const current = roles[roleIndex];
    if (deleting) {
      charIndex--;
      roleNode.textContent = current.slice(0, Math.max(0, charIndex));
      if (charIndex <= 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; }
      setTimeout(type, 55);
    } else {
      const next = roles[roleIndex];
      charIndex++;
      roleNode.textContent = next.slice(0, charIndex);
      if (charIndex >= next.length) { deleting = true; setTimeout(type, 1450); }
      else setTimeout(type, 85);
    }
  };
  setTimeout(type, 1700);
}
