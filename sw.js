const VAPID='BM2yJG9QM-6cZPP08Bun9jJ4PBC-u_q9Mu1pm34ObvNKb9n_6PiF6FHxm45TQs6saowNsRgZ1p5z_FkQZQokAgc';

document.head.insertAdjacentHTML('beforeend',`<style>button,.card,#side{transition:transform .2s,box-shadow .2s,filter .2s}button:hover{filter:brightness(1.2)}button:active{transform:scale(.95)}.card:hover{transform:translateY(-4px);box-shadow:0 8px 20px #0b2a6333}#app>*{animation:in .3s}@keyframes in{from{opacity:0;transform:translateY(8px)}}.card .ini{display:grid;place-items:center;width:64px;height:64px;margin:auto;border-radius:50%;background:var(--g);font-size:30px;font-weight:700}</style>`);
let view=null;
async function methods(edit){const D=await q(db.from('mp_methods').select().order('name'));const back=()=>dashboard();
const fields=m=>[['Nom du moyen',null,m?.name],['Numéro et instructions',null,m?.details]];
return`<div class="box">${edit?'':'<b>Moyens de paiement</b>'}${D.map(m=>`<p><b>${h(m.name)}</b> : ${h(m.details)} ${edit?btn('Modifier',()=>form('Moyen de paiement',fields(m),async v=>{await q(db.from('mp_methods').update({name:v[0],details:v[1]}).eq('id',m.id));back()}))+btn('Supprimer',async()=>{if(confirm('Supprimer ?')){await q(db.from('mp_methods').delete().eq('id',m.id));back()}}):''}</p>`).join('')}${edit?btn('Ajouter un moyen de paiement',()=>form('Moyen de paiement',fields(),async v=>{await q(db.from('mp_methods').insert({name:v[0],details:v[1]}));back()})):''}</div>`}

const prev={home,show,dashboard,profile,notifs,followers};
const newCompany=()=>form('Enregistrer une entreprise',['Nom',['Nature',['commerce','service']],'Type d’activité'],async v=>{await q(db.from('mp_companies').insert({name:v[0],kind:v[1],activity:v[2]}));start()});
home=()=>{view=home;prev.home();const own=all.filter(c=>c.owner===user.id);
if(admin||(!own.length&&me.kind==='entreprise'))$('#nav').innerHTML+=btn('Ajouter une entreprise',newCompany);
if(own.length>1)$('#nav').innerHTML+=own.map(c=>btn('🏢 '+h(c.name),()=>{mine=c;open(c)})).join('');
$('#nav').innerHTML+=btn('Activer les notifications',enablePush);
app.querySelectorAll('.card').forEach((el,i)=>{if(!all[i].logo_url)el.insertAdjacentHTML('afterbegin',`<span class="ini">${h(all[i].name[0])}</span>`)})};
dashboard=async()=>{await prev.dashboard();view=dashboard};
profile=()=>{view=null;prev.profile()};
notifs=async()=>{await prev.notifs();view=notifs};
followers=async()=>{await prev.followers();view=followers};

show=async t=>{await prev.show(t);view=()=>show(t);const c=cur,own=admin||c.owner===user.id;if(!own)return;
if(c.owner===user.id)mine=c;
if(!await q(db.rpc('mp_sub',{c:c.id})))app.insertAdjacentHTML('afterbegin',`<div class="box">🔒 Sans abonnement validé, vous pouvez consulter mais pas ajouter ni modifier. ${btn('S’abonner',()=>show('Abonnement'))}</div>`);
if(t==='Vitrine'){app.insertAdjacentHTML('beforeend','<label class="box">Logo de l’entreprise (depuis l’appareil)<input type="file" accept="image/*" id="logo"></label>');
$('#logo').onchange=async e=>{const f=e.target.files[0],p=`${c.id}/logo-${Date.now()}`;await q(db.storage.from('mp-files').upload(p,f));const u=db.storage.from('mp-files').getPublicUrl(p).data.publicUrl;await q(db.from('mp_companies').update({logo_url:u}).eq('id',c.id));c.logo_url=u;alert('Logo enregistré');show(t)}}
if(t==='Articles'||t==='Mouvements'){const art=t==='Articles',tb=art?'mp_articles':'mp_moves';
const D=await q(db.from(tb).select().eq('company_id',c.id).order(art?'id':'created_at'));
app.querySelectorAll('table tr').forEach((tr,i)=>{if(!i)return tr.insertAdjacentHTML('beforeend','<th></th>');const r=D[i-1];if(!r)return;
const edit=()=>art?form('Modifier l’article',[['Nom',null,r.name],['Prix',null,r.price],['Seuil minimal',null,r.min_stock],['Fournisseur',null,r.supplier??'']],async v=>{await q(db.from(tb).update({name:v[0],price:v[1],min_stock:v[2],supplier:v[3]}).eq('id',r.id));show(t)})
:form('Modifier le mouvement',[['Sens',['entrée','sortie'],r.kind],['Quantité',null,r.qty]],async v=>{await q(db.from(tb).update({kind:v[0],qty:v[1]}).eq('id',r.id));show(t)});
tr.insertAdjacentHTML('beforeend',`<td>${btn('Modifier',edit)}${btn('Supprimer',async()=>{if(confirm(art?'Supprimer l’article et tous ses mouvements ?':'Supprimer ce mouvement ?')){await q(db.from(tb).delete().eq('id',r.id));show(t)}})}</td>`)})}};

let timer;const refresh=()=>{clearTimeout(timer);timer=setTimeout(async()=>{if(!user||!view)return;if($('#dlg').open||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return refresh();
all=await q(db.from('mp_companies').select().order('name'));if(cur)cur=all.find(c=>c.id===cur.id)||cur;const y=scrollY;await view();scrollTo(0,y)},600)};
db.channel('mp').on('postgres_changes',{event:'*',schema:'public'},p=>{if(p.table.startsWith('mp_'))refresh()}).subscribe();

async function enablePush(){if(!('PushManager'in window))return alert('Ce navigateur ne gère pas les notifications. Sur iPhone, installez d’abord l’application.');
if(await Notification.requestPermission()!=='granted')return alert('Autorisez les notifications dans les réglages du navigateur.');
const reg=await navigator.serviceWorker.ready,key=Uint8Array.from(atob(VAPID.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
await q(db.from('mp_push').upsert({endpoint:s.endpoint,user_id:user.id,sub:s.toJSON()}));alert('Notifications activées')}
const out=db.auth.signOut.bind(db.auth);
db.auth.signOut=async()=>{view=null;try{const s=await(await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();if(s){await db.from('mp_push').delete().eq('endpoint',s.endpoint);await s.unsubscribe()}}catch(e){}return out()};

CDC.splice(6,0,['Plusieurs entreprises et moyens de paiement, logos',1],['Blocage sans abonnement validé',1],['Entrées et sorties modifiables, synchronisation en direct',1],['Notifications sur l’appareil',1]);
start();
