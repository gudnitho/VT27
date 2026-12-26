# VT27 – Skíðafjöllan

Appið fyrir skíðaferðina til Val Thorens, 6.–13. janúar 2027.

Opna: https://gudnitho.github.io/VT27/

Í iPhone: opna slóðina í Safari → Deila → „Bæta á heimaskjá“.

## Útlit
VT27-skiltið stendur í snjónum fyrir framan raunverulegt þorpið og Aiguille de Péclet, í fjórum birtum: morgunn, dagur, sólsetur og kvöld. Birtan fylgir klukkunni í Val Thorens nema notandinn velji sjálfur undir „Meira“; valið geymist í símanum (`vt-look`). Birturnar eru CSS-breytur undir `html[data-look="…"]`; svið forsíðunnar (`svid-*.webp`), hausar undirsíðna (`haus-*.webp`), letrið (`letur-mona-1.woff2`) og vélin (`utlit-1.js`) eru geymd með appinu svo allt virki án nets. Merkið er í lögum í `merki-1.js` fyrir opnunina og sú skrá er aðeins sótt þegar appið er opnað af heimaskjá.

Gamla útlitið er í `gamla.html` (með `mal-xx-73.js`). Notandinn velur það undir „Meira“ (`vt-look` = `"gamla"`) og þá opnast appið þar. Þetta er sama appið og sömu gögnin (`wx.json`), svo **efnisbreytingar þurfa að fara í bæði útlitin og þýðingarnar**.
