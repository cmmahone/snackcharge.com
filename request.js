// Shared by power-banks.html, snacks-drinks.html and coffee.html: pill tabs, Add to request, and the request form.
// A page needs one <section class="items" data-noun data-place> with .pills and .card articles.
const $=s=>document.querySelector(s),section=$('.items'),noun=section.dataset.noun,place=section.dataset.place,list=section.querySelector('h2').textContent.replace('Our ','');
document.body.insertAdjacentHTML('beforeend',`<div class="cart" id="cart" hidden><span role="status"></span><button type="button" class="clear" data-clear>Clear</button><button type="button" data-order>Review request</button></div>
<dialog id="order" aria-labelledby="order-title">
<div class="top"><h2 id="order-title">Your request</h2><button type="button" class="x" aria-label="Close">×</button></div>
<div id="empty"><p>You haven’t picked a ${noun} yet.</p><button type="button" id="browse">See ${list}</button></div>
<ul id="lines"></ul>
<button type="button" class="clear" id="clear-all" data-clear>Clear all</button>
<form id="details"><p>No account or payment needed. We’ll reach out within 24 hours to confirm your request. We currently serve Greater Philadelphia and the Washington, DC area.</p>
<fieldset><legend>Your details</legend>
<label class="wide"><span>Name <b class="star" aria-hidden="true">*</b></span><input required name="name" maxlength="100" autocomplete="name"></label>
<label><span>Email <b class="star" aria-hidden="true">*</b></span><input required name="email" maxlength="254" type="email" autocomplete="email"></label>
<label><span>Phone <b class="star" aria-hidden="true">*</b></span><input required name="phone" maxlength="40" type="tel" autocomplete="tel" minlength="7"></label></fieldset>
<fieldset><legend>${place}</legend>
<label class="wide"><span>${place} name <b class="star" aria-hidden="true">*</b></span><input required name="venue" maxlength="120" autocomplete="organization"></label>
<label class="wide"><span>Street address <b class="star" aria-hidden="true">*</b></span><input required name="street" maxlength="160" autocomplete="address-line1"></label>
<div class="pair wide"><label>Suite or unit<input name="unit" maxlength="60" autocomplete="address-line2"></label>
<label><span>ZIP code <b class="star" aria-hidden="true">*</b></span><input required name="zip" autocomplete="postal-code" inputmode="numeric" pattern="[0-9]{5}" maxlength="5" title="5-digit ZIP code"></label></div>
<div class="pair wide"><label><span>City <b class="star" aria-hidden="true">*</b></span><input required name="city" maxlength="80" autocomplete="address-level2"></label>
<label><span>State <b class="star" aria-hidden="true">*</b></span><input required name="state" maxlength="40" autocomplete="address-level1"></label></div>
<label class="wide">Notes<textarea name="notes" maxlength="2000"></textarea></label></fieldset>
<button>Send request</button></form>
<div id="done" hidden><h3>Request sent</h3><p>Thanks! We’ll reach out within 24 hours to confirm the details.</p><p id="mailed">We emailed a confirmation to <strong></strong>. If you don’t see it, check your spam folder.</p><button type="button" id="finish">Done</button></div>
<div id="sent" hidden><h3>One last step</h3><p>Press send in your email app to finish. We’ll reach out within 24 hours to confirm your request.</p><p>If your email app didn’t open, send the text below to <a href="mailto:info@snackcharge.com">info@snackcharge.com</a>.</p><textarea readonly aria-label="Request ready to copy"></textarea><button type="button" id="back">Edit request</button></div>
</dialog>`);
const dialog=$('#order'),details=$('#details'),sent=$('#sent'),done=$('#done'),cards=[...document.querySelectorAll('.card')];
const names=cards.map(c=>c.querySelector('h4').textContent);
// One request is shared by every service page. Pictures are saved too, so a page can show machines picked on another page.
let cart={},pics={};
try{
 const saved=JSON.parse(localStorage.getItem('order'))||{},old=JSON.parse(localStorage.getItem('order-pics'))||{};
 for(const n in saved)if(/^[A-Za-z0-9 ]{1,30}$/.test(n)&&Number.isInteger(saved[n])&&saved[n]>0&&saved[n]<100){cart[n]=saved[n];if(/^[\w-]+\.(png|jpg)$/.test(old[n]))pics[n]=old[n]}
}catch{}
cards.forEach((c,i)=>pics[names[i]]=c.querySelector('img').getAttribute('src'));
const all=[...new Set([...names,...Object.keys(cart)])],word=n=>(Object.keys(cart).every(k=>names.includes(k))?noun:'machine')+(n===1?'':'s');
const stepper=n=>{
 const d=document.createElement('div');d.className='qty';d.dataset.name=n;
 d.innerHTML=`<button type="button" data-step="-1" aria-label="Remove one ${n}">−</button><output></output><button type="button" data-step="1" aria-label="Add one ${n}">+</button>`;
 return d;
};
cards.forEach((c,i)=>{
 const add=document.createElement('button');add.type='button';add.className='btn add';add.textContent='Add to request';add.dataset.name=names[i];add.setAttribute('aria-label','Add '+names[i]+' to request');
 c.append(add,stepper(names[i]));
});
$('#lines').append(...all.map(n=>{
 const li=document.createElement('li'),img=new Image,b=document.createElement('strong'),info=document.createElement('div'),x=document.createElement('button');
 x.type='button';x.className='clear';x.dataset.remove=n;x.textContent='Remove';x.setAttribute('aria-label','Remove '+n);info.append(b,x);
 img.alt='';if(pics[n])img.src=pics[n];else img.style.visibility='hidden';b.textContent=n;li.dataset.line=n;li.append(img,info,stepper(n));return li;
}));
const total=()=>Object.values(cart).reduce((a,b)=>a+b,0);
function render(){
 const count=total();
 document.querySelectorAll('.qty').forEach(q=>{const n=cart[q.dataset.name]||0;q.querySelector('output').textContent=n;q.lastChild.disabled=n>98;if(q.closest('.card'))q.hidden=!n});
 document.querySelectorAll('.add').forEach(b=>b.hidden=!!cart[b.dataset.name]);
 document.querySelectorAll('[data-line]').forEach(l=>l.hidden=!cart[l.dataset.line]);
 $('#cart').hidden=!count;$('#cart span').innerHTML=count+' '+word(count)+'<span class="wide-only"> added</span>';
 $('#clear-all').hidden=!count||!sent.hidden;$('#empty').hidden=!!count||!done.hidden;details.hidden=!count||!sent.hidden;
 try{localStorage.setItem('order',JSON.stringify(cart));localStorage.setItem('order-pics',JSON.stringify(pics))}catch{}
}
function change(n,by){const q=(cart[n]||0)+by;if(q>0)cart[n]=Math.min(q,99);else delete cart[n];sent.hidden=done.hidden=true;render()}
document.addEventListener('click',e=>{
 const step=e.target.closest('[data-step]'),add=e.target.closest('.add'),open=e.target.closest('[data-order]'),remove=e.target.closest('[data-remove]'),clear=e.target.closest('[data-clear]');
 if(add){change(add.dataset.name,1);add.nextSibling.lastChild.focus()}
 if(step){const q=step.parentNode;change(q.dataset.name,Number(step.dataset.step));if(q.hidden)q.previousSibling.focus()}
 if(remove||clear){if(remove)delete cart[remove.dataset.remove];else cart={};sent.hidden=done.hidden=true;render();(dialog.open?total()?$('.x'):$('#browse'):tabs[0]).focus({preventScroll:true})}
 if(open){e.preventDefault();sent.hidden=done.hidden=true;render();dialog.showModal();dialog.scrollTop=0}
 if(e.target===dialog||e.target.closest('.x'))dialog.close();
});
$('#browse').onclick=()=>{dialog.close();section.scrollIntoView()};
$('#finish').onclick=()=>dialog.close();
$('#back').onclick=()=>{sent.hidden=true;render()};
const tabs=[...document.querySelectorAll('.pills a')];
const show=hash=>tabs.forEach(a=>{const on=a.hash===hash;on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current');$(a.hash).hidden=!on});
tabs.forEach(a=>a.onclick=e=>{e.preventDefault();show(a.hash)});
show(tabs.some(a=>a.hash===location.hash)?location.hash:tabs[0].hash);
// Fills city and state from the ZIP code, never over something the visitor typed. If the lookup fails, they type it.
const {zip,city,state}=details.elements,filled=new Map([[city,''],[state,'']]);
zip.oninput=async()=>{
 for(const [box,was] of filled)if(box.value===was){box.value='';filled.set(box,'')}
 const code=zip.value;
 if(!/^\d{5}$/.test(code))return;
 try{
  const place=(await (await fetch('https://api.zippopotam.us/us/'+code,{signal:AbortSignal.timeout(5000)})).json()).places[0];
  if(zip.value===code)for(const [box,key] of [[city,'place name'],[state,'state abbreviation']])if(!box.value){box.value=place[key];filled.set(box,place[key])}
 }catch{}
};
// Sends to worker/request.js. If that fails, falls back to the visitor's own email app so no request is lost.
details.onsubmit=async e=>{
 e.preventDefault();
 const d=Object.fromEntries(new FormData(details)),count=total(),button=details.querySelector('button');
 const text=['Request: '+count+' '+word(count),...Object.entries(cart).map(([n,q])=>q+' x '+n),'',
  'Name: '+d.name,'Email: '+d.email,'Phone: '+d.phone,'',place+': '+d.venue,'Address: '+d.street+(d.unit?', '+d.unit:''),d.city+', '+d.state+' '+d.zip,...(d.notes?['','Notes: '+d.notes]:[])].join('\n');
 button.disabled=true;button.textContent='Sending…';
 try{
  const r=await fetch('https://api.snackcharge.com/',{method:'POST',body:JSON.stringify({...d,stations:cart}),signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw r.status;
  const {confirmed}=await r.json();
  $('#mailed').hidden=!confirmed;$('#mailed strong').textContent=d.email;
  cart={};details.reset();done.hidden=false;render();
 }catch{
  sent.querySelector('textarea').value=text;sent.hidden=false;render();
  location.href='mailto:info@snackcharge.com?subject='+encodeURIComponent('SnackCharge request: '+d.venue)+'&body='+encodeURIComponent(text.replaceAll('\n','\r\n'));
 }
 button.disabled=false;button.textContent='Send request';dialog.scrollTop=0;
};
render();
