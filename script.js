"use strict";
const WHATSAPP="923217335165";

// Responsive navigation
const menu=document.querySelector(".menu-button");
const nav=document.querySelector("#site-nav");
if(menu&&nav){
 const closeMenu=()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false");menu.setAttribute("aria-label","Open navigation")};
 menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));menu.setAttribute("aria-label",open?"Close navigation":"Open navigation")});
 nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",closeMenu));
 document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMenu()});
 window.addEventListener("resize",()=>{if(innerWidth>850)closeMenu()});
}

// Subtle, truthful homepage count-up. No hidden scroll-reveal sections.
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll("[data-count]").forEach(el=>{
 const number=Number(el.dataset.count);
 if(reduced||!Number.isFinite(number)||!("IntersectionObserver" in window))return;
 const obs=new IntersectionObserver(entries=>{if(!entries.some(e=>e.isIntersecting))return;obs.disconnect();
 const start=performance.now();
 function tick(now){const f=Math.min(1,(now-start)/500);el.textContent=String(Math.round(number*(1-(1-f)**2)));if(f<1)requestAnimationFrame(tick)}
 requestAnimationFrame(tick);},{threshold:.5});
 obs.observe(el);
});

// Distribution: filter by brand; deep links from home open the correct catalogue.
const filters=[...document.querySelectorAll("[data-filter]")];
const panels=[...document.querySelectorAll("[data-brand]")];
if(filters.length&&panels.length){
 const valid=new Set(["all",...panels.map(p=>p.dataset.brand)]);
 function showBrand(key,updateHash=false){
  if(!valid.has(key))key="all";
  filters.forEach(b=>{const on=b.dataset.filter===key;b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on))});
  panels.forEach(p=>p.hidden=key!=="all"&&p.dataset.brand!==key);
  const count=panels.filter(p=>!p.hidden).length;
  document.querySelector("#brand-count").textContent="Showing "+count+(count===1?" brand":" brands");
  if(updateHash)history.replaceState(null,"",key==="all"?location.pathname+location.search:"#"+key);
 }
 filters.forEach(b=>b.addEventListener("click",()=>showBrand(b.dataset.filter,true)));
 showBrand(location.hash.slice(1)||"all");
 window.addEventListener("hashchange",()=>showBrand(location.hash.slice(1)||"all"));
}

// Interactive ordering and launch journeys. All steps can be chosen directly.
const journeys={
 distribution:{label:"Product distribution",link:"distribution.html",linkLabel:"Explore product ranges →",steps:[
  ["Enquire","Tell us what you need.","Share your business, preferred brand, product needs and approximate quantities. We can help identify the current options.",["Business and product requirements","Preferred brand and quantities","Delivery location"]],
  ["Confirm","Confirm the details.","Discuss the current range, pack sizes, availability and commercial terms before placing an order.",["Current stock and pack sizes","Price and payment terms","Delivery arrangements"]],
  ["Order","Place your order.","Once the details are agreed, confirm the products and quantities directly with A&A Traders.",["Agreed items and quantities","Order confirmation","Delivery information"]],
  ["Receive","Receive your products.","Receive the confirmed order according to the agreed arrangements, and contact the team with any questions.",["Delivery according to agreed terms","Check the order on receipt","Discuss future requirements"]]
 ]},
 launch:{label:"Launch consultancy",link:"consultancy.html",linkLabel:"Explore launch consultancy →",steps:[
  ["Concept","Share your product concept.","Tell us what you are developing, the intended customer and your current stage.",["Product idea","Target audience","Proposed timeline"]],
  ["Assess","Discuss market readiness.","Explore the category, commercial objectives and the questions that need to be answered.",["Competitive environment","Pricing considerations","Business goals"]],
  ["Plan","Explore your route to market.","Discuss suitable sales channels, distribution options and practical launch considerations.",["Target channels","Launch priorities","Execution considerations"]],
  ["Scope","Agree the next steps.","Define what support is needed and discuss the scope, timing and commercial terms.",["Agreed scope","Next actions","Timeline discussion"]]
 ]}
};
const journeyTabs=[...document.querySelectorAll("[data-journey]")],stepButtons=[...document.querySelectorAll("[data-step]")];
if(journeyTabs.length&&stepButtons.length){
 let mode=new URLSearchParams(location.search).get("path")==="launch"?"launch":"distribution",step=0;
 const previous=document.querySelector("#prev-step"),next=document.querySelector("#next-step");
 function showStep(){
  const data=journeys[mode],s=data.steps[step];
  journeyTabs.forEach(b=>{const on=b.dataset.journey===mode;b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on))});
  stepButtons.forEach((b,i)=>{b.querySelector("span").textContent=data.steps[i][0];b.classList.toggle("active",i===step);b.classList.toggle("done",i<step);b.setAttribute("aria-pressed",String(i===step))});
  document.querySelector("#progress-fill").style.width=(step/(data.steps.length-1)*100)+"%";
  document.querySelector("#visual-number").textContent=String(step+1).padStart(2,"0");
  document.querySelector("#step-indicator").textContent="STEP "+(step+1)+" OF "+data.steps.length;
  document.querySelector("#journey-label").textContent=data.label;
  const icons={
   distribution:['M21 11a9 9 0 0 1-9 9 10 10 0 0 1-4-.9L3 21l1.8-5A9 9 0 1 1 21 11z M8 11h.01M12 11h.01M16 11h.01','M5 12l5 5L20 7','M4 7l8-4 8 4v10l-8 4-8-4z M4 7l8 4 8-4M12 11v10','M3 6h12v11H3zM15 10h4l3 4v3h-7 M7 19h.01M19 19h.01'],
   launch:['M12 3a9 9 0 0 1 9 9 9 9 0 0 1-9 9 9 9 0 0 1-9-9 9 9 0 0 1 9-9zM12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8z','M4 20V4M4 20h16M8 16l4-5 4 2 4-7','M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5','M5 12l5 5L20 7']
  };
  const visual=document.querySelector(".journey-icon");
  if(visual){visual.innerHTML='<path d="'+icons[mode][step]+'"/>'}
  document.querySelector("#step-title").textContent=s[1];
  document.querySelector("#step-description").textContent=s[2];
  const list=document.querySelector("#step-points");list.replaceChildren(...s[3].map(t=>{const li=document.createElement("li");li.textContent=t;return li}));
  previous.disabled=step===0;next.disabled=step===data.steps.length-1;
  const link=document.querySelector("#journey-link");link.href=data.link;link.textContent=data.linkLabel;
 }
 journeyTabs.forEach(b=>b.addEventListener("click",()=>{mode=b.dataset.journey;step=0;showStep()}));
 stepButtons.forEach(b=>b.addEventListener("click",()=>{step=Number(b.dataset.step);showStep()}));
 previous.addEventListener("click",()=>{if(step>0){step--;showStep()}});
 next.addEventListener("click",()=>{if(step<3){step++;showStep()}});
 showStep();
}

// Contact form: create a WhatsApp message, never send automatically.
const form=document.querySelector("#enquiry-form");
if(form){
 const topic=form.elements.topic,preview=document.querySelector("#message-preview"),status=document.querySelector("#form-status");
 const param=new URLSearchParams(location.search).get("topic");
 if(param&&[...topic.options].some(o=>o.value===param))topic.value=param;
 function makeMessage(){
  const f=new FormData(form),clean=k=>String(f.get(k)||"").trim();
  const type=topic.value?topic.options[topic.selectedIndex].text:"Not selected";
  const lines=["Hello A&A Traders,","I have a business enquiry.","","Name: "+(clean("name")||"—"),"Business: "+(clean("business")||"—"),"Enquiry: "+type];
  if(clean("phone"))lines.push("Phone: "+clean("phone"));
  lines.push("","Requirements: "+(clean("message")||"—"));
  return lines.join("\n");
 }
 function updatePreview(){preview.textContent=makeMessage()}
 form.addEventListener("input",updatePreview);form.addEventListener("change",updatePreview);updatePreview();
 form.addEventListener("submit",event=>{
  event.preventDefault();
  if(!form.reportValidity())return;
  const msg=makeMessage(),url="https://wa.me/"+WHATSAPP+"?text="+encodeURIComponent(msg);
  // Same-tab navigation avoids popup-blocker problems; user still presses Send in WhatsApp.
  status.textContent="Opening WhatsApp. Review your message there before sending.";
  window.location.assign(url);
 });
}
