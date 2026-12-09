/* Link Love : couche réelle (Firestore temps réel, profils, matchs, chat, PWA). Remplace le mode démo. */
let U=[],SUBS={},ME=null,deferred=null;
P.length=0;S.likedMe=[];S.unread={};S.chats={};
const TS=()=>firebase.firestore.FieldValue.serverTimestamp();
const mid=(a,b)=>[a,b].sort().join("_");
const seen=o=>+localStorage.getItem("ll_seen_"+o)||0;
bg=p=>p.photo?`background:url('${p.photo}') center/cover,#2e1065`:`background:linear-gradient(160deg,#5b21b6,#be185d)`;
AV=(p,s=64,on)=>`<span class="av" style="width:${s}px;height:${s}px;font-size:${s/3}px;${bg(p)}">${p.photo?"":(p.n||"?")[0]}${p.on&&on!==false?`<i class="dot"></i>`:""}</span>`;
function prof(id,x){const lt=x.lastSeen&&x.lastSeen.toMillis?x.lastSeen.toMillis():0;const it=x.interests||[];return{id,n:x.name,a:x.age||"",v:x.city||"",tags:it.slice(0,3),bio:x.bio||"",about:x.about||x.bio||"",int:it,f:0,l:0,lvl:"Membre",photo:x.photo||"",on:Date.now()-lt<300000}}
function rf(){nav();const on=document.querySelector(".s.on");if(on&&["home","likes","inbox","matchs","profil"].includes(on.id)&&R[on.id])R[on.id]()}
function save(){}function load(){}
function sub(o,m){if(SUBS[m])return;SUBS[m]=db.collection("linklove_matches").doc(m).collection("messages").orderBy("at").limit(200).onSnapshot(s=>{
 S.chats[o]=s.docs.map(d=>({me:d.data().from===S.uid,t:d.data().t}));
 const open=$("#chat").classList.contains("on")&&S.cur===o;
 if(open){localStorage.setItem("ll_seen_"+o,Date.now());S.unread[o]=0;R.chat()}
 else S.unread[o]=s.docs.filter(d=>d.data().from!==S.uid&&(d.data().at?d.data().at.toMillis():Date.now())>seen(o)).length;
 if(!open)rf()})}
function listen(){U.forEach(f=>f());U=[];Object.values(SUBS).forEach(f=>f());SUBS={};
 U.push(db.collection("linklove_profiles").limit(300).onSnapshot(s=>{P.length=0;s.forEach(d=>{const x=d.data();if(d.id!==S.uid&&!x.hidden&&!x.banned&&x.name&&x.photo)P.push(prof(d.id,x))});rf()}));
 U.push(db.collection("linklove_likes").where("to","==",S.uid).onSnapshot(s=>{S.likedMe=s.docs.map(d=>d.data().from);rf()}));
 U.push(db.collection("linklove_likes").where("from","==",S.uid).onSnapshot(s=>{S.likes=[];S.supers=[];s.forEach(d=>{const x=d.data();(x.sup?S.supers:S.likes).push(x.to)});rf()}));
 U.push(db.collection("linklove_matches").where("users","array-contains",S.uid).onSnapshot(s=>{S.matches=[];s.forEach(d=>{const o=d.data().users.find(x=>x!==S.uid);S.matches.push(o);sub(o,d.id)});rf()}));
 U.push(db.collection("linklove_state").doc(S.uid).onSnapshot(d=>{S.passed=(d.data()||{}).passed||[]}))}
async function start(u){
 if(!db){toast("Config Firebase manquante");return}
 S={...S,uid:u.uid,name:u.name||"Membre",email:u.email||"",likes:[],supers:[],passed:[],matches:[],chats:{},likedMe:[],unread:{}};
 db.collection("users").doc(u.uid).set({displayName:S.name,email:S.email,photoURL:u.photo||"",apps:firebase.firestore.FieldValue.arrayUnion("link-love"),lastSeen:TS()},{merge:true}).catch(()=>{});
 try{const d=await db.collection("linklove_profiles").doc(u.uid).get();ME=d.exists?d.data():null;
  if(ME&&ME.banned){toast("Compte suspendu");fb.signOut();return}
  listen();if(!ME||!ME.photo){setup()}else{S.bio=ME.bio||"";go("home")}
  clearInterval(start.t);start.t=setInterval(()=>db.collection("linklove_profiles").doc(S.uid).set({lastSeen:TS()},{merge:true}).catch(()=>{}),120000)
 }catch(e){toast("Erreur de connexion à Firestore : vérifie les règles")}}
function logout(){U.forEach(f=>f());U=[];clearInterval(start.t);P.length=0;fb&&fb.signOut();S.uid="";go("welcome")}

/* --- Création / modification du profil --- */
let photo="";
function setup(){let e=$("#setup");if(!e){e=document.createElement("section");e.id="setup";e.className="s";$("#app").appendChild(e)}
 const m=ME||{};photo=m.photo||"";
 e.innerHTML=`<div class="ctr">${LOGO(70)}${BRAND(34)}<p class="mut" style="margin:8px 0 18px">Créez votre profil pour rencontrer des membres</p></div>
 <label style="display:block;text-align:center;margin-bottom:16px"><span id="ph" class="av" style="width:130px;height:130px;margin:auto;${photo?bg({photo}):"background:rgba(40,15,90,.6)"}">${photo?"":ic("user")}</span><input type="file" accept="image/*" style="display:none" onchange="pick(this)"><div class="chip" style="margin-top:12px">Choisir une photo</div></label>
 <label class="fld">${ic("user")}<div><small>Nom affiché</small><input id="s_n" value="${(m.name||S.name||"").replace(/"/g,"&quot;")}" placeholder="Votre prénom"></div></label>
 <label class="fld">${ic("st")}<div><small>Âge (18 ans minimum)</small><input id="s_a" type="number" min="18" max="99" value="${m.age||""}" placeholder="Votre âge"></div></label>
 <label class="fld">${ic("pin")}<div><small>Ville et pays</small><input id="s_c" value="${(m.city||"").replace(/"/g,"&quot;")}" placeholder="Lomé, Togo"></div></label>
 <label class="fld">${ic("chat")}<div><small>Phrase d’accroche</small><input id="s_b" value="${(m.bio||"").replace(/"/g,"&quot;")}" placeholder="Je crois en l’amour vrai..."></div></label>
 <label class="fld">${ic("h")}<div><small>À propos de moi</small><input id="s_o" value="${(m.about||"").replace(/"/g,"&quot;")}" placeholder="Parlez de vous"></div></label>
 <label class="fld">${ic("gift")}<div><small>Centres d’intérêt (séparés par une virgule)</small><input id="s_i" value="${(m.interests||[]).join(", ")}" placeholder="Musique, Voyage, Football"></div></label>
 <button class="btn" onclick="saveProfile()">Enregistrer mon profil ${ic("ar")}</button>${ME?`<button class="btn o" style="margin-top:10px" onclick="go('profil')">Annuler</button>`:""}`;go("setup")}
function pick(i){const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,560/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=im.width*k;c.height=im.height*k;c.getContext("2d").drawImage(im,0,0,c.width,c.height);photo=c.toDataURL("image/jpeg",.78);$("#ph").style.cssText+=";"+bg({photo});$("#ph").innerHTML=""};im.src=r.result};r.readAsDataURL(f)}
async function saveProfile(){const n=$("#s_n").value.trim(),a=+$("#s_a").value,c=$("#s_c").value.trim();
 if(!photo)return toast("Ajoutez une photo");if(!n||!c)return toast("Nom et ville obligatoires");if(a<18||a>99)return toast("Âge : 18 ans minimum");
 const d={name:n,age:a,city:c,bio:$("#s_b").value.trim(),about:$("#s_o").value.trim(),interests:$("#s_i").value.split(",").map(x=>x.trim()).filter(Boolean).slice(0,8),photo,lastSeen:TS()};
 if(!ME)d.createdAt=TS();
 try{await db.collection("linklove_profiles").doc(S.uid).set(d,{merge:true});ME={...(ME||{}),...d};S.name=n;S.bio=d.bio;toast("Profil enregistré");go("home")}catch(e){toast("Enregistrement impossible : photo trop lourde ou règles")}}

/* --- Actions --- */
async function like(id,sup,stay){const p=byId(id);if(!p)return;(sup?S.supers:S.likes).push(id);
 try{await db.collection("linklove_likes").doc(S.uid+"_"+id).set({from:S.uid,to:id,sup:!!sup,at:TS()});
  if(S.likedMe.includes(id)){await db.collection("linklove_matches").doc(mid(S.uid,id)).set({users:[S.uid,id],at:TS()});return match(p)}
  toast(sup?"Super Like envoyé à "+p.n:"Vous avez aimé "+p.n);
  if(stay){rf()}else if($("#det").classList.contains("on"))next();else go(tab)
 }catch(e){toast("Action impossible, réessayez")}}
function pass(id){if(!S.passed.includes(id))S.passed.push(id);db.collection("linklove_state").doc(S.uid).set({passed:S.passed},{merge:true}).catch(()=>{});toast("Profil passé");$("#det").classList.contains("on")?next():go(tab)}
function chatWith(id){S.cur=id;S.unread[id]=0;localStorage.setItem("ll_seen_"+id,Date.now());go("chat")}
function send(){const i=$("#mi"),t=i.value.trim();if(!t)return;i.value="";
 db.collection("linklove_matches").doc(mid(S.uid,S.cur)).collection("messages").add({from:S.uid,t,at:TS()}).catch(()=>toast("Message non envoyé"))}
function notif(){const l=S.likedMe.map(byId).filter(Boolean);$("#ov").innerHTML=`<div class="card"><h3>Notifications</h3><p class="mut" style="margin:14px 0;line-height:1.8;text-align:left">${l.length?l.map(p=>p.n+" a aimé votre profil").join("<br>"):"Aucune notification pour le moment"}</p><button class="btn" onclick="ov()">Fermer</button></div>`;ov(1)}
{const d=R.det;R.det=()=>{d();const s=document.querySelector("#det .stat");if(s)s.parentNode.remove()}}
{const o=R.profil;R.profil=()=>{o();const e=$("#profil"),a=(S.email||"").toLowerCase()===ADMIN_EMAIL;
 e.insertAdjacentHTML("afterbegin",`<button class="btn o" style="margin-bottom:12px" onclick="setup()">${ic("user")} Modifier mon profil</button>${a?`<a class="btn" style="margin-bottom:12px;text-decoration:none;color:#fff" href="admin.html">Espace administrateur</a>`:""}<button class="btn o" style="margin-bottom:12px" onclick="installApp()">Installer l’application</button>`)}}
{const o=R.welcome;R.welcome=()=>{o();if(!matchMedia("(display-mode: standalone)").matches)$("#welcome").insertAdjacentHTML("beforeend",`<button class="btn o" style="margin-top:16px" onclick="installApp()">Installer l’application</button>`)}}
function installApp(){if(deferred){deferred.prompt();deferred=null;return}
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 $("#ov").innerHTML=`<div class="card"><h3>Installer Link Love</h3><p class="mut" style="margin:14px 0 20px;line-height:1.7">${ios?"Dans Safari, touchez le bouton Partager, puis « Sur l’écran d’accueil ».":"Ouvrez le menu de votre navigateur (trois points), puis touchez « Installer l’application » ou « Ajouter à l’écran d’accueil »."}</p><button class="btn" onclick="ov()">Compris</button></div>`;ov(1)}
addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e});
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
if(!cfgOK)setTimeout(()=>toast("Colle ta config Firebase dans firebase-config.js"),800);
