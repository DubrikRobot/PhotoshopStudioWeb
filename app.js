"use strict";
const services=[
 {id:"retouch",name:"Ретушь фотографий",detail:"Кожа, свет и цвет"},
 {id:"montage",name:"Фотомонтаж",detail:"Фон и объекты"},
 {id:"psd",name:"Работа с PSD",detail:"Слои, маски, макеты"},
 {id:"design",name:"Графический дизайн",detail:"Баннеры и визуалы"},
 {id:"documents",name:"Редактирование документов",detail:"PDF, Word, Excel и сканы"},
 {id:"other",name:"Другая задача",detail:"Индивидуально"}
];
const tg=window.Telegram?.WebApp;
const telegram=Boolean(tg && tg.platform && tg.platform!=="unknown");
if(telegram){try{tg.ready();tg.expand();tg.setHeaderColor("#0b0d12");tg.setBackgroundColor("#0b0d12");}catch(e){console.warn("Telegram settings unavailable")}}
const $=id=>document.getElementById(id);
const select=$("service");
const slides=[
 ["","Студийный портрет в синих очках"],
 ["whale","Фотомонтаж с китом над горами"],
 ["shoe","Рекламная композиция с кроссовком"]
];
let slide=0;
function switchSlide(step){
 slide=(slide+step+slides.length)%slides.length;
 const [style,title]=slides[slide];
 $("cover").className="cover "+style;
 $("cover").setAttribute("aria-label",title);
 $("slide-label").textContent="0"+(slide+1)+" / 03";
}
$("prev").onclick=()=>switchSlide(-1);
$("next").onclick=()=>switchSlide(1);
function symbol(id){
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
 svg.setAttribute("class","icon");
 svg.setAttribute("aria-hidden","true");
 const use=document.createElementNS(svg.namespaceURI,"use");
 use.setAttribute("href","#i-"+id);
 svg.append(use);
 return svg;
}
for(const service of services){
 const option=document.createElement("option");option.value=service.id;option.textContent=service.name;select.append(option);
 if(service.id==="other")continue;
 const button=document.createElement("button");button.className="service-card";button.type="button";button.dataset.service=service.id;
 const icon=document.createElement("span");icon.className="service-icon";icon.append(symbol(service.id));
 const content=document.createElement("div");const title=document.createElement("b");title.textContent=service.name;
 const meta=document.createElement("small");meta.textContent=service.detail;content.append(title,meta);button.append(icon,content,symbol("arr"));
 button.addEventListener("click",()=>{select.value=service.id;nav("order")});$("service-list").append(button);
}
select.value="other";
const screens=["home","portfolio","order","contact"];
function nav(name,updateHash=true){if(!screens.includes(name))name="home";
 for(const id of screens)$(id).hidden=id!==name;
 document.querySelectorAll(".bottom-nav button").forEach(b=>{b.classList.toggle("active",b.dataset.nav===name);if(b.dataset.nav===name)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
 if(updateHash && location.hash!=="#"+name){history.pushState(null,"","#"+name)}
 window.scrollTo({top:0,behavior:"instant"});
}
document.querySelectorAll("[data-nav]").forEach(b=>b.addEventListener("click",e=>{e.preventDefault();if(b.dataset.kind)select.value=b.dataset.kind;nav(b.dataset.nav)}));
window.addEventListener("hashchange",()=>nav(location.hash.slice(1),false));nav(location.hash.slice(1),false);
$("contact-telegram").addEventListener("click",event=>{
 if(!telegram || typeof tg.openTelegramLink!=="function")return;
 try{
  tg.openTelegramLink(event.currentTarget.href);
  event.preventDefault();
 }catch(error){
  // Let the browser follow the link if Telegram cannot handle it.
 }
});
document.querySelectorAll("[data-compare]").forEach(compare=>{const range=compare.querySelector("input");const change=()=>compare.style.setProperty("--split",range.value+"%");range.addEventListener("input",change);change()});
document.querySelectorAll("[data-filter]").forEach(button=>button.addEventListener("click",()=>{const filter=button.dataset.filter;document.querySelectorAll("[data-filter]").forEach(b=>{b.classList.toggle("active",b===button);b.setAttribute("aria-pressed",String(b===button))});document.querySelectorAll("[data-category]").forEach(el=>el.hidden=filter!=="all" && el.dataset.category!==filter)}));
$("description").addEventListener("input",()=>{$("char-count").textContent=$("description").value.length+"/1200"});
const handoff=$("handoff");
const direct=telegram && typeof tg.sendData==="function" && !tg.initData;
if(!direct)$("submit-label").textContent="Продолжить в Telegram";
$("description").addEventListener("input",()=>{$("form-status").hidden=true});
const preview=$("preview");
for(const card of document.querySelectorAll(".work:not(.wide)")){
 const open=document.createElement("button");
 open.className="open-work";
 open.type="button";
 open.setAttribute("aria-label","Увеличить: "+card.querySelector("b").textContent);
 open.addEventListener("click",()=>{
  $("preview-title").textContent=card.querySelector("b").textContent;
  preview.querySelector("p").textContent=card.querySelector("small").textContent;
  preview.querySelector(".photo").replaceWith(card.querySelector(".photo").cloneNode(true));
  preview.dataset.service=card.dataset.category;
  preview.showModal();
 });
 card.append(open);
}
$("preview-order").addEventListener("click",()=>{
 select.value=preview.dataset.service;
 preview.close();
 nav("order");
});
function offerCopy(payload){$("handoff-text").value="PS_ORDER:"+JSON.stringify(payload);$("copy-status").textContent="";handoff.showModal()}
$("order-form").addEventListener("submit",event=>{
 event.preventDefault();
 const payload={v:1,kind:select.value,desc:$("description").value.trim()};
 if(!payload.desc){$("form-status").hidden=false;$("form-status").textContent="Опишите задачу.";return}
 const json=JSON.stringify(payload);
 if(new TextEncoder().encode(json).length>4096){$("form-status").hidden=false;$("form-status").textContent="Сократите описание заявки.";return}
 if(direct){try{tg.sendData(json);return}catch(error){console.warn("Direct handoff unavailable")}}
 offerCopy(payload);
});
$("copy-order").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("handoff-text").value);$("copy-status").textContent="Заявка скопирована. Откройте бота и вставьте её."}catch(e){$("handoff-text").focus();$("handoff-text").select();$("copy-status").textContent="Текст выделен. Скопируйте его вручную."}});
$("close-handoff").addEventListener("click",()=>handoff.close());
