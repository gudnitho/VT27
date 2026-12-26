# VT27 – Skíðafjöllan

Appið fyrir skíðaferðina til Val Thorens, 6.–13. janúar 2027.

Opna: https://gudnitho.github.io/VT27/

Í iPhone: opna slóðina í Safari → Deila → „Bæta á heimaskjá“.

## Útlit
VT27-skiltið stendur í snjónum fyrir framan raunverulegt þorpið og Aiguille de Péclet, í fjórum birtum: morgunn, dagur, sólsetur og kvöld. Birtan fylgir klukkunni í Val Thorens nema notandinn velji sjálfur undir „Meira“; valið geymist í símanum (`vt-look`). Birturnar eru CSS-breytur undir `html[data-look="…"]`; svið forsíðunnar (`svid-*.webp`), hausar undirsíðna (`haus-*.webp`), letrið (`letur-mona-1.woff2`) og vélin (`utlit-1.js`) eru geymd með appinu svo allt virki án nets. Merkið er í lögum í `merki-1.js` fyrir opnunina og sú skrá er aðeins sótt þegar appið er opnað af heimaskjá.

Gamla útlitið er í `gamla.html` (með `mal-xx-75g.js`). Notandinn velur það undir „Meira“ (`vt-look` = `"gamla"`) og þá opnast appið þar. Þetta er sama appið og sömu gögnin (`wx.json`), svo **efnisbreytingar þurfa að fara í bæði útlitin og þýðingarnar**.

## Leiðsagnarkortin
`kort-vel-5.js` teiknar kortin í skjákorti símans (WebGL2) úr `kort-gogn-4.js` (brekkur, lyftur og hús), `kort-haed-1.png` (hæðir, 20 m), `kort-form-1.webp` (smáform landsins úr mælingum IGN, 6 m), `kort-thekja-1.webp` (skógur, klettar, brekkur og himinsýn), `kort-fjaer-1.png` (fjöllin í fjarska), `kort-tre-1.webp` (tré) og `kort-madur-1.png` (leiðsögumaðurinn). Birtan fylgir útlitinu (morgunn, dagur, sólsetur, kvöld). Ráði sími ekki við nýju vélina tekur `kort-vel-4.js` með `kort-snjor-1.webp` sjálfkrafa við. Þegar kortaskrá er breytt fær hún nýtt númer í heitinu, því síminn geymir kortin milli útgáfa.
