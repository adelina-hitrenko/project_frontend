// перевіряємо email, коли поле втрачає фокус
const email=document.querySelector('#email');
email?.addEventListener('blur',()=>{
 document.querySelector('#email-error').textContent=email.value&&!email.validity.valid?'Перевір адресу: наприклад, name@gmail.com.':'';
});
const form=document.querySelector('#booking-form');
const dateInput=form?.querySelector('[name="date"]');
if(dateInput) {
 const today=new Date().toLocaleDateString('en-CA');
 dateInput.min=today;dateInput.value=today;
}
form?.addEventListener('submit',event=>{
 event.preventDefault();
 const values=new FormData(form);
 const result=document.querySelector('#form-result');
 result.hidden=false;
 result.textContent=`${values.get('name')}, дані перевірено: ${values.get('date')} о ${values.get('time')}, гостей: ${values.get('guests')}. Для збереження бронювання перейди до повного сайту.`;
});
// кожна рекомендація має окремий обробник своєї події
const choice=document.querySelector('#drink-choice');
const advice=document.querySelector('#drink-advice');
const messages={coffee:'Спробуй ніжний капучино.',tea:'Обліпиховий чай зігріє тебе.',cold:'Айс-матча — гарна ідея.'};
Object.entries(messages).forEach(([key,text])=>document.addEventListener('drink:'+key,()=>{advice.textContent=text;}));
choice?.addEventListener('change',()=>document.dispatchEvent(new CustomEvent('drink:'+choice.value)));
// координати карти підлаштовуються під ширину зображення
for(const image of document.querySelectorAll('img[usemap]')) {
 const areas=[...document.querySelectorAll(image.getAttribute('usemap').replace('#','map[name="')+'"] area')];
 const original=areas.map(area=>area.coords.split(',').map(Number));
 const resize=()=>areas.forEach((area,i)=>{area.coords=original[i].map(n=>Math.round(n*image.clientWidth/800)).join(',');});
 new ResizeObserver(resize).observe(image);
 image.addEventListener('load',resize);
}
