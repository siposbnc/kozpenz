# KÖZPÉNZ™ – Oligarchaszimulátor

Böngészőben futó, magyar nyelvű **szatirikus idle/tycoon játék** 8 bites arcade
minijátékokkal. Egy felcsúti lépcsőházból indulsz, és addig lapátolod a közpénzt,
amíg a rendszer bírja.

> **Ez a játék szatíra.** A szereplők valódi közéleti szereplők, és kizárólag olyan
> ügyekre utalunk velük kapcsolatban, amelyek a magyar sajtóban megjelentek – minden
> utalás mellett ott a forrás. A játékmenet, a számok és a „képességek” kitaláltak.
> Folyamatban lévő eljárásoknál a szöveg gyanúról, illetve vádról beszél.

## Indítás

```bash
npm install
npm run dev      # fejlesztői szerver (http://localhost:5173)
npm run build    # egyetlen, önálló dist/index.html
npm run preview  # a build kipróbálása
```

A `dist/index.html` mindent magában foglal (JS, CSS, grafika, hang), nincs külső
kérés – fájlból megnyitva is működik.

### Hasznos URL-paraméterek

| Paraméter | Mit csinál |
|---|---|
| `?debug=1` | fejlesztői panel: pénz, botrányszint, nemzeti tőke, bármelyik minijáték indítása; a `window.kozpenz` az élő állapot |
| `?uj=1` | törli a mentést és nulláról indít |

## Játékmenet

Három, egymással feszültségben álló mérő:

- **Közpénz** – lapátolásból és beruházásokból gyűlik, ezt költöd.
- **Botrányszint** – a termelés emeli, a médiára költött pénz csillapítja.
  50% fölött bármikor kitörhet egy botrány, 100%-on **nyomozás** indul.
- **Leleplezés** – az oknyomozó sajtó lassan mindent kiderít, és közben rontja a
  botránycsillapításodat.

Gyorsabb lopás → gyorsabb botrány → több minijáték. A minijátékokban nyújtott
teljesítmény viszont visszaváltható botránycsillapításra és pénzre.

**Kormányváltás (prestige):** ha a nyomozást elbuktad – vagy önként kiszállsz –,
mindent elveszítesz, de a ciklus vagyona **Nemzeti Tőkére** váltódik. Ebből a
`Lex-fa` örökre megmaradó „törvényeit” veheted meg. Két befejezés: *maradsz*
(több nemzeti tőke) vagy *emigrálsz* (kevesebb, de marad kezdőpénzed).

### Minijátékok

| Játék | Mire utal |
|---|---|
| Erdei ásás | a Seszták-ügyben erdőkben elásva talált készpénz |
| Ereszcsatorna | a brüsszeli menekülés |
| Lámpacsere | az Elios-féle közvilágítási beruházások és az OLAF-vizsgálat |
| Tender-Tetris | az egy ajánlattal elnyert közbeszerzések |
| Kormányinfó | kártyás kérdés-válasz csata; ez a nyomozás végjátéka is |
| Adria | a 2019-es jachtos videók |
| Offshore futár | az alapítványi közvagyon útja |
| Stadion Felcsúton | falunál nagyobb stadion |

## Felépítés

```
src/
  main.ts          belépési pont: betöltés, fő ciklus, mentés
  state/           állapot, egyensúly (balance.ts), származtatott értékek, mentés
  engine/          pixelmotor: sprite-ok, canvas, bemenet, chiptune hang, ciklus
  content/         MINDEN magyar szöveg és adat (beruházások, haverok, lex, források)
  minigames/       a nyolc minijáték, közös szerződéssel (types.ts)
  ui/              DOM-felület: HUD, fülek, panelek, modálok, minijáték-futtató
```

Néhány szándékos döntés:

- **Nincs futásidejű függőség és nincs képfájl.** A pixelgrafika kódból generálódik
  (`engine/sprite.ts`), a hang WebAudio-ból (`engine/audio.ts`).
- **Minden szöveg a `content/` alatt van**, hogy a hangnem egy helyen hangolható legyen.
- **A gazdaság valós időt számol**, nem képkockát – háttérbe tett fülnél sem áll meg.
- **Minden névhez forrás tartozik** a `content/sources.ts`-ben; a FORRÁSOK fül és a
  kártyák „Mi történt valójában?” linkje ezt mutatja.
- **Kihagyott témák:** a Szőlő utcai ügy és minden, ami kiskorúakat vagy szexuális
  bántalmazást érint. Abból nem csinálunk játékot.

## Egyensúly hangolása

Minden szám a `src/state/balance.ts`-ben, a beruházások és a média-fejlesztések
„létrája” pedig a `content/generators.ts` (`ho`) és a `content/upgrades.ts`
(`csillapitas`) mezőiben. A kettőnek párban kell mozognia: a termelők botrányt
termelnek, a média csillapít.
