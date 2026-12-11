/* Link Love : présence, profils, admin, installation, Link Messenger */
const MSGR="https://flashrepere-ops.github.io/link-messenger/";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const lk=t=>t.replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener" style="color:#f0abfc;text-decoration:underline;word-break:break-all">$1</a>');
document.querySelector("svg defs").insertAdjacentHTML("beforeend",`<symbol id="gal" viewBox="0 0 24 24"><path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6"/></symbol><symbol id="pen" viewBox="0 0 24 24"><path d="M12 20h9M16.500 3.500a2.100 2.100 0 0 1 3 3L7 19l-4 1 1-4z"/></symbol>`);
let HB,rft,PHC={},PHL={},PH=[];
const tsN=n=>firebase.firestore.Timestamp.fromMillis(n);
const bgF=p=>p.photo?`background:url('${p.photo}') center/cover,#2e1065`:`background:linear-gradient(160deg,#5b21b6,#be185d)`;
bg=p=>{const u=p.thumb||p.photo;return u?`background:url('${u}') center/cover,#2e1065`:`background:linear-gradient(160deg,#5b21b6,#be185d)`};

/* ---- profils sécurisés + présence en direct ---- */
prof=function(id,x){const e=esc,lt=x.lastSeen&&x.lastSeen.toMillis?x.lastSeen.toMillis():0,now=Date.now(),it=(x.interests||[]).map(e),m=k=>x[k]&&x[k].toMillis?x[k].toMillis():0;
 const act=x.plan&&x.plan!=="free"&&(!m("planUntil")||m("planUntil")>now),plan=act?x.plan:"free";
 const p={id,n:e(x.name),a:x.age||"",v:e(x.city),tags:it.slice(0,3),bio:e(x.bio),about:e(x.about||x.bio),int:it,plan,lvl:plan==="vip"?"VIP":plan==="premium"?"Premium":"Membre",verified:!!x.verified,thumb:x.thumb||"",photo:"",pn:x.pn||1,ls:lt,boost:m("boostUntil")>now?1:0,bu:m("boostUntil"),pu:m("planUntil")};
 Object.defineProperty(p,"on",{get(){return Date.now()-this.ls<150000},enumerable:true,configurable:true});return p};
const beat=()=>{if(db&&S.uid&&ME&&ME.thumb&&!document.hidden)db.collection("linklove_profiles").doc(S.uid).set({lastSeen:TS()},{merge:true}).catch(()=>{})};
document.addEventListener("visibilitychange",()=>{if(!db||!S.uid||!ME||!ME.thumb)return;document.hidden?db.collection("linklove_profiles").doc(S.uid).set({lastSeen:tsN(Date.now()-600000)},{merge:true}).catch(()=>{}):beat()});
addEventListener("pagehide",()=>{if(db&&S.uid&&ME&&ME.thumb)db.collection("linklove_profiles").doc(S.uid).set({lastSeen:tsN(Date.now()-600000)},{merge:true}).catch(()=>{})});
rf=function(){clearTimeout(rft);rft=setTimeout(()=>{nav();const on=document.querySelector(".s.on");if(!on||!["home","likes","inbox","matchs","profil"].includes(on.id)||!R[on.id])return;
 if(document.activeElement&&on.contains(document.activeElement)&&document.activeElement.tagName==="INPUT")return;
 const y=on.scrollTop,hs=[...on.querySelectorAll(".hs")].map(h=>h.scrollLeft);R[on.id]();on.scrollTop=y;on.querySelectorAll(".hs").forEach((h,i)=>h.scrollLeft=hs[i]||0)},250)};
setInterval(()=>{if(S.uid&&tab==="home")rf()},30000);

/* ---- quotas, plan, notifications ---- */
const today=()=>new Date().toISOString().slice(0,10);
function quota(){const t=today(),pl=ME?prof(S.uid,ME).plan:"free",lc=S.day===t?S.lc:0,sc=S.day===t?S.sc:0;return{l:pl==="free"?30-lc:999,s:pl==="vip"?15-sc:pl==="premium"?5-sc:1-sc,pl}}
function bump(sup){bumpStat("likes");const t=today();if(S.day!==t){S.day=t;S.lc=0;S.sc=0}sup?S.sc++:S.lc++;db.collection("linklove_state").doc(S.uid).set({day:S.day,lc:S.lc,sc:S.sc},{merge:true}).catch(()=>{})}
{const l=like;like=function(id,sup,st){const q=quota();if(sup?q.s<=0:q.l<=0){$("#ov").innerHTML=`<div class="card"><div style="display:grid;justify-items:center">${IM("qgem",64)}</div><h3 style="margin-top:6px">Limite du jour atteinte</h3><p class="mut" style="margin:12px 0 20px;line-height:1.6">${sup?"Vous avez utilisé vos Super Likes du jour.":"Vous avez utilisé vos 30 likes du jour."} Passez Premium pour en avoir beaucoup plus.</p><button class="btn" onclick="prem()">Voir Premium</button><button class="btn o" style="margin-top:10px" onclick="ov()">Fermer</button></div>`;ov(1);return}bump(sup);return l(id,sup,st)}}
const seenA=()=>+localStorage.getItem("ll_ann")||0;
const instOK=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone||localStorage.getItem("ll_inst")==="1";
function notifCount(){return S.likedMe.filter(x=>!S.likes.includes(x)&&!S.supers.includes(x)&&!S.matches.includes(x)).length+(S.ann||[]).filter(a=>a.at>seenA()).length+(instOK()?0:1)}
notif=function(){const l=S.likedMe.map(byId).filter(Boolean),a=S.ann||[];
 $("#ov").innerHTML=`<div class="card" style="text-align:left;max-height:80dvh;overflow:auto"><h3 style="text-align:center">Notifications</h3>${instOK()?"":`<div class="row" style="gap:12px;margin-top:16px"><img src="icon-192.png" width="44" height="44" style="border-radius:12px" alt=""><div style="flex:1"><b>Installer Link Love</b><p class="mut" style="font-size:12px">Ajoutez l’app à votre écran d’accueil.</p></div><button class="chip" onclick="ov();instGo()">Installer</button></div>`}${a.map(x=>`<div class="row" style="gap:12px;margin-top:16px">${IM("qgift",36)}<div><b>Annonce</b><p class="mut" style="font-size:13px">${esc(x.text)}</p></div></div>`).join("")}${l.map(p=>`<div class="row" style="gap:12px;margin-top:16px">${AV(p,44,false)}<p>${p.n} a aimé votre profil</p></div>`).join("")}${!l.length&&!a.length&&instOK()?`<p class="mut ctr" style="margin:18px 0">Aucune notification pour le moment</p>`:""}<button class="btn" style="margin-top:20px" onclick="ov()">Fermer</button></div>`;ov(1);localStorage.setItem("ll_ann",Date.now());rf()};

/* ---- installation : notification dans l'app ---- */
function showInst(){if(instOK()||sessionStorage.getItem("ll_instd")||$("#inst")||!S.uid)return;const d=document.createElement("div");d.id="inst";d.className="card";
 d.innerHTML=`<img src="icon-192.png" alt="" width="46" height="46" style="border-radius:12px;flex:none"><div style="flex:1;min-width:0"><b>Installer Link Love</b><p class="mut" style="font-size:12px;line-height:1.3">Ouvrez l’app en un toucher, comme une vraie application.</p></div><button class="btn" style="width:auto;padding:10px 16px;font-size:14px" onclick="instGo()">Installer</button><button onclick="instX()" style="color:#c4b5fd">${ic("x")}</button>`;
 notes().appendChild(d);requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add("on")))}
function instX(){sessionStorage.setItem("ll_instd","1");const d=$("#inst");if(d){d.classList.remove("on");setTimeout(()=>d.remove(),500)}}
async function instGo(){instX();if(deferred){deferred.prompt();const r=await deferred.userChoice;deferred=null;if(r.outcome==="accepted")localStorage.setItem("ll_inst","1")}else installApp()}
addEventListener("appinstalled",()=>localStorage.setItem("ll_inst","1"));

/* ---- transitions ---- */
{const g=go;go=function(id){g(id);const e=$("#"+id);if(e&&e.animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches){const dx=["det","chat","signup","setup","welcome"].includes(id)?28:0;e.animate([{opacity:0,transform:`translate(${dx}px,${dx?0:14}px) scale(.985)`},{opacity:1,transform:"none"}],{duration:380,easing:"cubic-bezier(.22,1.25,.36,1)"})}
 if(id==="home"){setTimeout(showInst,2400);setTimeout(showEco,4800)}}}
SL[1].c="Demander le Boost";SL[1].s="Mettez votre profil en avant. L’administrateur valide votre demande.";

/* ---- démarrage / écoute temps réel ---- */
start=async function(u){if(!db){toast("Configuration Firebase manquante");return}
 try{const b=await db.collection("banned").doc(u.uid).get();if(b.exists){toast("Compte suspendu");fb.signOut();return}}catch(e){}
 S={...S,uid:u.uid,name:u.name||"Membre",email:u.email||"",likes:[],supers:[],passed:[],matches:[],chats:{},likedMe:[],unread:{},req:{},ann:[],day:"",lc:0,sc:0,loaded:0,eco:null};
 try{const d=await db.collection("linklove_profiles").doc(u.uid).get();ME=d.exists?d.data():null;
  if(ME&&ME.banned){toast("Compte suspendu");fb.signOut();return}
  listen();loadPh(u.uid);if(!ME||!ME.thumb)setup();else go("home");clearInterval(HB);HB=setInterval(beat,60000);beat()
 }catch(e){toast("Erreur Firestore : vérifiez les règles")}};
logout=function(){U.forEach(f=>f());U=[];clearInterval(HB);P.length=0;PHC={};fb&&fb.signOut();S.uid="";go("welcome")};
listen=function(){U.forEach(f=>f());U=[];Object.values(SUBS).forEach(f=>f());SUBS={};const c=n=>db.collection(n);
 U.push(c("linklove_profiles").orderBy("lastSeen","desc").limit(60).onSnapshot(s=>{S.loaded=1;P.length=0;s.forEach(d=>{const x=d.data();if(d.id!==S.uid&&!x.hidden&&!x.banned&&!x.paused&&x.name&&x.thumb)P.push(prof(d.id,x))});rf()}));
 U.push(c("linklove_profiles").doc(S.uid).onSnapshot(d=>{if(d.exists){ME=d.data();if(ME.banned){toast("Compte suspendu");logout();return}}rf()}));
 U.push(c("linklove_likes").where("to","==",S.uid).onSnapshot(s=>{S.likedMe=s.docs.map(d=>d.data().from);S.likesAt={};s.docs.forEach(d=>S.likesAt[d.data().from]=tm(d.data().at)||Date.now());rf()}));
 U.push(c("linklove_likes").where("from","==",S.uid).onSnapshot(s=>{S.likes=[];S.supers=[];s.forEach(d=>{const x=d.data();(x.sup?S.supers:S.likes).push(x.to)});rf()}));
 U.push(c("linklove_matches").where("users","array-contains",S.uid).onSnapshot(s=>{S.matches=[];S.matchAt={};s.forEach(d=>{const o=d.data().users.find(x=>x!==S.uid);S.matches.push(o);S.matchAt[o]=tm(d.data().at)||Date.now();sub(o,d.id)});rf()}));
 U.push(c("linklove_state").doc(S.uid).onSnapshot(d=>{const x=d.data()||{};S.passed=x.passed||[];S.favs=x.favs||[];S.day=x.day||"";S.lc=x.lc||0;S.sc=x.sc||0}));
 U.push(c("linklove_requests").where("uid","==",S.uid).onSnapshot(s=>{S.req={};s.forEach(d=>{const x=d.data();if(x.status==="pending"){S.req[x.type]="pending";if(x.item)S.req[x.item]="pending"}});rf()}));
 U.push(c("linklove_announcements").orderBy("at","desc").limit(5).onSnapshot(s=>{S.ann=s.docs.map(d=>({text:d.data().text,at:d.data().at?d.data().at.toMillis():Date.now()}));rf()}))};
sub=function(o,m){if(SUBS[m])return;SUBS[m]=db.collection("linklove_matches").doc(m).collection("messages").orderBy("at").limit(200).onSnapshot(s=>{
 S.chats[o]=s.docs.map(d=>({me:d.data().from===S.uid,t:esc(d.data().t)}));const open=$("#chat").classList.contains("on")&&S.cur===o;
 if(open){localStorage.setItem("ll_seen_"+o,Date.now());S.unread[o]=0;R.chat()}else{S.unread[o]=s.docs.filter(d=>d.data().from!==S.uid&&(d.data().at?d.data().at.toMillis():Date.now())>seen(o)).length;rf()}})};
async function loadPh(id){if(PHC[id]||PHL[id])return;PHL[id]=1;try{const d=await db.collection("linklove_photos").doc(id).get();PHC[id]=(d.data()||{}).photos||[]}catch(e){PHC[id]=[]}PHL[id]=0;
 if(S.cur===id&&$("#det").classList.contains("on"))R.det();if(id===S.uid&&$("#profil").classList.contains("on"))R.profil()}

/* ---- demandes Boost / Premium ---- */
async function reqMake(t){ov();try{await db.collection("linklove_requests").add({uid:S.uid,name:S.name,type:t,status:"pending",at:TS()});S.req[t]="pending";toast("Demande envoyée à l’administrateur");rf()}catch(e){toast("Envoi impossible, réessayez")}}
boost=function(){const m=ME?prof(S.uid,ME):{};$("#ov").innerHTML=`<div class="card"><div style="display:grid;justify-items:center">${IM("qbolt",64)}</div><h3>Boost</h3><p class="mut" style="margin:12px 0 20px;line-height:1.6">${m.boost?"Votre Boost est actif jusqu’à "+new Date(m.bu).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})+".":S.req.boost?"Votre demande est en attente de validation.":"Votre profil passe en tête de liste. L’administrateur valide votre demande."}</p>${m.boost||S.req.boost?"":`<button class="btn" onclick="reqMake('boost')">Demander un Boost</button>`}<button class="btn o" style="margin-top:10px" onclick="ov()">Fermer</button></div>`;ov(1)};
prem=function(){const m=ME?prof(S.uid,ME):{plan:"free"},pend=S.req.premium||S.req.vip;$("#ov").innerHTML=`<div class="card"><div style="display:grid;justify-items:center">${IM("qgem",64)}</div><h3>Link Love Premium</h3><p class="mut" style="margin:12px 0 18px;line-height:1.7;text-align:left">Premium : likes illimités et 5 Super Likes par jour.<br>VIP : likes illimités et 15 Super Likes par jour.<br>Gratuit : 30 likes et 1 Super Like par jour.</p>${m.plan!=="free"?`<p style="margin-bottom:14px">Votre niveau : <b>${m.lvl}</b>${m.pu?" jusqu’au "+new Date(m.pu).toLocaleDateString("fr-FR"):""}</p>`:pend?`<p class="mut" style="margin-bottom:14px">Votre demande est en attente de validation.</p>`:`<button class="btn" onclick="reqMake('premium')">Demander le Premium</button><button class="btn o" style="margin-top:10px" onclick="reqMake('vip')">Demander le VIP</button>`}<button class="btn o" style="margin-top:10px" onclick="ov()">Fermer</button></div>`;ov(1)};
gift=function(){$("#ov").innerHTML=`<div class="card"><div style="display:grid;justify-items:center">${IM("qgift",64)}</div><h3>Cadeaux</h3><p class="mut" style="margin:12px 0 20px">Les cadeaux arrivent bientôt.</p><button class="btn" onclick="ov()">Fermer</button></div>`;ov(1)};
more=function(id){$("#ov").innerHTML=`<div class="card"><h3>Options</h3><button class="btn o" style="margin-top:16px" onclick="rep('${id}')">Signaler le profil</button><button class="btn o" style="margin-top:10px" onclick="ov();pass('${id}')">Bloquer</button><button class="btn" style="margin-top:10px" onclick="ov()">Fermer</button></div>`;ov(1)};
function rep(id){$("#ov").innerHTML=`<div class="card"><h3>Motif du signalement</h3>${["Faux profil","Comportement inapproprié","Spam ou arnaque","Autre"].map(r=>`<button class="btn o" style="margin-top:10px" onclick="sendRep('${id}','${r}')">${r}</button>`).join("")}<button class="btn" style="margin-top:14px" onclick="ov()">Annuler</button></div>`}
async function sendRep(id,r){ov();try{await db.collection("linklove_reports").add({from:S.uid,to:id,reason:r,status:"open",at:TS()});toast("Signalement envoyé, merci")}catch(e){toast("Envoi impossible")}}

/* ---- Link Messenger ---- */
match=function(p){nav();$("#ov").innerHTML=`<div class="card"><div class="sp" style="display:grid;justify-items:center">${LOGO(110)}</div><h2 class="title love" style="font-size:32px;margin:6px 0">C’est un match !</h2><p class="mut" style="margin-bottom:20px">Vous et ${p.n} vous êtes plu mutuellement.</p><button class="btn" onclick="ov();chatWith('${p.id}')">${ic("chat")} Envoyer un message</button><a class="btn o" style="margin-top:10px;text-decoration:none;color:#fff" href="${MSGR}" target="_blank" rel="noopener">${IM("t1",24,"border-radius:6px")} Continuer sur Link Messenger</a><button class="btn o" style="margin-top:10px" onclick="ov();$('#det').classList.contains('on')?next():go(tab)">Continuer</button></div>`;ov(1)};
function hideM(id){localStorage.setItem("ll_mh_"+id,"1");R.chat()}
function shareM(){const i=$("#mi");i.value="Continuons notre discussion sur Link Messenger : "+MSGR;send()}
R.chat=()=>{const p=byId(S.cur);if(!p){go("inbox");return}const c=S.chats[p.id]||[];
 $("#chat").innerHTML=`<div class="row" style="gap:12px;padding:max(env(safe-area-inset-top),14px) 14px 10px;border-bottom:1px solid rgba(196,160,255,.25)"><button class="rb" onclick="go('inbox')">${ic("bk")}</button>${AV(p,46)}<div style="flex:1"><b>${p.n}</b><p class="mut" style="font-size:12px">${p.on?"En ligne":"Hors ligne"}</p></div><button class="rb" onclick="openP('${p.id}')">${ic("user")}</button></div>
 ${localStorage.getItem("ll_mh_"+p.id)?"":`<div class="card" style="margin:10px 14px 0;padding:12px;display:flex;gap:12px;align-items:center;flex:none">${IM("t1",42,"border-radius:11px")}<div style="flex:1;min-width:0"><b style="font-size:14px">Continuez sur Link Messenger</b><p class="mut" style="font-size:12px;line-height:1.35">Poursuivez la discussion dans l’écosystème Link.</p><div class="row" style="gap:8px;margin-top:8px"><a class="chip" style="color:#fff;text-decoration:none" href="${MSGR}" target="_blank" rel="noopener">Ouvrir</a><button class="chip" onclick="shareM()">Envoyer le lien</button></div></div><button onclick="hideM('${p.id}')" style="color:#c4b5fd">${ic("x")}</button></div>`}
 <div id="msgs">${c.length?c.map(b=>`<div class="bb ${b.me?"me":"th"}">${bub(b.t)}</div>`).join(""):`<p class="mut ctr" style="margin-top:30px">Envoyez le premier message à ${p.n}.</p>`}</div><div class="cb"><input id="mi" placeholder="Écrire un message" maxlength="1000" onkeydown="if(event.key==='Enter')send()"><button onclick="send()">${ic("sd")}</button></div>`;const m=$("#msgs");m.scrollTop=m.scrollHeight};
R.inbox=()=>{const m=S.matches.map(byId).filter(Boolean);$("#inbox").innerHTML=`<h2 class="title" style="font-size:28px;margin:6px 0 16px">Messages</h2>${m.length?m.map(p=>{const c=S.chats[p.id]||[],l=c[c.length-1];return `<button class="card li" onclick="chatWith('${p.id}')">${AV(p,60)}<div><b>${p.n}</b><p class="mut">${l?pv(l.t):"Dites bonjour à "+p.n}</p></div>${S.unread[p.id]?`<span class="badge" style="position:static">${S.unread[p.id]}</span>`:""}</button>`}).join(""):empty("Aucune conversation","Faites un match pour commencer à discuter.")}`};

/* ---- accueil de démarrage fidèle ---- */
R.splash=()=>{const tl=(k,l,f,st="")=>`<div onclick="${f}" style="cursor:pointer"><b style="background:none;box-shadow:none;width:auto;height:auto">${IM(k,50,st)}</b>${l}</div>`;
 $("#splash").innerHTML=`<img src="${IMG.hrt1}" alt="" class="sp" style="position:absolute;left:8%;top:27%;width:30px;opacity:.75"><img src="${IMG.hrt2}" alt="" class="sp" style="position:absolute;right:9%;top:21%;width:30px;opacity:.8"><img src="${IMG.hrt2}" alt="" class="sp" style="position:absolute;right:20%;top:30%;width:20px;opacity:.55">
 <div style="padding-top:7vh"><div class="sp">${LOGO(150)}</div><div style="margin-top:6px">${BRAND(50)}</div><p style="margin-top:12px;font-size:17px">Aime • Discute • Construis ton histoire</p><p style="margin:38px 12px 34px;line-height:1.55;font-size:18px">Une nouvelle façon<br>de rencontrer, d’aimer et de partager<br>dans l’univers Link</p><button class="btn" style="width:78%;margin:auto;font-size:19px;padding:17px" onclick="go('welcome')">Commencer ${ic("ar")}</button><p class="mut" style="margin-top:32px;font-size:13px">Un service de l’écosystème Link</p>
 <div class="eco" style="max-width:340px;margin:12px auto 0">${tl("t1","Link<br>Messenger",`window.open('${MSGR}','_blank')`)}${tl("t2","Nova<br>World","toast('Nova World bientôt disponible ici')")}${tl("t3","ER<br>International","toast('ER International bientôt disponible ici')")}<div><b style="background:none;box-shadow:none;width:auto;height:auto"><img src="logo_s.png" alt="" style="width:52px"></b>Link<br>Love</div></div></div>`};
if($("#splash").classList.contains("on"))R.splash();

/* ---- photos ---- */
const cmpU=(d,max,q)=>new Promise(res=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);res(c.toDataURL("image/jpeg",q))};im.src=d});
const cmpF=(f,max,q)=>new Promise(res=>{const r=new FileReader();r.onload=()=>cmpU(r.result,max,q).then(res);r.readAsDataURL(f)});
function drawPh(){$("#phg").innerHTML=Array.from({length:6},(_,i)=>PH[i]?`<div style="position:relative;aspect-ratio:3/4;border-radius:16px;background:url('${PH[i]}') center/cover;border:1px solid rgba(196,160,255,.5)">${i===0?`<span class="chip" style="position:absolute;left:6px;bottom:6px;padding:3px 8px;font-size:11px">Principale</span>`:""}<button onclick="rmPh(${i})" style="position:absolute;right:6px;top:6px;width:26px;height:26px;border-radius:50%;background:rgba(7,3,26,.75);display:grid;place-items:center">${ic("x")}</button></div>`:`<label style="aspect-ratio:3/4;border-radius:16px;border:1px dashed rgba(196,160,255,.5);display:grid;place-items:center;color:#c4b5fd;cursor:pointer;background:rgba(40,15,90,.35)"><span style="font-size:30px;line-height:1">+</span><input type="file" accept="image/*" style="display:none" onchange="pickAt(${i},this)"></label>`).join("")}
async function pickAt(i,inp){const f=inp.files[0];if(!f)return;toast("Chargement de la photo");PH[Math.min(i,PH.length)]=await cmpF(f,640,.7);drawPh()}
function rmPh(i){PH.splice(i,1);drawPh()}
setup=function(){let e=$("#setup");if(!e){e=document.createElement("section");e.id="setup";e.className="s";$("#app").appendChild(e)}const m=ME||{},q=s=>String(s||"").replace(/"/g,"&quot;");
 PH=(PHC[S.uid]||[]).slice();if(!PH.length&&m.thumb)PH=[m.thumb];
 e.innerHTML=`<div class="ctr">${LOGO(70)}${BRAND(34)}<p class="mut" style="margin:8px 0 18px">${ME&&ME.thumb?"Modifiez votre profil":"Créez votre profil pour rencontrer des membres"}</p></div><p style="margin:0 2px 8px;font-weight:600">Vos photos <span class="mut" style="font-weight:400">(jusqu’à 6)</span></p><div id="phg" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:18px"></div>
 <label class="fld">${IM("fuser",32)}<div><small>Nom affiché</small><input id="s_n" maxlength="30" value="${q(m.name||S.name)}" placeholder="Votre prénom"></div></label>
 <label class="fld">${IM("star",30)}<div><small>Âge (18 ans minimum)</small><input id="s_a" type="number" inputmode="numeric" min="18" max="99" value="${m.age||""}" placeholder="Votre âge"></div></label>
 <label class="fld">${ic("pin")}<div><small>Ville et pays</small><input id="s_c" maxlength="40" value="${q(m.city)}" placeholder="Lomé, Togo"></div></label>
 <label class="fld">${ic("chat")}<div><small>Phrase d’accroche</small><input id="s_b" maxlength="90" value="${q(m.bio)}" placeholder="Je crois en l’amour vrai..."></div></label>
 <label class="fld">${IM("person",30)}<div><small>À propos de moi</small><input id="s_o" maxlength="250" value="${q(m.about)}" placeholder="Parlez de vous"></div></label>
 <label class="fld">${IM("iheart",30)}<div><small>Centres d’intérêt (séparés par une virgule)</small><input id="s_i" value="${q((m.interests||[]).join(", "))}" placeholder="Musique, Voyage, Football"></div></label>
 <button class="btn" onclick="saveProfile()">Enregistrer mon profil ${ic("ar")}</button>${ME&&ME.thumb?`<button class="btn o" style="margin-top:10px" onclick="go('profil')">Annuler</button>`:`<button class="btn o" style="margin-top:10px" onclick="logout()">Se déconnecter</button>`}`;go("setup");drawPh();
 if(S.uid&&!PHC[S.uid])loadPh(S.uid).then(()=>{if(!PH.length||PH.length===1)PH=(PHC[S.uid]||PH).slice();drawPh()})};
saveProfile=async function(){const n=$("#s_n").value.trim(),a=+$("#s_a").value,c=$("#s_c").value.trim();
 if(!PH.length)return toast("Ajoutez au moins une photo");if(!n||!c)return toast("Nom et ville obligatoires");if(!(a>=18&&a<=99))return toast("Âge : 18 ans minimum");toast("Enregistrement...");
 try{const thumb=await cmpU(PH[0],360,.68),d={name:n,age:a,city:c,bio:$("#s_b").value.trim(),about:$("#s_o").value.trim(),interests:$("#s_i").value.split(",").map(x=>x.trim()).filter(Boolean).slice(0,8),thumb,pn:PH.length,lastSeen:TS()};if(!ME||!ME.createdAt)d.createdAt=TS();
  await db.collection("linklove_photos").doc(S.uid).set({photos:PH});await db.collection("linklove_profiles").doc(S.uid).set(d,{merge:true});
  PHC[S.uid]=PH.slice();ME={...(ME||{}),...d};S.name=n;toast("Profil enregistré");go("home")}catch(e){toast("Enregistrement impossible : photos trop lourdes ou règles")}};

/* ---- profil d'un membre (maquette) ---- */
const hroInfo=(p,sh)=>`<div class="row" style="gap:10px;flex-wrap:wrap"><h1 style="font-size:36px">${p.n}</h1>${p.verified?IM("verif",32):""}${p.plan!=="free"?`<span class="chip" style="gap:6px;padding:5px 12px">${IM("scrown",20)}${p.lvl}</span>`:""}</div><p class="row" style="gap:8px;margin:6px 0 12px;font-size:17px"><span style="color:#d946ef;display:grid">${ic("pin")}</span>${p.a?p.a+" ans • ":""}${p.v}</p><div class="row" style="gap:8px;flex-wrap:wrap">${p.int.slice(0,3).map(tg).join("")}</div><p style="margin-top:12px;font-size:16px;line-height:1.35">${p.bio}</p>`;
function hpt(e){const p=byId(S.cur),n=(PHC[S.cur]||[]).length;if(!p||n<2)return;const r=$("#hero").getBoundingClientRect(),x=e.clientX-r.left;S.pi=x<r.width*.4?(S.pi+n-1)%n:x>r.width*.6?(S.pi+1)%n:S.pi;R.det()}
R.det=()=>{const p=byId(S.cur);if(!p){go("home");return}loadPh(p.id);const ph=PHC[p.id]||[],n=ph.length||p.pn||1,i=Math.min(S.pi||0,n-1),it=p.int,sh=S.ia?it:it.slice(0,4);
$("#det").innerHTML=`<div class="hero" id="hero" style="${bgF({photo:ph[i]||p.thumb})};height:54dvh;min-height:350px" onclick="hpt(event)"><div class="top" onclick="event.stopPropagation()"><button class="rb" onclick="go(tab)">${ic("bk")}</button><div class="row" style="gap:8px">${LOGO(34)}<b style="font-size:22px">Link <span class="love">Love</span></b></div><button class="rb" onclick="more('${p.id}')">${ic("dt")}</button></div>
${p.on?`<span class="chip" style="position:absolute;top:84px;left:16px;z-index:1"><i style="width:14px;height:14px;border-radius:50%;background:#22c55e;box-shadow:0 0 6px rgba(34,197,94,.7)"></i>En ligne</span>`:""}${n>1?`<span class="chip" style="position:absolute;top:84px;right:16px;z-index:1">${ic("gal")} ${i+1} / ${n}</span>`:""}${hroInfo(p)}</div>
<div style="padding:12px 16px 0"><div class="card" style="padding:14px"><div class="row" style="justify-content:space-between;margin-bottom:6px"><b class="row" style="gap:10px">${IM("person",28)}À propos de moi</b><a id="abm" style="color:#f0abfc" onclick="abt()">Voir plus ${ic("ar")}</a></div><p id="abp" class="clamp" style="line-height:1.45;color:#e9d5ff;font-size:15px">${p.about}</p></div>
<div class="card" style="padding:14px;margin-top:12px"><b class="row" style="gap:10px">${IM("star",28)}Centres d’intérêt</b><div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">${sh.map(tg).join("")}${!S.ia&&it.length>4?`<span class="chip" onclick="allI()">+${it.length-4}</span>`:""}</div></div>
<div class="row" style="gap:10px;margin-top:12px"><div class="card stat"><div style="display:grid;justify-items:center">${IM("susers",36)}</div><b style="font-size:20px">${p.a||"-"}</b><p class="mut" style="font-size:12px">Âge</p></div><div class="card stat"><div style="display:grid;justify-items:center">${IM("sheart",34)}</div><b style="font-size:20px">${it.length}</b><p class="mut" style="font-size:12px">Intérêts</p></div><div class="card stat"><div style="display:grid;justify-items:center">${IM("scrown",34)}</div><p style="font-size:12px">Niveau</p><b style="color:#facc15;font-size:18px">${p.lvl}</b></div></div></div>
<div class="acts" style="position:sticky;bottom:0;margin-top:10px;padding:18px 20px max(env(safe-area-inset-bottom),14px);background:linear-gradient(0deg,rgba(7,3,26,.95) 55%,transparent)"><button onclick="pass('${p.id}')"><span class="c">${ic("x")}</span>Passer</button><button onclick="like('${p.id}')"><span class="c big">${ic("h","f")}</span>Like</button><button onclick="like('${p.id}',1)"><span class="c" style="color:#c084fc">${ic("st","f")}</span>Super Like</button></div>`};
{const o=openP;openP=function(id){S.pi=0;o(id)}}
{const nx=next;next=function(){S.pi=0;nx()}}

/* ---- ma page de profil ---- */
R.profil=()=>{if(!ME||!ME.thumb){setup();return}const m=prof(S.uid,ME),ph=PHC[S.uid]||[m.thumb],adm=(S.email||"").toLowerCase()===ADMIN_EMAIL,rq=S.req||{},
 bs=m.boost?"Actif jusqu’à "+new Date(m.bu).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}):rq.boost?"Demande en attente":"Demander un Boost",
 ps=m.plan!=="free"?m.lvl+(m.pu?" jusqu’au "+new Date(m.pu).toLocaleDateString("fr-FR"):""):rq.premium||rq.vip?"Demande en attente":"Passer Premium",
 row=(i,t,s,f)=>`<button class="card li" onclick="${f}">${i}<div><b>${t}</b><p class="mut">${s}</p></div>${ic("ar")}</button>`,nl=S.likedMe.length;
$("#profil").innerHTML=`<div class="hero" style="${bgF({photo:ph[0]})};height:46dvh;min-height:320px;margin:-14px -16px 0"><div class="top"><span style="width:44px"></span><div class="row" style="gap:8px">${LOGO(34)}<b style="font-size:22px">Link <span class="love">Love</span></b></div><button class="rb" onclick="setup()">${ic("pen")}</button></div><span class="chip" style="position:absolute;top:84px;left:16px;z-index:1"><i style="width:14px;height:14px;border-radius:50%;background:#22c55e;box-shadow:0 0 6px rgba(34,197,94,.7)"></i>En ligne</span>${hroInfo(m)}</div>
<div class="row" style="gap:10px;margin-top:14px"><div class="card stat"><div style="display:grid;justify-items:center">${IM("sheart",34)}</div><b style="font-size:20px">${nl}</b><p class="mut" style="font-size:12px">Likes reçus</p></div><div class="card stat"><div style="display:grid;justify-items:center">${IM("susers",36)}</div><b style="font-size:20px">${S.matches.length}</b><p class="mut" style="font-size:12px">Matchs</p></div><div class="card stat"><div style="display:grid;justify-items:center">${IM("scrown",34)}</div><p style="font-size:12px">Niveau</p><b style="color:#facc15;font-size:18px">${m.lvl}</b></div></div>
<div class="card" style="padding:14px;margin-top:12px"><b class="row" style="gap:10px;margin-bottom:6px">${IM("person",28)}À propos de moi</b><p style="line-height:1.45;color:#e9d5ff;font-size:15px">${m.about||"Ajoutez une description pour vous présenter."}</p></div>
<div class="card" style="padding:14px;margin-top:12px"><b class="row" style="gap:10px">${IM("star",28)}Centres d’intérêt</b><div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">${m.int.length?m.int.map(tg).join(""):`<span class="mut" style="font-size:14px">Aucun intérêt renseigné</span>`}</div></div>
${ph.length>1?`<div class="card" style="padding:14px;margin-top:12px"><b class="row" style="gap:10px;margin-bottom:10px">${ic("gal")} Mes photos</b><div class="hs">${ph.map(u=>`<div style="flex:none;width:92px;aspect-ratio:3/4;border-radius:14px;background:url('${u}') center/cover;border:1px solid rgba(196,160,255,.4)"></div>`).join("")}</div></div>`:""}
${ecoCard()}<div style="margin-top:14px">${row(IM("qbolt",36),"Boost",bs,"boost()")}${row(IM("qgem",36),"Premium",ps,"prem()")}${row(IM("qusers",36),"Inviter des amis","Partagez Link Love","invite()")}${row(`<span style="width:36px;display:grid;place-items:center;color:#c4b5fd">${ic("eo")}</span>`,ME.paused?"Réactiver mon profil":"Mettre mon profil en pause",ME.paused?"Votre profil est masqué pour les autres":"Vous n’apparaissez plus dans les profils","pauseT()")}${adm?`<a class="card li" style="text-decoration:none;color:#fff" href="admin.html">${IM("shield",36)}<div><b>Espace administrateur</b><p class="mut">Gérer les membres, demandes et signalements</p></div>${ic("ar")}</a>`:""}${row(`<span style="width:36px;display:grid;place-items:center;color:#c4b5fd">${ic("lg")}</span>`,"Se déconnecter",esc(S.email||S.name),"logout()")}${row(`<span style="width:36px;display:grid;place-items:center;color:#f87171">${ic("x")}</span>`,"Supprimer mon compte Link Love","Efface mon profil et mes photos","delAsk()")}</div>`};

/* ================= v8 : écosystème, fluidité, compte ================= */
const NOVA_URL="",ER_URL="";/* colle ici les adresses de Nova World et ER International pour afficher les boutons Ouvrir / Créer */
try{db&&db.enablePersistence({synchronizeTabs:true}).catch(()=>{})}catch(e){}
const notes=()=>{let n=$("#notes");if(!n){n=document.createElement("div");n.id="notes";$("#app").appendChild(n)}return n};
const SKEL=()=>`<div class="hs">${[0,1,2].map(()=>`<div class="pc sk" style="box-shadow:none"></div>`).join("")}</div>`;
const LL_KEYS=["displayName","email","photoURL","apps","lastSeen"];
async function ecoCheck(){const g=async c=>{try{const d=await db.collection(c).doc(S.uid).get();return d.exists?d.data():null}catch(e){return null}};
 const [u,nu,er,eco]=await Promise.all([g("users"),g("nova_users"),g("er_users"),g("ecosysteme")]);
 const msg=(!!u&&(Object.keys(u).some(k=>!LL_KEYS.includes(k))||(u.apps||[]).some(a=>a!=="link-love")))||!!(eco&&eco.linkMessenger),nova=!!nu||!!(eco&&eco.nova);
 S.eco={msg,nova,er:!!er};
 if(S.uid&&ME&&ME.thumb)db.collection("ecosysteme").doc(S.uid).set({linkLove:true},{merge:true}).catch(()=>{});
 rf();return S.eco}
const ecoRow=(k,l,ok,url)=>`<div class="row" style="gap:12px;margin-top:12px">${IM(k,38,k==="t2"?"border-radius:50%":"border-radius:11px")}<div style="flex:1;min-width:0"><b style="font-size:14px">${l}</b><p style="font-size:12px;color:${ok?"#4ade80":"#fbbf24"}">${ok?"Compte trouvé":"Pas encore de compte"}</p></div>${url?`<a class="chip" style="color:#fff;text-decoration:none" href="${url}" target="_blank" rel="noopener">${ok?"Ouvrir":"Créer"}</a>`:""}</div>`;
const ecoBody=r=>ecoRow("t1","Link Messenger",r.msg,MSGR)+ecoRow("t2","Nova World",r.nova,NOVA_URL)+ecoRow("t3","ER International",r.er,ER_URL);
function ecoCard(){const r=S.eco;return `<div class="card" style="padding:14px;margin-top:12px"><div class="row" style="justify-content:space-between"><b>Écosystème Link</b><button class="chip" style="padding:5px 12px;font-size:12px" onclick="ecoCheck()">Vérifier</button></div><p class="mut" style="font-size:12px;margin-top:2px">Même compte Google pour toutes les apps Link.</p>${r?ecoBody(r):`<p class="mut" style="margin-top:12px;font-size:13px">Vérification en cours...</p>`}</div>`}
function noteX(id){const d=$("#"+id);if(d){d.classList.remove("on");setTimeout(()=>d.remove(),600)}}
async function showEco(){if(!S.uid||sessionStorage.getItem("ll_eco")||$("#eco"))return;sessionStorage.setItem("ll_eco","1");const r=await ecoCheck(),d=document.createElement("div");d.id="eco";d.className="card";
 d.innerHTML=`<div class="row" style="justify-content:space-between"><b>${r.msg&&r.nova?"Vos comptes Link sont reliés":"Votre écosystème Link"}</b><button onclick="noteX('eco')" style="color:#c4b5fd">${ic("x")}</button></div><p class="mut" style="font-size:12px;margin-top:2px">Même compte Google pour toutes les apps Link.</p>${ecoBody(r)}`;
 notes().appendChild(d);requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add("on")));setTimeout(()=>noteX("eco"),20000)}

/* like / passer : réponse immédiate, réseau en arrière-plan */
function limitModal(sup){$("#ov").innerHTML=`<div class="card"><div style="display:grid;justify-items:center">${IM("qgem",64)}</div><h3 style="margin-top:6px">Limite du jour atteinte</h3><p class="mut" style="margin:12px 0 20px;line-height:1.6">${sup?"Vous avez utilisé vos Super Likes du jour.":"Vous avez utilisé vos 30 likes du jour."} Passez Premium pour en avoir beaucoup plus.</p><button class="btn" onclick="prem()">Voir Premium</button><button class="btn o" style="margin-top:10px" onclick="ov()">Fermer</button></div>`;ov(1)}
function fly(dir,cb){const e=$("#det");if(!e.animate||matchMedia("(prefers-reduced-motion: reduce)").matches){cb();return}const cur=getComputedStyle(e).transform;e.classList.remove("sw");
 const a=e.animate([{transform:cur==="none"?"none":cur,opacity:1},{transform:`translateX(${dir*120}%) rotate(${dir*16}deg)`,opacity:0}],{duration:270,easing:"cubic-bezier(.4,0,.8,.6)",fill:"forwards"});
 a.onfinish=()=>{e.style.transform="";cb();a.cancel();e.animate([{opacity:0,transform:"translateY(26px) scale(.97)"},{opacity:1,transform:"none"}],{duration:450,easing:"cubic-bezier(.22,1.25,.36,1)"})}}
like=function(id,sup,st){const p=byId(id);if(!p||!S.uid)return;const q=quota();if(sup?q.s<=0:q.l<=0){limitModal(sup);return}
 const b=document.querySelector("#det.on .acts .big");if(b){b.classList.remove("beat");void b.offsetWidth;b.classList.add("beat")}
 bump(sup);const arr=sup?S.supers:S.likes;arr.push(id);const mt=S.likedMe.includes(id),det=$("#det").classList.contains("on");
 const rb=()=>{const i=arr.indexOf(id);if(i>-1)arr.splice(i,1);toast("Action impossible, réessayez");rf()};
 db.collection("linklove_likes").doc(S.uid+"_"+id).set({from:S.uid,to:id,sup:!!sup,at:TS()}).then(()=>mt?db.collection("linklove_matches").doc(mid(S.uid,id)).set({users:[S.uid,id],at:TS()}):0).catch(rb);
 if(mt){if(!S.matches.includes(id))S.matches.push(id);bumpStat("matches");match(p);return}
 toast(sup?"Super Like envoyé":"Vous avez aimé "+p.n.replace(/&amp;/g,"&"));
 if(st){rf()}else if(det)fly(1,next);else go(tab)};
pass=function(id){if(!S.passed.includes(id))S.passed.push(id);db.collection("linklove_state").doc(S.uid).set({passed:S.passed.slice(-300)},{merge:true}).catch(()=>{});toast("Profil passé");$("#det").classList.contains("on")?fly(-1,next):go(tab)};

/* préchargement des photos du profil suivant */
{const d=R.det;R.det=()=>{d();const n=unseen().find(x=>x.id!==S.cur);if(n)setTimeout(()=>loadPh(n.id),400)}}

/* rafraîchissement seulement si quelque chose a changé */
const tm=x=>x&&x.toMillis?x.toMillis():0;let SIG="";
const sigOf=()=>JSON.stringify([tab,P.map(p=>p.id+(p.on?1:0)+p.boost+p.plan+(p.verified?1:0)).join(),S.likedMe.length,S.likes.length,S.supers.length,S.passed.length,S.matches.join(),Object.values(S.unread).join(),Object.keys(S.chats).map(k=>(S.chats[k]||[]).length).join(),S.req,(S.ann||[]).length,ME?[ME.plan,ME.verified,ME.paused,(ME.thumb||"").length,tm(ME.boostUntil),tm(ME.planUntil)]:0,S.loaded,S.eco]);
rf=function(){clearTimeout(rft);rft=setTimeout(()=>{nav();const on=document.querySelector(".s.on");if(!on||!["home","likes","inbox","matchs","profil"].includes(on.id)||!R[on.id])return;
 if(document.activeElement&&on.contains(document.activeElement)&&document.activeElement.tagName==="INPUT")return;
 const s=sigOf();if(s===SIG)return;SIG=s;const y=on.scrollTop,hs=[...on.querySelectorAll(".hs")].map(h=>h.scrollLeft);R[on.id]();on.scrollTop=y;on.querySelectorAll(".hs").forEach((h,i)=>h.scrollLeft=hs[i]||0)},180)};
{const g=go;go=function(id){SIG="";g(id)}}

/* pause et suppression du compte */
async function pauseT(){const v=!(ME&&ME.paused);try{await db.collection("linklove_profiles").doc(S.uid).update({paused:v});toast(v?"Profil en pause":"Profil visible à nouveau")}catch(e){toast("Action impossible")}}
function delAsk(){$("#ov").innerHTML=`<div class="card"><h3>Supprimer mon compte Link Love ?</h3><p class="mut" style="margin:14px 0 20px;line-height:1.6">Votre profil, vos photos et vos préférences seront effacés. Votre compte Google et vos autres apps Link ne sont pas touchés.</p><button class="btn" style="background:linear-gradient(90deg,#b91c1c,#ef4444)!important" onclick="delDo()">Supprimer définitivement</button><button class="btn o" style="margin-top:10px" onclick="ov()">Annuler</button></div>`;ov(1)}
async function delDo(){ov();try{const u=S.uid,c=n=>db.collection(n).doc(u);const l=await db.collection("linklove_likes").where("from","==",u).get();await Promise.all(l.docs.map(d=>d.ref.delete()));await Promise.all([c("linklove_photos").delete(),c("linklove_state").delete()]);await c("linklove_profiles").delete();toast("Compte Link Love supprimé");logout()}catch(e){toast("Suppression impossible, réessayez")}}
