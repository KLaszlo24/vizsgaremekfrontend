# KözösségiPont — frontend

React + TypeScript + Vite frontend a Közösségi programok backendhez. A programlista, regisztráció/bejelentkezés, jelentkezés, mentés, profil, chat és profilkép URL beállítás REST API-n keresztül működik.

## Fejlesztői indítás

1. Indítsd el a Laragon MySQL-t, majd a backend projektet annak README-je szerint. Alapértelmezett backend cím: `http://localhost:3000/api`.
2. Ebben a projektben futtasd: `npm install` és `npm run dev`.
3. Nyisd meg a Vite által kiírt címet. A böngésző ugyanazt a hostnevet fogja használni az API-hoz, amin a frontend fut.

Ha a backend másik címen fut, hozz létre a frontend gyökerében `.env.local` fájlt:

```env
VITE_API_URL=http://192.168.1.25:3000/api
```

A Vite környezeti változóinak módosítása után indítsd újra a fejlesztői szervert.

## Chat két gép között, azonos helyi hálózaton

Mindkét számítógépnek ugyanazt a futó API-t és adatbázist kell használnia. A legegyszerűbb, ha az egyik gép futtatja a Laragon MySQL-t, backendet és frontendet, a másik pedig böngészőből csatlakozik hozzá.

1. Szervergépen futtasd a Laragon MySQL-t és a backendet. A backend friss konfigurációja alapból `0.0.0.0:3000`-on figyel.
2. A szervergépen futtasd a `ipconfig` parancsot, és keresd meg az aktív Wi-Fi/Ethernet adapter IPv4-címét, például `192.168.1.25`.
3. Szervergépen futtasd a frontendben az `npm run dev` parancsot. A Vite `0.0.0.0`-n figyel, ezért a másik gépről a `http://192.168.1.25:5173` címen nyitható meg (a portot a Vite konzol írja ki).
4. Ha a frontend és a backend ugyanazon a szervergépen fut, az API címe a böngésző hostneve alapján automatikusan `http://192.168.1.25:3000/api` lesz. Ha nem, állítsd be a `.env.local` fájlban a `VITE_API_URL` értékét a backend gépének IP-címére.
5. Ha a Windows tűzfal blokkolja, engedélyezd a bejövő TCP 5173-as és 3000-es portot privát hálózaton. Csak megbízható helyi hálózaton tedd ezt.
6. Mindkét felhasználó ugyanazon a backend szerveren regisztráljon/bejelentkezzen. A chat üzenetek a közös adatbázisba kerülnek; az oldal az új üzeneteket pár másodpercenként frissíti.

A frontend és API címének elérhetősége önmagában nem teszi internetes szolgáltatássá: ez a beállítás csak ugyanazon LAN-on használható. Internetes használathoz telepített HTTPS-es backend és frontend, megfelelő `CORS_ORIGINS`, valamint védett adatbázis szükséges. A MySQL portját ne tedd ki közvetlenül az internetre.

## Egyéb parancsok

- `npm run build` — TypeScript ellenőrzés és éles build
- `npm run lint` — Oxlint ellenőrzés
- `npm run preview` — az elkészült build előnézete
