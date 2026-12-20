import { supabase } from "./supabase-client.js";

const menu=document.querySelector(".menu-toggle");
const nav=document.querySelector("#main-nav");
if(menu&&nav){menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false")}));}

const form=document.querySelector("#inquiry-form");
if(form){
  const status=document.querySelector("#form-status");
  const submit=form.querySelector('button[type="submit"]');
  const started=Date.now();
  form.addEventListener("submit",async e=>{
    e.preventDefault();
    if(form.elements.company_website?.value){status.textContent="Thanks. Your enquiry has been received.";return;}
    const values=Object.fromEntries(new FormData(form).entries());
    const serviceMap={
      "Paid advertising":"social_media_marketing",
      "Reels & short-form video":"content_and_creative",
      "Creative production":"content_and_creative",
      "AI ad production":"ai_and_automation",
      "Something else":"other"
    };
    const payload={
      full_name:String(values.name||"").trim(),
      email:String(values.email||"").trim(),
      service_interest:serviceMap[values.service]||"other",
      message:String(values.message||"").trim(),
      source:"website",
      status:"new"
    };
    if(payload.full_name.length<2||payload.message.length<10){status.textContent="Please enter your name and a message of at least 10 characters.";return;}
    if(Date.now()-started<1800){status.textContent="Please take a moment to review your enquiry before sending.";return;}
    submit.disabled=true;submit.textContent="Sending…";status.textContent="Sending your enquiry securely…";
    try{
      const {error}=await supabase.from("website_inquiries").insert(payload);
      if(error) throw error;
      form.reset();status.textContent="Enquiry received. The NEXORA team will be in touch.";status.style.color="#d5ff83";
    }catch(err){console.error("NEXORA enquiry:",err);status.textContent="We couldn't send that just now. Please email hello@nexora.agency.";status.style.color="#ffb6b6";}
    finally{submit.disabled=false;submit.textContent="Send project enquiry ↗";}
  });
}
const art=document.querySelector(".hero-art");
if(art&&matchMedia("(pointer:fine)").matches&&!matchMedia("(prefers-reduced-motion:reduce)").matches){art.addEventListener("pointermove",e=>{const r=art.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5;const y=(e.clientY-r.top)/r.height-.5;const card=art.querySelector(".glass-card");card.style.transform="rotateY("+(-12+x*12)+"deg) rotateX("+(7-y*10)+"deg)";});art.addEventListener("pointerleave",()=>{art.querySelector(".glass-card").style.transform="rotateY(-12deg) rotateX(7deg)";});}
