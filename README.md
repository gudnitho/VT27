# VT27 – Skíðafjöllan

Appið fyrir skíðaferðina til Val Thorens, 6.–13. janúar 2027.

Opna: https://gudnitho.github.io/VT27/

Í iPhone: opna slóðina í Safari → Deila → „Bæta á heimaskjá“.

## Útlit
VT27-skiltið stendur í snjónum fyrir framan raunverulegt þorpið og Aiguille de Péclet, í fjórum birtum: morgunn, dagur, sólsetur og kvöld. Birtan fylgir klukkunni í Val Thorens nema notandinn velji sjálfur undir „Meira“; valið geymist í símanum (`vt-look`). Birturnar eru CSS-breytur undir `html[data-look="…"]`; svið forsíðunnar (`svid-*.webp`), hausar undirsíðna (`haus-*.webp`), letrið (`letur-mona-1.woff2`) og vélin (`utlit-1.js`) eru geymd með appinu svo allt virki án nets. Merkið er í lögum í `merki-1.js` fyrir opnunina og sú skrá er aðeins sótt þegar appið er opnað af heimaskjá.

Gamla útlitið er í `gamla.html` (með `mal-xx-94g.js`). Notandinn velur það undir „Meira“ (`vt-look` = `"gamla"`) og þá opnast appið þar. Þetta er sama appið og sömu gögnin (`wx.json`), svo **efnisbreytingar þurfa að fara í bæði útlitin og þýðingarnar**.

## Leiðsagnarkortin
`kort-vel-8.js` teiknar kortin í skjákorti símans (WebGL2) úr `kort-gogn-4.js` (brekkur, lyftur og hús), `kort-haed-1.png` (hæðir, 20 m), `kort-form-1.webp` (smáform landsins úr mælingum IGN, 6 m), `kort-thekja-1.webp` (skógur, klettar, brekkur og himinsýn), `kort-fjaer-1.png` (fjöllin í fjarska), `kort-tre-1.webp` (tré) og `kort-madur-1.png` (leiðsögumaðurinn). Við kláfa og funitel fer hann af skíðunum, gengur inn um dyr á húsinu og kemur út uppi; Í stólalyftum er hann áfram á skíðunum: hann stansar við dyrnar ef stöðin er hús, sest í stólinn, stendur upp efst og rennir sér út í brekkuna. Vélin velur dyrnar, staðinn og stæði myndavélarinnar sjálf út frá húsunum og leiðinni (`senur` og `stolSena` í vélinni), svo ekkert þarf að skrá þegar leið bætist við. Birtan fylgir útlitinu (morgunn, dagur, sólsetur, kvöld). Ráði sími ekki við nýju vélina tekur `kort-vel-4.js` með `kort-snjor-1.webp` sjálfkrafa við. Þegar kortaskrá er breytt fær hún nýtt númer í heitinu, því síminn geymir kortin milli útgáfa.

## Dagskráin
`AREAS` eru dagarnir sex (tímar og texti), `frame()` bætir morgni og kvöldi við alla daga og `PLANS` eru sömu leiðir fyrir kortið. Í `PLANS` eru stoppin með: `d1100+25` er drykkjarpása kl. 11:00 í 25 mín, `m1400+60` hádegismatur, `f1600` frjáls tími til kl. 16 og `a1645+20` après þar til farið er niður kl. 16:45. Klukkan í spilaranum er reiknuð út frá þessu og opnunartíma lyftanna (`aaetlun`). **Breytist dagskráin þarf að breyta bæði `AREAS` og `PLANS`.** Hver dagur endar á frjálsum tíma í Val Thorens sem er svigrúmið ef eitthvað tefst.

Tékklistinn (`vt-tekk`) er geymdur í hverjum síma fyrir sig. Hann hreinsast ef tímum dagsins er breytt.

„Er gott að fara til Courchevel?“ (`MAT`) sækir spá Open-Meteo fyrir Saulire og Côte Brune og metur vind, skyggni, snjókomu, kulda, lyftustöðu og tíma dags. Mörkin fyrir vind eru 45 km/klst (fyrirvari) og 65 (mælt á móti), eða um 13 og 18 m/s. Án nets er síðasta spá notuð (`vt-cospa`), annars dagsspáin í `wx.json`. Ef `wx.json` inniheldur `courchevel: {date, text, at}` fyrir daginn birtist sá texti líka.

## Spurðu Claude
Hnappurinn efst í „Í dag“ (`SPURT`) tekur við tali, sendir spurninguna til Claude og sýnir svarið sem hreinan texta. Svarið getur engu breytt: í því mega vera merki, til dæmis `[[heim:c1850]]`, og appið opnar þá stað úr föstum lista (`FL` og `OPNA` í kóðanum): flipa, leið heim, leið á milli staða, stað á skíðakortinu, dag, skíðaleið dagsins eða matið á Courchevel. Lítill hljóðnemi er efst í öðrum flipum. Á Android sér vafrinn um að skrifa talið niður; á iPhone er stutt upptaka send á milliþjóninn (Cloudflare Workers, `spurdu-claude`), sem skrifar hana niður, geymir lykilinn að Claude og vistar ekkert. Með spurningunni fylgja klukkan, svæði dagsins, matið á Courchevel, pakklistinn fyrir brottför og næsta lyfta ef staðsetning er leyfð og síminn er á svæðinu. Enginn þarf að slá neitt inn. Ef leyndarmálið `KODI` er sett á milliþjóninn biður appið hvern síma einu sinni um það orð (`vt-spc`).

`claude.txt` er það sem Claude veit: reglurnar um svörin og gögn ferðarinnar, tekin úr appinu sjálfu við smíði. Milliþjónninn sækir hana og `wx.json` héðan, svo **þegar efni appsins breytist þarf að smíða `claude.txt` aftur**. Símanúmer og nöfn fólksins í hópnum eru viljandi ekki í henni.

## Teljarinn
Jäger- og Aperolteljarinn í „Í dag“ (`TELJA`) er fyrir þau tólf í hópnum sem eru á listanum `TLID` (18 ára og eldri). Matthildur, Hanna og Erla (`KAKO`) telja kakó og sjá kakóbolla í staðinn. Hver velur nafnið sitt einu sinni (`vt-tel-eg`) og telur fyrir sig. Hver smellur fer í biðröð í símanum (`vt-tel-bid`) og þaðan á lítinn þjón (Cloudflare Workers, `teljari`, Durable Object með SQLite) sem leggur saman, svo ekkert tapast án nets og sami smellur telst aldrei tvisvar. Tengingin og biðröðin (`HTH`) eru sameiginlegar með toppasafninu og dagsplaninu. Þjónninn geymir númer, tegund, +1/-1 og tíma, en engin nöfn. Það sem er talið fyrir 6. janúar 2027 kl. 03:00 UTC er upphitun og eftir það byrjar talningin á núlli. Spjaldið er undir „Spurðu Claude“ en frá kl. 5 til 11 á morgnana í ferðinni er það fyrir neðan dagskrá dagsins (`TELJA.stadur`). „Spurðu Claude“ getur opnað teljarann og sagt heildartölurnar en ekki talið.

## Kaflar sem opnast
Dagskráin og „Matur & Après“ sýna aðalatriðin og hitt er í lokuðum köflum (`KF`, `<details data-kf>`). Hvaða kaflar eru opnir er munað á meðan appið er í gangi (`KF.opid`) en ekki geymt í símanum. Kortið í „Leið dagsins í 3D“ fer ekki í gang fyrr en kaflinn er opnaður (`leidSyna`) og hættir þegar honum er lokað. Sama er gert á Hotel Marielle, Svæðinu, Hópnum og neðst í Leiðsögn. Pakklistinn er einn kafli á hvern flokk (`.pkf`): sá fyrsti ókláraði er opinn og sá næsti opnast þegar flokkur klárast.

Í „Í dag“ sjást aðeins næstu atriði dagsins (`idGluggi`) og „Allur dagurinn“ sýnir hin. Leiðsögn er í þremur flipum: Frá A til B, Veitingastaðir og Heim á Marielle (`leidsogn('ab'|'mat'|'heim')`). `matVelja(lykill, frá)` opnar leiðina að veitingastað og `rataLeid(frá, til)` leiðina á milli tveggja staða; báðar teikna með `synaLeid`. Á leiðinni heim er dalurinn valinn fyrst (`heimVal`) og hann fylgir svæði dagsins. „Síðustu lyftur heim“ opnast sjálfkrafa eftir kl. 14 á skíðadögum (`lyftuTexti`). `KF.fara(flipi, e)` opnar flipa og skrunar að réttum stað.

Í „Matur & Après“ er svæði dagsins valið sjálfkrafa eftir sama degi og „Í dag“ sýnir (`idagPick`). `maturSvaedi` velur annað svæði og `maturSyna` opnar tiltekinn stað.

## Skíðakortið og „Hvar er ég?“
Kortaskoðarinn (`.mz`) á forsíðunni sýnir opinbera brekkukortið og skiptir yfir í 3D (`skipta`). Í 3D er sama vél og í Leiðsögn notuð í frjálsri skoðun (`Synir.skoda`): engin leið er valin, allar brekkur sjást og ýtt er á brekku eða lyftu til að sjá nafnið. Kortin á síðunni sleppa vélinni á meðan og taka við henni aftur þegar skoðarinn lokast (`vakna`).

„Hvar er ég?“ (`GPSK.vakta`) fylgist með staðsetningunni á meðan kortið er opið. Hún fer hvergi úr símanum. Punkturinn er nákvæmur í 3D en u.þ.b. á teiknaða kortinu (`toArt`). Utan svæðisins er hægt að sjá sýnidæmi. Til prófana má setja `?gps=45.3829,6.6098` aftan við slóðina.

## Besta svæðið
„Hvert er best að fara?“ í Veðri (`BEST`, hnapparnir Í dag og Á morgun) ber saman Val Thorens, Les Menuires, Méribel og Courchevel. Spá Open-Meteo er sótt fyrir topp og miðjar brekkur á hverju svæði þegar ýtt er á hnappinn og geymd í símanum (`vt-besta`). Skyggni vegur mest og skógurinn hjálpar í Méribel og Courchevel. Svo koma vindur á toppunum, nýr snjór, krap, kuldi, lokaðar lykillyftur (`wx.json`), fjarlægð frá hótelinu og hvað klukkan er. Vægin standa í `SV`. Án nets er dagsspáin í `wx.json` notuð, og Les Menuires þá áætlað eftir Val Thorens ef engin spá er til fyrir það. „Spurðu Claude“ fær sömu röð (`besta_svaedid`).

## Veðursíðan
`VEDR` sýnir eitt svæði í einu: flipa fyrir Val Thorens, Les Menuires, Méribel og Courchevel, ræmu með dögunum í spánni og daginn sem ýtt er á. Svæði dagsins er valið sjálfkrafa (`idagPick`) og að kvöldi skíðadags er morgundagurinn valinn. Dagurinn í dag er með töflu fyrir þorpið og toppinn, og texti Claude um daginn (`answers` í `wx.json`) er í „Nánar um veðrið“. Snjór fyrri ár og opinberu veðursíðurnar eru í köflum neðst.

Síminn sækir spá Open-Meteo fyrir svæðin fjögur í hvert sinn sem appið er opnað (`PTS`). Tölurnar á ræmunni eiga við toppana. Les Menuires er ekki í `wx.json` og því er engin mæld snjódýpt þar, en ef svæði með `id: "lm"` er bætt við `resorts` birtist hún. Síðasta spá þess er geymd í símanum í tvo sólarhringa (`vt-lmspa`).

**Vindur er í km/klst í öllum gögnum, textum og útreikningum.** Á íslensku er honum breytt í m/s um leið og hann er sýndur (`vindM` breytir texta og `vindT` tölu, efst í skránni). Hin málin sýna km/h. Nýr texti með vindi þarf því að fara í gegnum `vindM`.

## Hjálp
Hjálparsíðan (`HJALP`, flipinn `hjalp` undir „Meira“) er listi af sjö stuttum kennslum og kaflar um appið án nets, heimaskjáinn, staðsetningu, uppfærslur, Slopes og 112. Hver kennsla er listi af skrefum í `KL`: `q` er hluturinn sem bent er á, `t` og `x` textinn, `p` merkir að ýta eigi á hlutinn, `h` að halda honum inni (aðeins „Meira“, flýtivalið `FLYTI`) og `u` opnar það sem þarf áður. **Breytist takki eða heiti sem kennslan bendir á þarf að laga skrefið líka.** Finnist hlutur ekki er skrefinu sleppt. Kennslan breytir hvorki hökum, dagskrá né stillingum og setur Leiðsögn og kortasýnina aftur eins og þær voru. Það sem er búið er geymt í símanum (`vt-hjalp`). „Spurðu Claude“ getur byrjað kennslu með `[[kenna:heim]]`.

## Dagsplanið
Guðni stýrir dagsplaninu úr sínum síma (`DAGSPLAN`): svæði, mæting, hádegismatur og skilaboð fyrir hvern dag. Hnappurinn „Setja inn dagsplanið“ í „Í dag“ sést aðeins í síma þar sem nafnið Guðni er valið í teljaranum (`maStyra`). Leyninúmer er valið í fyrsta sinn og eftir það stendur „Breyta dagsplaninu“. Í öðrum síma er númerið slegið inn undir „Meira“, Hjálp, Dagsplanið. Planið fer á sama þjón og teljarinn og hinir símarnir sækja það þegar appið er opnað og á mínútu fresti á meðan það er opið. Það er geymt í símanum (`vt-plan`) svo það sést líka án nets. `planItems` fellir mætingu og hádegismat inn í dagskrána (`gp.d`). Leyninúmerið er hvergi geymt nema tætt á þjóninum. Ef það týnist er `stjorn` hækkað um einn í kóða þjónsins og þá er hægt að velja nýtt.

## Toppasafnið
Fimmtán toppar á svæðinu (`TOPPAR`). „Ég er á toppnum“ ber staðsetningu símans saman við listann (innan við 400 m) og hakar við; líka er hægt að ýta á topp. Hver sér sína toppa og hve mörg í hópnum hafa náð þeim. Staðsetningin fer aldrei úr símanum, aðeins númer mannsins, toppurinn og tíminn fara á þjóninn. Myndirnar eru úr þrívíddarkortinu (`toppar-s-1.webp` náð, `toppar-n-1.webp` óséð, 5 × 3 reitir). Glös, kakó og toppar byrja á núlli 6. janúar 2027 kl. 03:00 UTC.

## Notkun appsins
Appið telur heimsóknir, tíma, síður, kafla og hnappa (`NOTK`). Engin nöfn fylgja: hver sími fær tilviljunarkennt númer (`vt-n-s`) sem tengist ekki nafninu í teljaranum. Heimsókn telst þegar appið er opnað, og aftur eftir hálftíma hlé. Tíminn er aðeins talinn á meðan síminn er í notkun. Tölurnar bíða í símanum (`vt-n`) þar til hann er á neti og fara þá á sama þjón og teljarinn, sem geymir samtölur á dag. Hnapparnir sem eru taldir eru í töflunni `H` í `NOTK` og heitin þeirra í `notkun-1.js`. **Bætist við síða, kafli eða hnappur þarf að setja heitið þar.**

Tölurnar sér aðeins Guðni, í „Meira“ undir „Notkun appsins“, með sama leyninúmeri og dagsplanið. `notkun-1.js` er ekki sótt hjá öðrum. Hans sími er talinn sér og er ekki með í tölunum nema kveikt sé á „Telja minn síma með“.
