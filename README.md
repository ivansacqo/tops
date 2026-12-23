# Tops

Pikado brojač bez reklama za Android i preglednik. X01, Cricket, Around the Clock, Shanghai, Killer, Bob's 27 i 121, za jednog do osam igrača, uspravno i vodoravno. Podaci ostaju na uređaju.

## Razvoj

```
npm install
npm run dev            # http://localhost:5199/ i http://localhost:5199/app/
npm test
npm run build          # web stranica i aplikacija u dist/
npm run build:android  # aplikacija za Android projekt
cd android && ./gradlew assembleRelease
```

Za Android treba JDK 21. APK se potpisuje ako u početnoj mapi korisnika postoji `.tops-android/keystore.properties` sa `storeFile`, `keyAlias` i `storePassword`.

- `src/engine/` pravila igara, bez sučelja. Meč je popis dolazaka, a stanje se računa ponovnim prolazom.
- `src/features/` ekrani, `src/theme/` teme i logo, `src/storage/` spremanje i sigurnosna kopija.
- `src/site/` i `index.html` stranica za preuzimanje.
- `src/components/liquid-glass/` komponente iz [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass), ne uređuju se.

Licence tuđih dijelova su u `public/licenses.txt`.
