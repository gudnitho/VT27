/* Vistar appið svo það opnist líka án netsambands. Nær í nýjustu útgáfu þegar net er til staðar,
   en bíður ekki lengur en í nokkrar sekúndur eftir hægu neti á fjallinu. */
var C="vt27-v94";
/* Kort, myndir og letur fara í sér geymslu sem lifir milli útgáfa, svo þau séu ekki sótt aftur við hverja uppfærslu.
   Þegar mynd eða korti er skipt út fær það nýtt skráarheiti og gamla skráin hreinsast út. */
var K="vt27-kort-1";
var CORE=["./","./index.html","./manifest.webmanifest","./icon-192.png","./apple-touch-icon.png","./wx.json","./utlit-1.js"];
/* útlitið: letur, svið forsíðunnar í fjórum birtum, hausar undirsíðna og merkið í opnuninni */
var L=["morgunn","dagur","solsetur","kvold"],H="heim marielle hopur vedur stika lyftur veitingar svaedid laera pakk hjalp d6 d7 d8 d9 d10 d11 d12 d13".split(" "),UTLIT=["./letur-mona-1.woff2","./merki-1.js"];
L.forEach(function(l){["b","f","s"].forEach(function(x){UTLIT.push("./svid-"+x+"-"+l+"-1.webp")})});
L.forEach(function(l){H.forEach(function(h){UTLIT.push("./haus-"+h+"-"+l+"-1.webp")})});
for(var n=6;n<14;n++)UTLIT.push("./haus-g"+n+"-1.webp");
/* breiðu myndirnar eru aðeins sóttar í tölvu og spjaldtölvu */
var BREITT=L.map(function(l){return"./svid-v-"+l+"-1.webp"});
var MAPS=UTLIT.concat(["./kort-heim-2.jpg","./kort-3d-2.jpg","./kort-3vallees.jpg","./kort-orelle.jpg","./kort-orelle-inset.jpg","./kort-heim-hd-2.jpg","./kort-3vallees-hd.jpg",
 /* fjallakortin: vél, gögn, hæðir, fjarlæg fjöll, smáform landsins, þekja, tré og skíðamaður */
 "./kort-vel-8.js","./kort-gogn-4.js","./kort-haed-1.png","./kort-fjaer-1.png","./kort-form-1.webp","./kort-thekja-1.webp","./kort-tre-1.webp","./kort-madur-1.png",
 /* toppasafnið */
 "./toppar-s-1.webp","./toppar-n-1.webp"]);
/* önnur mál: sótt þegar þau eru valin og geymd eftir það. Þýðingin fær nýtt númer í hverri útgáfu */
var SEINNA=BREITT.concat(["./mal-en-94.js","./kort-heim-en-1.jpg","./kort-heim-hd-en-1.jpg","./mal-fr-94.js","./kort-heim-fr-1.jpg","./kort-heim-hd-fr-1.jpg","./mal-de-94.js","./kort-heim-de-1.jpg","./kort-heim-hd-de-1.jpg",
 /* þýðingar gamla útlitsins */
 "./mal-en-94g.js","./mal-fr-94g.js","./mal-de-94g.js",
 /* eldri kortavél, aðeins sótt ef sími ræður ekki við þá nýju */
 "./kort-vel-4.js","./kort-snjor-1.webp"]);
function isMap(u){return u.origin===location.origin&&/\/(kort|mal|svid|haus|letur|merki|toppar)-[^\/]+\.(jpg|png|webp|js|woff2)$/.test(u.pathname)}
/* sækir það sem vantar í kortageymsluna, fáar skrár í einu svo forsíðan sé komin inn þótt netið sé hægt.
   Keyrt við uppsetningu og svo í mesta lagi einu sinni á klukkustund þegar appið er opnað, ef eitthvað náðist ekki eða var hreinsað */
var fyllt=0;
function fylla(){fyllt=Date.now();return caches.open(K).then(function(k){return k.keys().then(function(rs){var til={};rs.forEach(function(r){til[new URL(r.url).pathname]=1});
 var q=MAPS.filter(function(u){return!til[new URL(u,location.href).pathname]});
 function naest(){var u=q.shift();if(!u)return Promise.resolve();return caches.match(u).then(function(o){return o?k.put(u,o):k.add(u)}).catch(function(){}).then(naest)}
 return Promise.all([naest(),naest(),naest(),naest()])})})}
self.addEventListener("install",function(e){self.skipWaiting();
 e.waitUntil(caches.open(C).then(function(c){return c.addAll(CORE.map(function(u){return new Request(u,{cache:"reload"})}))}).then(fylla).then(function(){
  /* gamla útlitið: aðeins sótt aftur hjá þeim sem hafa notað það */
  return caches.match("./gamla.html").then(function(m){if(m)return caches.open(C).then(function(c){return c.add(new Request("./gamla.html",{cache:"reload"}))})}).catch(function(){})}))});
/* fleiri öpp eru á sama léni: aðeins eldri geymslur þessa apps eru hreinsaðar */
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==C&&k!==K&&k.indexOf("vt27-")===0}).map(function(k){return caches.delete(k)}))}).then(function(){
 var keep=MAPS.concat(SEINNA).map(function(m){return new URL(m,location.href).pathname});
 return caches.open(K).then(function(k){return k.keys().then(function(rs){return Promise.all(rs.filter(function(r){var u=new URL(r.url);return u.origin!==location.origin||(isMap(u)&&keep.indexOf(u.pathname)<0)}).map(function(r){return k.delete(r)}))})})}).then(function(){return self.clients.claim()}))});
function good(r){return r&&(r.ok||r.type==="opaque")}
self.addEventListener("fetch",function(e){var r=e.request;if(r.method!=="GET")return;var u=new URL(r.url),map=isMap(u);
 if(u.origin!==location.origin)return;
 /* kort, myndir og letur: beint úr geymslu */
 if(map){e.respondWith(caches.open(K).then(function(k){return k.match(r,{ignoreSearch:true}).then(function(m){
   if(m)return m;return fetch(r).then(function(res){if(good(res))return k.put(r,res.clone()).then(function(){return res});return res}).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(o){return o||Response.error()})})})}));return}
 /* annað: net fyrst, en geymda útgáfan ef netið svarar ekki í tæka tíð. wx.json?t=… vistað án fyrirspurnarstrengs */
 var nav=r.mode==="navigate",key=(u.search&&!nav)?u.origin+u.pathname:r;
 function stored(){return caches.match(key,{ignoreSearch:nav}).then(function(m){return m||(nav?caches.match("./index.html"):undefined)})}
 var net=fetch(r).then(function(res){if(good(res)){var cp=res.clone();return caches.open(C).then(function(c){return c.put(key,cp)}).catch(function(){}).then(function(){return res})}return res});
 e.waitUntil(net.then(function(res){if(nav&&good(res)&&Date.now()-fyllt>36e5)return fylla()}).catch(function(){}));
 e.respondWith(new Promise(function(ok){var done=false;function give(x){if(!done){done=true;ok(x)}}
  var t=setTimeout(function(){stored().then(function(m){if(m)give(m)})},nav?3500:5000);
  net.then(function(res){clearTimeout(t);if(done)return;if(good(res)||!nav)return give(res);stored().then(function(m){give(m||res)})},
   function(){clearTimeout(t);if(done)return;stored().then(function(m){give(m||Response.error())})})}))});
