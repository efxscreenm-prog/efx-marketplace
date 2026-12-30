const first=location.hash;
const go=h=>{history.pushState(null,'',h);start()};
function authPage(){const signup=location.hash==='#/inscription';if(!signup&&location.hash!=='#/connexion')history.replaceState(null,'','#/connexion');
view=null;user=null;$('#nav').innerHTML='';$('#sub').innerHTML='';
const i=(id,label,type='text')=>`<label>${label}<input id="${id}" type="${type}"></label>`;
app.innerHTML=`<div class="box" style="max-width:420px;margin:auto"><h2>${signup?'Créer un compte':'Connexion'}</h2>${signup?i('an','Nom complet')+i('ap','Téléphone','tel')+'<label>Type de compte<select id="ak"><option value="particulier">Particulier</option><option value="entreprise">Entreprise</option></select></label>':''}${i('em','E-mail','email')}${i('pw','Mot de passe (6 caractères min.)','password')}
<button id="go">${signup?'S’inscrire':'Se connecter'}</button><p><a href="${signup?'#/connexion':'#/inscription'}">${signup?'J’ai déjà un compte':'Créer un compte'}</a></p>${signup?'':'<button id="again">Renvoyer l’e-mail de confirmation</button>'}</div>`;
$('#go').onclick=async()=>{const email=$('#em').value.trim(),password=$('#pw').value;if(!email||password.length<6)return alert('Saisissez votre e-mail et un mot de passe de 6 caractères au moins.');
if(!signup){await q(db.auth.signInWithPassword({email,password}));return go('#/home')}
if(!$('#an').value.trim())return alert('Saisissez votre nom.');
const r=await q(db.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname,data:{name:$('#an').value.trim(),phone:$('#ap').value,kind:$('#ak').value}}}));
if(r.session)return go('#/home');alert('Compte créé. Confirmez votre e-mail, puis connectez-vous.');go('#/connexion')};
if($('#again'))$('#again').onclick=async()=>{await q(db.auth.resend({type:'signup',email:$('#em').value,options:{emailRedirectTo:location.origin+location.pathname}}));alert('E-mail envoyé.')}}
const start7=start;start=async()=>{const u=(await db.auth.getUser()).data.user;if(!u)return authPage();await start7()};
addEventListener('hashchange',()=>{if(!user&&/^#\/(connexion|inscription)$/.test(location.hash))authPage()});

const dialogLegal=legal;legal=t=>{if($('.slide'))return dialogLegal(t);if(user)inner('legal-'+t,null);view=null;app.innerHTML=`<div class="box"><h2>${h(t)}</h2><p>${h(PAGES[t])}</p></div>`};
window.page=async()=>{const s=history.state,c=all.find(x=>x.id===s.c),p=s.p,was=popping;popping=true;
try{if(p==='annonces')await posts(c);else if(p.startsWith('legal-'))legal(p.slice(6));else if(!c)home();else if(p==='demandes')await requests(c);else if(p==='relations')await relations(c);else await chat(c,p.slice(6))}finally{popping=was}};
async function route(hash){const[,n,a,b]=hash.split('/').map(decodeURIComponent);if(!user||!n)return;
if(n==='p'){history.replaceState({n:'page',p:a,c:b||null,d:1},'',hash);await window.page()}
else if(n==='show'){cur=all.find(c=>c.id===a);if(cur)await show(b)}
else if(['profile','notifs','dashboard','followers','mySpace','subscribe'].includes(n))await window[n]()}
$('header').insertAdjacentHTML('beforeend','<button id="newtab">↗ Nouvel onglet</button>');$('#newtab').onclick=()=>window.open(location.href,'_blank');

const LABEL={companies:'Entreprises',articles:'Articles',moves:'Mouvements',records:'Fiches',media:'Médias',posts:'Annonces',requests:'Demandes',partnerships:'Partenariats',messages:'Messages',chat:'Discussions',follows:'Abonnés',feedback:'Avis',payments:'Abonnements entreprises',upayments:'Abonnements particuliers',methods:'Moyens de paiement'};
async function manage(t){const D=await q(db.from('mp_'+t).select().limit(500)),box=$('#all');
const text=r=>Object.entries(r).filter(([k])=>!/(^id$|_id$|_company$|^owner$|_at$)/.test(k)).map(([k,v])=>`${k} : ${typeof v==='object'?JSON.stringify(v):v}`).join(' | ');
const target=(x,r)=>r.id?x.eq('id',r.id):x.match({user_id:r.user_id,company_id:r.company_id});
box.innerHTML=table(['Contenu',''],D.map(r=>{const keys=Object.keys(r).filter(k=>['name','title','body','detail','details','price','reference','message','type','activity'].includes(k));
return[h(text(r)),(keys.length?btn('Modifier',()=>form('Modifier',keys.map(k=>[k,null,r[k]??'']),async v=>{await q(target(db.from('mp_'+t).update(Object.fromEntries(keys.map((k,i)=>[k,v[i]]))),r));manage(t)})):'')+btn('Supprimer',async()=>{if(confirm('Supprimer définitivement ?')){await q(target(db.from('mp_'+t).delete(),r));manage(t)}})]}))}
const dash7=dashboard;dashboard=async()=>{await dash7();if(!admin)return;app.insertAdjacentHTML('beforeend','<h3>Tout gérer</h3><div>'+Object.entries(LABEL).map(([t,l])=>btn(l,()=>manage(t))).join('')+'</div><div id="all"></div>')};
CDC.push(['Pages d’inscription et de connexion, adresse par page, gestion complète, notifications de toutes les actions',1]);
start().then(()=>route(first));
