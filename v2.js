const css=document.createElement('style');css.textContent=`
#side{position:fixed;inset:0 auto 0 0;width:220px;overflow-y:auto;background:var(--n);padding:10px;z-index:5}#side button{display:block;width:100%;text-align:left}#side .tabs{flex-direction:column}#burger{display:none}
body{padding-left:220px}footer{text-align:center;padding:20px}.av{width:110px;height:110px;border-radius:50%;object-fit:cover}
.slide{position:fixed;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;overflow:auto}.slide i{font-size:90px;font-style:normal}.slide input{width:auto}
@media(max-width:760px){body{padding-left:0}#side{transform:translateX(-100%)}#side.open{transform:none}#burger{display:inline-block}}`;document.head.append(css);
document.body.insertAdjacentHTML('afterbegin','<aside id="side"><div id="menu"></div><div id="sub"></div></aside>');
$('#menu').append($('#nav'));$('header').insertAdjacentHTML('afterbegin','<button id="burger" aria-label="Menu">☰</button>');
$('#burger').onclick=e=>{e.stopPropagation();$('#side').classList.toggle('open')};
document.addEventListener('click',e=>{if(!e.target.closest('#burger'))$('#side').classList.remove('open')});

const PAGES={'À propos':'EFX MARKETPLACE réunit entreprises commerciales, entreprises de services et particuliers : gestion d’activité, partenariats et mise en relation. Contact : efxscreenm@gmail.com',
'Conditions d’utilisation':'Vous fournissez des informations exactes, protégez votre mot de passe et ne publiez que des contenus que vous avez le droit de diffuser. Fraude, usurpation et contenus illicites sont interdits et peuvent entraîner la suspension ou la suppression du compte. Les abonnements sont activés après vérification du paiement. Les contrats générés sont des modèles à faire relire avant signature. Chaque entreprise reste responsable de ses offres et de ses données.',
'Confidentialité':'Nous traitons votre e-mail, vos coordonnées, votre photo et les données que vous saisissez, pour faire fonctionner la plateforme. Elles sont hébergées chez Supabase. L’administrateur y a accès ; les entreprises auxquelles vous vous abonnez voient votre profil. Les fichiers publiés sont publics. Le stockage local du navigateur sert à votre session et à vos choix, sans publicité. Vous pouvez demander la suppression de votre compte depuis « Mon profil » ou à efxscreenm@gmail.com.'};
function legal(t){const d=$('#dlg');d.innerHTML=`<h3>${t}</h3><p>${PAGES[t]}</p><button onclick="dlg.close()">Fermer</button>`;d.showModal()}
document.body.insertAdjacentHTML('beforeend',`<footer>${Object.keys(PAGES).map(t=>`<button data-p="${t}">${t}</button>`).join('')}</footer>`);
$('footer').onclick=e=>{const p=e.target.dataset.p;if(p)legal(p)};

const SL=[['🛒','Commerce','Articles, stocks, factures et prévisions de commande.','#fff3cc'],['🛠️','Services','Présentez vos services et recevez des demandes de rendez-vous.','#dcebff'],['🤝','Partenariats','Trouvez des partenaires et générez vos contrats.','#e2f5e6'],['👤','Particuliers','Suivez vos entreprises préférées et contactez-les.','#f5e6ff'],['🚀','Bienvenue','Votre marché connecté.','#fff']];
function slide(i){$('.slide')?.remove();const[ic,t,x,bg]=SL[i],last=i===4,el=document.createElement('div');el.className='slide';el.style.background=bg;
el.innerHTML=`<i>${ic}</i><h1>${t}</h1><p>${x}</p>${last?`<label><input type="checkbox" id="ok"> J’accepte les cookies, les conditions d’utilisation et la politique de confidentialité</label><p><button data-l="Conditions d’utilisation">Conditions</button><button data-l="Confidentialité">Confidentialité</button></p>`:''}<div>${i?'<button data-s="p">Précédent</button>':''}${last?'<button data-s="go">Commencer</button>':'<button data-s="n">Suivant</button><button data-s="k">Sauter</button>'}</div>`;
el.onclick=e=>{const{s,l}=e.target.dataset;if(l)legal(l);if(s){if(s==='go'){if(!$('#ok').checked)return alert('Cochez la case pour continuer.');localStorage.setItem('efx_ok',new Date().toISOString());el.remove()}else slide(s==='n'?i+1:s==='p'?i-1:4)}};document.body.append(el)}

let me;const old={start,home,show,dashboard};
const clear=()=>{$('#sub').innerHTML=''};
start=async()=>{clear();const u=(await db.auth.getUser()).data.user;
if(!u){await old.start();app.firstChild.insertAdjacentHTML('beforeend',btn('Renvoyer l’e-mail de confirmation',async()=>{await q(db.auth.resend({type:'signup',email:$('#em').value,options:{emailRedirectTo:location.href}}));alert('E-mail envoyé. Vérifiez aussi les spams.')}));return}
user=u;acts=[];me=await q(db.from('mp_profiles').select().eq('id',u.id).single());
if(me.suspended){await db.auth.signOut();alert('Compte suspendu. Écrivez à efxscreenm@gmail.com.');return start()}
if(!me.accepted_at&&localStorage.getItem('efx_ok'))await q(db.from('mp_profiles').update({accepted_at:localStorage.getItem('efx_ok')}).eq('id',u.id));
admin=await q(db.rpc('mp_is_admin'));all=await q(db.from('mp_companies').select().order('name'));mine=all.find(c=>c.owner===u.id);
if(!mine&&!admin){if(!me.kind)return form('Type de compte',[['Je suis',['particulier','entreprise']]],async v=>{await q(db.from('mp_profiles').update({kind:v[0]}).eq('id',u.id));start()});
if(me.kind==='entreprise')return form('Inscrire mon entreprise',['Nom',['Nature',['commerce','service']],'Type d’activité'],async v=>{await q(db.from('mp_companies').insert({name:v[0],kind:v[1],activity:v[2]}));start()})}
home()};
home=()=>{clear();old.home();$('#nav').innerHTML+=btn('Mon profil',profile)+btn('Notifications',notifs)+btn('Noter la plateforme',rate)+(mine?btn('Mes abonnés',followers):'')};
show=async t=>{clear();await old.show(t);const tabs=app.querySelector('.tabs');if(tabs)$('#sub').append(tabs);const c=cur;
if(['Articles','Clients','Fournisseurs','RH','Ressources'].includes(t))app.insertAdjacentHTML('beforeend',`<label class="box">Importer un fichier Excel (colonnes : ${t==='Articles'?'Nom, Type, Prix, Stock, Seuil, Fournisseur':MOD[t].join(', ')})<input type="file" accept=".xlsx,.xls,.csv" id="xl"></label>`);
if($('#xl'))$('#xl').onchange=e=>importXl(t,c,e.target.files[0]);
if(t==='Vitrine'&&c.owner!==user.id){const f=(await q(db.from('mp_follows').select().eq('company_id',c.id).eq('user_id',user.id)))[0];app.insertAdjacentHTML('beforeend',btn(f?'Se désabonner':'S’abonner',async()=>{await q(f?db.from('mp_follows').delete().eq('company_id',c.id).eq('user_id',user.id):db.from('mp_follows').insert({company_id:c.id}));show(t)}))}};
async function importXl(t,c,file){const wb=XLSX.read(await file.arrayBuffer()),rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:'',raw:false});
const art=t==='Articles',tb=art?'mp_articles':'mp_records';let b=db.from(tb).select().eq('company_id',c.id);if(!art)b=b.eq('module',t);const D=await q(b),key=v=>String(v??'').trim().toLowerCase(),seen=new Set();
const drop=D.length&&confirm('Supprimer aussi les éléments absents du fichier ? (OK = supprimer avec leur historique, Annuler = conserver)');
for(const r of rows){if(!key(r.Nom))continue;const o=D.find(d=>key(art?d.name:d.data.Nom)===key(r.Nom));if(o)seen.add(o.id);let v={};
if(art){for(const[k,f]of[['Nom','name'],['Type','type'],['Prix','price'],['Stock','stock'],['Seuil','min_stock'],['Fournisseur','supplier']])if(r[k]!==undefined&&r[k]!=='')v[f]=r[k];if(!o)v.type??='Divers'}
else v={data:{...o?.data,...Object.fromEntries(Object.entries(r).filter(([k,x])=>x!==''&&MOD[t].some(f=>(Array.isArray(f)?f[0]:f)===k)))}};
if(o)await q(db.from(tb).update(v).eq('id',o.id));else{const n=await q(db.from(tb).insert({company_id:c.id,...(art?{}:{module:t}),...v}).select().single());D.push(n);seen.add(n.id)}}
if(drop&&seen.size)for(const d of D)if(!seen.has(d.id))await q(db.from(tb).delete().eq('id',d.id));alert('Import terminé');show(t)}

async function upload(blob){const p=`${user.id}/${Date.now()}.jpg`;await q(db.storage.from('mp-files').upload(p,blob));return db.storage.from('mp-files').getPublicUrl(p).data.publicUrl}
const setMe=async o=>{await q(db.from('mp_profiles').update(o).eq('id',user.id));Object.assign(me,o);profile()};
function profile(){clear();app.innerHTML=`<div class="box"><h2>Mon profil</h2><p>Matricule : <b>${h(me.matricule)}</b></p>${me.photo_url?`<img class="av" src="${h(me.photo_url)}" alt="Photo de profil">`:''}
<input id="pn" placeholder="Nom" value="${h(me.name)}"><input id="pp" placeholder="Téléphone" value="${h(me.phone)}"><input id="pa" placeholder="Adresse" value="${h(me.address)}">
${btn('Enregistrer',()=>setMe({name:$('#pn').value,phone:$('#pp').value,address:$('#pa').value}))}
<label>Prendre une photo<input type="file" accept="image/*" capture="user" class="ph"></label><label>Choisir dans la galerie<input type="file" accept="image/*" class="ph"></label><div id="crop"></div>
${me.photo_url?btn('Supprimer la photo',()=>setMe({photo_url:null})):''}${btn(me.delete_requested?'Suppression demandée':'Demander la suppression du compte',()=>{if(confirm('Confirmer la demande de suppression ?'))setMe({delete_requested:true})})}</div>`;
app.querySelectorAll('.ph').forEach(i=>i.onchange=()=>crop(i.files[0]))}
function crop(file){const img=new Image();img.onload=()=>{$('#crop').innerHTML='<canvas width="300" height="300" style="max-width:100%"></canvas><label>Zoom<input type="range" id="z" min="1" max="3" step=".05" value="1"></label><label>Horizontal<input type="range" id="x" max="1" step=".01"></label><label>Vertical<input type="range" id="y" max="1" step=".01"></label>'+btn('Utiliser cette photo',()=>cv.toBlob(async b=>setMe({photo_url:await upload(b)}),'image/jpeg',.85));
const cv=$('#crop canvas'),draw=()=>{const s=Math.min(img.width,img.height)/$('#z').value;cv.getContext('2d').drawImage(img,(img.width-s)*$('#x').value,(img.height-s)*$('#y').value,s,s,0,0,300,300)};$('#crop').oninput=draw;draw()};img.src=URL.createObjectURL(file)}
async function notifs(){clear();const D=await q(db.from('mp_notifications').select().order('created_at',{ascending:false}));app.innerHTML='<h2>Notifications</h2>'+table(['Date','Notification'],D.map(n=>[new Date(n.created_at).toLocaleString('fr'),h(n.body)]))}
function rate(){form('Votre avis',[['Note',[5,4,3,2,1]],'Impression'],async v=>{await q(db.from('mp_feedback').insert({rating:+v[0],message:v[1]}));location.href=`mailto:efxscreenm@gmail.com?subject=${encodeURIComponent('Avis '+me.matricule+' : '+v[0]+'/5')}&body=${encodeURIComponent(v[1])}`})}
async function followers(){clear();const F=await q(db.from('mp_follows').select('*,mp_profiles(matricule,name,phone)').eq('company_id',mine.id));app.innerHTML='<h2>Mes abonnés</h2>'+table(['Matricule','Nom','Téléphone','Statut'],F.map(f=>[h(f.mp_profiles?.matricule),h(f.mp_profiles?.name),h(f.mp_profiles?.phone),h(f.status)+' '+btn('Changer',()=>form('Statut',[['Statut',['client','fournisseur','investisseur']]],async v=>{await q(db.from('mp_follows').update({status:v[0]}).eq('company_id',mine.id).eq('user_id',f.user_id));followers()}))]))}

const CDC=[['Présentation, consentement, pages légales, menu latéral',1],['Matricule, profil et photo, notifications, avis',1],['Particuliers : abonnement aux entreprises et statuts',1],['Import Excel avec fusion',1],['Suspension, suppression, gestion des abonnements',1],['Gestion commerciale de base et partenariats',1],['Ajout par QR code',0],['Achats et demandes d’emploi des particuliers, leurs tarifs',0],['Transfert de clients, statuts entre entreprises',0],['Annonces, appels d’offres, évènements',0],['Discussions employés et clients, SAV',0],['Lecteurs multimédia et documents, réunions et directs',0],['Envoi automatique des avis par e-mail',0]];
dashboard=async()=>{if(!admin)return;clear();await old.dashboard();const[U,F,P]=await Promise.all(['mp_profiles','mp_feedback','mp_payments'].map(t=>q(db.from(t).select())));const who=id=>U.find(u=>u.id===id)?.matricule;
const run=async p=>{if(confirm('Confirmer ?')){await q(p);start().then(dashboard)}};
app.insertAdjacentHTML('beforeend','<h3>Comptes</h3>'+table(['Matricule','E-mail','État','Actions'],U.map(u=>[u.matricule,h(u.email),(u.suspended?'suspendu':'actif')+(u.delete_requested?', suppression demandée':''),u.id===user.id?'':btn(u.suspended?'Réactiver':'Suspendre',()=>run(db.rpc('mp_suspend',{u:u.id,v:!u.suspended})))+btn('Supprimer',()=>run(db.rpc('mp_delete_user',{u:u.id})))]))
+'<h3>Abonnements</h3>'+table(['Entreprise','Formule','Statut',''],P.map(p=>[h(all.find(c=>c.id===p.company_id)?.name),p.plan,p.status,btn('Rejeter',()=>run(db.from('mp_payments').update({status:'rejeté',expires_at:null}).eq('id',p.id)))+btn('Supprimer',()=>run(db.from('mp_payments').delete().eq('id',p.id)))]))
+'<h3>Avis</h3>'+table(['Compte','Note','Message'],F.map(f=>[who(f.user_id),f.rating,h(f.message)]))
+'<h3>Cahier de charges</h3>'+table(['Fonction','État'],CDC.map(([a,d])=>[a,d?'✅ fait':'⏳ à faire'])))};
if(!localStorage.getItem('efx_ok'))slide(0);
start();
