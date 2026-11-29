// Nexora website interactions. Set this only after the agency email is verified.
const NEXORA_CONTACT_EMAIL = ""; // e.g. "hello@your-verified-domain.com"
const menuButton = document.querySelector(".menu");
const mobileNav = document.querySelector("#mobile-nav");

menuButton?.addEventListener("click", () => {
  const open = mobileNav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});
mobileNav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  mobileNav.classList.remove("open");
  menuButton?.setAttribute("aria-expanded", "false");
  menuButton?.setAttribute("aria-label", "Open navigation");
}));
document.querySelector("#year").textContent = new Date().getFullYear();

const form = document.querySelector("#contact-form");
const statusText = document.querySelector("#form-status");
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const email = String(data.get("email") || "").trim();
  const message = String(data.get("message") || "").trim();
  if (!name || !email || !message) {
    statusText.textContent = "Please complete your name, email and project message.";
    return;
  }
  if (!NEXORA_CONTACT_EMAIL) {
    statusText.textContent = "Thank you. The form is ready, but Nexora's verified contact email must be configured before inquiries can be sent.";
    return;
  }
  const subject = encodeURIComponent("Nexora website inquiry — " + name);
  const body = encodeURIComponent(
    "Name: " + name + "\nBusiness: " + (data.get("business") || "Not provided") +
    "\nEmail: " + email + "\nPhone: " + (data.get("phone") || "Not provided") +
    "\nService: " + (data.get("service") || "Not selected") +
    "\n\nProject details:\n" + message
  );
  window.location.href = "mailto:" + NEXORA_CONTACT_EMAIL + "?subject=" + subject + "&body=" + body;
  statusText.textContent = "Your email app should open with the inquiry prepared. Review and send it.";
});
document.querySelectorAll('a[href^="#"]').forEach((anchor) => anchor.addEventListener("click", (event) => {
  const target = document.querySelector(anchor.getAttribute("href"));
  if (!target) return;
  event.preventDefault();
  target.scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
}));

// Immersive motion layer: pointer depth, scroll reveals and ambient particles.
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const heroArt = document.querySelector(".hero-art");
  const tiltItems = document.querySelectorAll(".service, .work-grid > article, .steps article, .advantages article, .industry-grid > div, .capabilities > div");

  if (!reduceMotion && finePointer) {
    heroArt?.addEventListener("pointermove", (event) => {
      const rect = heroArt.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      heroArt.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 6}deg)`;
      heroArt.style.setProperty("--pointer-x", `${x * 12}px`);
      heroArt.style.setProperty("--pointer-y", `${y * 12}px`);
    });
    heroArt?.addEventListener("pointerleave", () => {
      heroArt.style.transform = "";
      heroArt.style.setProperty("--pointer-x", "0px");
      heroArt.style.setProperty("--pointer-y", "0px");
    });
    tiltItems.forEach((item) => {
      item.addEventListener("pointermove", (event) => {
        const rect = item.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        const strength = item.matches(".service,.work-grid > article") ? 5 : 2.5;
        item.style.transform = `perspective(900px) rotateX(${-y * strength}deg) rotateY(${x * strength}deg) translateY(-2px)`;
        item.style.setProperty("--shine-x", `${(x + .5) * 100}%`);
        item.style.setProperty("--shine-y", `${(y + .5) * 100}%`);
      });
      item.addEventListener("pointerleave", () => { item.style.transform = ""; });
    });
  }

  if ("IntersectionObserver" in window) {
    const targets = document.querySelectorAll(".section-head,.service,.why-copy,.advantages article,.steps article,.work-grid > article,.industry-grid > div,.closing,.contact-grid");
    targets.forEach((item) => item.classList.add("js-reveal"));
    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          activeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: .12, rootMargin: "0px 0px -35px 0px" });
    targets.forEach((item) => observer.observe(item));
  }


// Procedural 3D metallic sphere rendered directly with WebGL (no library/download).
(() => {
 const art=document.querySelector(".hero-art"),canvas=document.querySelector(".hero-webgl-canvas");
 if(!art||!canvas)return;
 const gl=canvas.getContext("webgl",{alpha:true,antialias:true,powerPreference:"low-power"});
 if(!gl)return;
 const vertex='attribute vec2 position; void main(){gl_Position=vec4(position,0.0,1.0);}';
 const fragment=[
 'precision highp float; uniform vec2 resolution; uniform float time; uniform vec2 pointer;',
 'vec3 ry(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}',
 'vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}',
 'void main(){',
 'vec2 uv=(gl_FragCoord.xy-.5*resolution)/min(resolution.x,resolution.y); float radius=.305;',
 'vec3 ro=vec3(0.0,0.0,2.6),rd=normalize(vec3(uv,-1.75));',
 'float b=dot(ro,rd),c=dot(ro,ro)-radius*radius,h=b*b-c;if(h<0.0)discard;',
 'float t=-b-sqrt(h);vec3 p=ro+rd*t,n=normalize(p);',
 'n=rx(ry(n,time*.22+pointer.x*.25),-.18+pointer.y*.18);',
 'vec3 light=normalize(vec3(-.65,.8,.95)),fill=normalize(vec3(.85,-.3,.5));',
 'float diffuse=max(dot(n,light),0.0),rim=pow(1.0-max(dot(n,normalize(-rd)),0.0),2.2);',
 'float spec=pow(max(dot(reflect(-light,n),normalize(-rd)),0.0),46.0);',
 'float bands=sin((n.y+n.x*.24)*18.0+sin(n.z*8.0+time*.22))*.5+.5;',
 'vec3 deep=vec3(.008,.025,.085),blue=vec3(.025,.19,.58),cyan=vec3(.12,.52,.95);',
 'vec3 color=mix(deep,blue,smoothstep(-.5,.8,n.y*.7+n.x*.25));',
 'color=mix(color,cyan,pow(max(n.x*.45+n.y*.8,0.0),3.0)*.36);',
 'color+=vec3(.025,.11,.25)*bands*.15;color*=.38+diffuse*.85+max(dot(n,fill),0.0)*.16;',
 'color+=vec3(.24,.58,1.0)*spec*.95;color+=vec3(.04,.28,.75)*rim*.72;',
 'float edge=1.0-smoothstep(radius-.006,radius+.003,length(uv));color+=vec3(.13,.42,.95)*edge*.7;',
 'float alpha=clamp(.78+rim*.2+edge*.2,0.0,1.0);gl_FragColor=vec4(color*alpha,alpha);}'
 ].join('\n');
 const compile=(type,source)=>{const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null;}return shader;};
 const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);if(!vs||!fs)return;
 const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
 gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
 const pos=gl.getAttribLocation(program,"position");gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
 const res=gl.getUniformLocation(program,"resolution"),tm=gl.getUniformLocation(program,"time"),ptr=gl.getUniformLocation(program,"pointer");
 const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches,cursor={x:0,y:0};let start=performance.now(),frame=0,visible=true;
 const resize=()=>{const r=art.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,1.5);canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d));gl.viewport(0,0,canvas.width,canvas.height);};
 const render=now=>{if(!visible)return;gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(res,canvas.width,canvas.height);gl.uniform1f(tm,reduce?0:(now-start)/1000);gl.uniform2f(ptr,cursor.x,cursor.y);gl.drawArrays(gl.TRIANGLES,0,6);if(!reduce)frame=requestAnimationFrame(render);};
 if(window.ResizeObserver){new ResizeObserver(resize).observe(art);}else{window.addEventListener("resize",resize,{passive:true});}
 art.addEventListener("pointermove",e=>{const r=art.getBoundingClientRect();cursor.x=(e.clientX-r.left)/r.width-.5;cursor.y=(e.clientY-r.top)/r.height-.5;},{passive:true});
 art.addEventListener("pointerleave",()=>{cursor.x=0;cursor.y=0;});
 document.addEventListener("visibilitychange",()=>{visible=!document.hidden;if(visible&&!reduce){start=performance.now();frame=requestAnimationFrame(render);}else cancelAnimationFrame(frame);});
 resize();art.classList.add("webgl-ready");render(performance.now());
})();

  const canvas = document.querySelector(".nexora-particle-scene");
  const context = canvas?.getContext("2d", { alpha: true });
  if (!canvas || !context || reduceMotion) return;
  let width = 0, height = 0, frame = 0, particles = [];
  const pointer = { x: -1000, y: -1000 };
  const createParticles = () => {
    const count = Math.min(46, Math.max(18, Math.round(width / 28)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18,
      radius: Math.random() * 1.5 + .45, phase: Math.random() * Math.PI * 2
    }));
  };
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    createParticles();
  };
  const draw = () => {
    context.clearRect(0, 0, width, height);
    particles.forEach((p, index) => {
      p.x += p.vx; p.y += p.vy; p.phase += .008;
      if (p.x < -10) p.x = width + 10; if (p.x > width + 10) p.x = -10;
      if (p.y < -10) p.y = height + 10; if (p.y > height + 10) p.y = -10;
      const dx = pointer.x - p.x, dy = pointer.y - p.y, distance = Math.hypot(dx, dy);
      if (distance < 130 && distance > 0) { p.x -= dx / distance * .12; p.y -= dy / distance * .12; }
      const alpha = .18 + (Math.sin(p.phase) + 1) * .11;
      context.beginPath(); context.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      context.fillStyle = `rgba(105,160,255,${alpha})`; context.fill();
      for (let j = index + 1; j < particles.length; j++) {
        const q = particles[j], gap = Math.hypot(p.x - q.x, p.y - q.y);
        if (gap < 105) {
          context.beginPath(); context.moveTo(p.x, p.y); context.lineTo(q.x, q.y);
          context.strokeStyle = `rgba(67,136,255,${(1 - gap / 105) * .09})`; context.lineWidth = .7; context.stroke();
        }
      }
    });
    frame = window.requestAnimationFrame(draw);
  };
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", (event) => { pointer.x = event.clientX; pointer.y = event.clientY; }, { passive: true });
  resize(); draw();
  window.addEventListener("pagehide", () => window.cancelAnimationFrame(frame), { once: true });
})();
