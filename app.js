'use strict';
const defaults={name:'excess',bio:'1337 hours of procrastination.',links:{telegram:'https://t.me/tr9uble',github:'https://github.com/tr9uble-devv',discord:'excess1337',tiktok:'https://www.tiktok.com/@excess1337'}};
const services=[
  {id:'telegram',name:'Telegram',icon:'telegram',placeholder:'https://t.me/yourname',convert:v=>'https://t.me/'+v},
  {id:'github',name:'GitHub',icon:'github',placeholder:'https://github.com/yourname',convert:v=>'https://github.com/'+v},
  {id:'discord',name:'Discord',icon:'discord',placeholder:'@username or discord link'},
  {id:'tiktok',name:'TikTok',icon:'tiktok',placeholder:'https://www.tiktok.com/@yourname',convert:v=>'https://www.tiktok.com/@'+v},
];
const doc=document.documentElement;
const $=s=>document.querySelector(s);
const pref=(key, fallback)=>{try{return localStorage.getItem('excess.'+key)||fallback}catch{return fallback}};
const save=(key,value)=>{try{localStorage.setItem('excess.'+key,value)}catch{}};
let profile=structuredClone(defaults);
try{const saved=JSON.parse(pref('profile-v2','null'));if(saved){if(saved.bio==='Linux & Android enthusiast.\nMaking tech feel like mine.'){saved.bio=defaults.bio;save('profile-v2',JSON.stringify(saved))}profile={...profile,...saved,links:{...profile.links,...saved.links}}}}catch{}
const modes=['material','glass','mono'],palettes=['iris','mint','rose','amber'];
function setMode(mode){if(!modes.includes(mode))return;doc.dataset.mode=mode;save('mode',mode);document.querySelectorAll('[data-mode]').forEach(x=>{if(x!==doc)x.setAttribute('aria-pressed',String(x.dataset.mode===mode))})}
function setPalette(palette){if(!palettes.includes(palette))return;doc.dataset.palette=palette;save('palette',palette);document.querySelectorAll('button[data-palette]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.palette===palette)))}
function setTheme(theme){doc.dataset.theme=theme==='light'?'light':'dark';save('theme',doc.dataset.theme);$('#theme use').setAttribute('href',doc.dataset.theme==='dark'?'#sun':'#moon');$('#theme').setAttribute('aria-label',doc.dataset.theme==='dark'?'Switch to light theme':'Switch to dark theme')}
setMode(pref('mode','material'));setPalette(pref('palette','iris'));setTheme(pref('theme','dark'));
document.querySelectorAll('button[data-mode]').forEach(x=>x.addEventListener('click',()=>setMode(x.dataset.mode)));
document.querySelectorAll('button[data-palette]').forEach(x=>x.addEventListener('click',()=>setPalette(x.dataset.palette)));
$('#theme').addEventListener('click',()=>setTheme(doc.dataset.theme==='dark'?'light':'dark'));
function svgIcon(name){return '<svg aria-hidden="true"><use href="#'+name+'"/></svg>'}
function safeLink(value){try{let u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:null}catch{return null}}
function normalize(value,service){value=value.trim();if(!value)return '';if(safeLink(value))return safeLink(value);if(service.convert&&/^@?[a-zA-Z0-9_.-]+$/.test(value))return service.convert(value.replace(/^@/,''));if(service.id==='discord'&&/^@?[a-zA-Z0-9_.-]+$/.test(value))return value;return null}
function label(value,service){if(!value)return 'Add your link';if(service.id==='discord'&&!safeLink(value))return value;try{let u=new URL(value);let v=u.pathname.replace(/^\/+|\/+$/g,'').split('/').pop();return v?'@'+v.replace(/^@/,''):u.hostname}catch{return value}}
let timeout;
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(timeout);timeout=setTimeout(()=>$('#toast').classList.remove('show'),2100)}
async function copy(text){try{await navigator.clipboard.writeText(text);toast('Copied to clipboard')}catch{let input=document.createElement('textarea');input.value=text;document.body.append(input);input.select();document.execCommand('copy');input.remove();toast('Copied to clipboard')}}
function render(){
  $('#brandName').textContent=profile.name;
  $('#name').replaceChildren(document.createTextNode(profile.name),Object.assign(document.createElement('span'),{textContent:'.'}));
  $('#bio').textContent=profile.bio;document.title=profile.name+' — my socials';
  $('#links').replaceChildren();
  for(const service of services){
    const value=profile.links[service.id]||'';
    const url=safeLink(value);
    const card=document.createElement('div');card.className='card';card.dataset.empty=String(!value);
    const brand=document.createElement('span');brand.className='brand';brand.innerHTML=svgIcon(service.icon);
    const content=document.createElement('div');content.className='card-content';
    const title=document.createElement('div');title.className='card-title';title.textContent=service.name;
    const desc=document.createElement('span');desc.className='handle';desc.textContent=label(value,service);content.append(title,desc);
    const action=document.createElement('button');action.className='action';action.type='button';action.innerHTML=svgIcon(value?(url?'link':'copy'):'edit');action.setAttribute('aria-label',value?'Open or copy '+service.name:'Add '+service.name);
    const open=()=>{if(url)window.open(url,'_blank','noopener,noreferrer');else if(value)copy(value);else openEditor(service.id)};
    card.append(brand,content,action);card.tabIndex=0;card.setAttribute('role','link');card.setAttribute('aria-label',service.name+': '+desc.textContent);
    card.addEventListener('click',open);card.addEventListener('keydown',e=>{if(e.target===card&&(e.key==='Enter'||e.key===' ')){e.preventDefault();open()}});
    action.addEventListener('click',e=>{e.stopPropagation();open()});$('#links').append(card);
  }
}
function openEditor(focusId){$('#editName').value=profile.name;$('#editBio').value=profile.bio;$('#socialInputs').replaceChildren();for(const service of services){let l=document.createElement('label');l.textContent=service.name;let i=document.createElement('input');i.id='edit-'+service.id;i.name=service.id;i.placeholder=service.placeholder;i.value=profile.links[service.id]||'';i.autocomplete='off';l.append(i);$('#socialInputs').append(l)}$('#editor').showModal();if(focusId)$('#edit-'+focusId).focus()}
$('#edit-profile').addEventListener('click',()=>openEditor());
$('#cancel').addEventListener('click',()=>$('#editor').close());
$('#editor').addEventListener('click',e=>{if(e.target===$('#editor'))$('#editor').close()});
$('#reset').addEventListener('click',()=>{profile=structuredClone(defaults);save('profile-v2',JSON.stringify(profile));render();$('#editor').close();toast('Profile reset')});
$('#profileForm').addEventListener('submit',e=>{e.preventDefault();let next={name:$('#editName').value.trim()||'excess',bio:$('#editBio').value.trim(),links:{}};for(const s of services){const input=$('#edit-'+s.id);const v=normalize(input.value,s);if(v===null){input.setCustomValidity('Enter a valid http(s) URL or username.');input.reportValidity();input.addEventListener('input',()=>input.setCustomValidity(''),{once:true});return}next.links[s.id]=v}profile=next;save('profile-v2',JSON.stringify(profile));render();$('#editor').close();toast('Profile saved on this browser')});
$('#share').addEventListener('click',()=>copy(location.href.split('#')[0]));
render();
