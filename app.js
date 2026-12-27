import {answer,quickQuestions,sanitizeQuestion} from './faq.js';
const $=id=>document.getElementById(id);const panel=$('assistant'),launcher=$('launcher'),log=$('chat-log'),input=$('question');let role='parent',previous='',first=true;
function addMessage(text,kind='bot',links=[]){
 const div=document.createElement('div');div.className='message '+kind;
 if(kind==='bot'){const tag=document.createElement('small');tag.textContent='Yetenek Asistanı';div.append(tag);}
 const content=document.createElement('div');content.textContent=text;div.append(content);
 if(links.length){const group=document.createElement('div');group.className='msg-links';for(const {label,url} of links){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;group.append(a);}div.append(group);}
 log.append(div);log.scrollTop=log.scrollHeight;
}
function showSuggestions(){const box=$('suggestions');box.replaceChildren();for(const q of quickQuestions[role]){const b=document.createElement('button');b.type='button';b.className='suggestion';b.textContent=q;b.addEventListener('click',()=>ask(q));box.append(b);}}
function greeting(){return role==='teacher'?'Merhaba değerli öğretmenimiz! Programın hazırlık adımları, veli izin formları, videolar, Excel ve tarama günü hakkında yardımcı olabilirim.':'Merhaba sevgili velimiz! Çocuğunuzun sportif yeteneklerini keşfetmesi için birlikte bu yolculuğa çıkıyoruz. İzin formu, tarama günü veya ölçümler hakkında merak ettiklerinizi sorabilirsiniz.';}
function setRole(r,announce=true){role=r==='teacher'?'teacher':'parent';for(const name of ['parent','teacher']){const b=$(name+'-role');b.classList.toggle('active',name===role);b.setAttribute('aria-pressed',String(name===role));}input.placeholder=role==='teacher'?'Örneğin, Excel listesi nasıl doldurulur?':'Örneğin, izin formu ne zaman?';previous='';showSuggestions();if(announce)addMessage(greeting());}
function open(r=role,focus=false){const changed=role!==r;if(first){first=false;setRole(r,false);addMessage(greeting());}else if(changed)setRole(r,true);panel.hidden=false;launcher.setAttribute('aria-expanded','true');log.scrollTop=log.scrollHeight;if(focus)input.focus({preventScroll:true});}
function close(){panel.hidden=true;launcher.setAttribute('aria-expanded','false');launcher.focus();}
function ask(raw){if(!String(raw).trim())return;const safe=sanitizeQuestion(raw);addMessage(safe.text,'user');const result=answer(raw,role,previous);previous=result.id;addMessage(result.text,'bot',result.links);input.value='';if(window.matchMedia('(min-width:541px)').matches)input.focus({preventScroll:true});}
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.open,true)));
document.querySelectorAll('[data-question]').forEach(b=>b.addEventListener('click',()=>{open(b.dataset.role);ask(b.dataset.question);}));
launcher.addEventListener('click',()=>open(role,true));$('close').addEventListener('click',close);
$('reset').addEventListener('click',()=>{log.replaceChildren();previous='';input.value='';addMessage(greeting());showSuggestions();});
for(const r of ['parent','teacher'])$(r+'-role').addEventListener('click',()=>{if(r!==role)setRole(r,true);});
$('chat-form').addEventListener('submit',e=>{e.preventDefault();ask(input.value);});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close()});
