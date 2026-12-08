# Electrical Panel Card

[🇬🇧 English](README.md) · 🇷🇴 Română

[![hacs_badge](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://github.com/hacs/integration)
[![Validate](https://github.com/jello1974/electrical-panel-card/actions/workflows/validate.yaml/badge.svg)](https://github.com/jello1974/electrical-panel-card/actions/workflows/validate.yaml)

Card pentru Home Assistant care desenează un **tablou electric realist**: siguranțe, diferențiale, întrerupător general și contor, în SVG, pe șine DIN, cu manete care se mișcă, ferestre LCD și un **editor vizual complet** — fără YAML.

![Previzualizare](docs/preview.svg)

<details><summary>Temă luminoasă</summary>

![Previzualizare temă luminoasă](docs/preview-light.svg)

</details>

## Funcții

- 🧰 **Editor vizual**: adaugi rânduri, adaugi/muți/duplici/ștergi module, alegi entitățile — totul din interfață.
- 🔌 **Modele de module**: siguranțe automate 1P / 2P / 3P / 4P, RCBO, diferențial 2P / 4P, întrerupător general, contor, capac gol.
- 🕹️ **Manete în timp real**: maneta se mută, iar LED-ul își schimbă culoarea după starea comutatorului (pornit / oprit / indisponibil).
- 📟 **LCD pe fiecare modul**: putere (W / kW) sau curent (A), plus o bară de încărcare care devine galbenă / roșie.
- ⚡ **Senzori opționali** pe modul: tensiune, curent, temperatură și curent de scurgere — apar doar dacă sunt setați.
- 🚨 **Indicare defect**: cu un senzor de defect, siguranța devine **OrangeRed** cu un triunghi de avertizare, LCD-ul afișează un mesaj de eroare ușor de înțeles (codurile cunoscute sunt traduse; le poți adăuga pe ale tale), cu pâlpâire opțională.
- 📈 **Istoric dintr-o atingere**: atingi o valoare din LCD (consum, tensiune, curent, temperatură, scurgere, energie sau mesajul de defect) și se deschide senzorul respectiv cu graficul istoric – sau pagina Istoric.
- 🔔 **Notificări**: editorul generează o automatizare Home Assistant care anunță telefoane (iOS / Android), Alexa Media Player, HASS.Agent, orice serviciu `notify.*` și boxe (Google Nest, Sonos…) când o siguranță raportează un defect sau se oprește.
- 🔎 **Completare automată dintr-un dispozitiv**: alegi un dispozitiv Home Assistant în editor, iar entitățile de comutare, putere, tensiune, curent, temperatură, scurgere și defect se completează singure.
- 🧮 **Limite automate**: puterea maximă se calculează din *tensiune × amperaj* (×√3 la trifazat) — sau îți setezi propriile praguri.
- 🛡️ **Siguranță**: fereastră de confirmare înainte de comutare (global sau per siguranță), mod doar citire, apăsare lungă pentru detalii.
- 🌍 **Engleză (implicit), română și franceză.** Alegi limba cu `language:` sau folosești `language: auto` ca să urmeze limba din Home Assistant.
- 🎨 Teme întunecată și luminoasă; SVG responsive care se scalează cu cardul.
- 📦 Fără dependențe (nu cere button-card sau card-mod).

## Instalare

### HACS (recomandat)

[![Open in My Home Assistant](docs/hacs-button.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=jello1974&repository=electrical-panel-card&category=plugin)

1. Deschide HACS în Home Assistant, caută **Electrical Panel Card** și apasă **Descarcă** (sau apasă butonul **Open in My Home Assistant** de mai sus).
2. Reîncarcă browserul (refresh forțat).

<details><summary>Alternativă: instalare prin depozit personalizat</summary>

Dacă cardul nu apare încă în căutarea din HACS:

1. Deschide **HACS → ⋮ → Depozite personalizate** (*Custom repositories*).
2. Adaugă `https://github.com/jello1974/electrical-panel-card` cu categoria **Dashboard** (numită și *Lovelace*).
3. Caută **Electrical Panel Card**, apasă **Descarcă**, apoi reîncarcă browserul (refresh forțat).

</details>

> HACS adaugă resursa automat. Dacă folosești resurse în mod YAML, adaugă:
> ```yaml
> resources:
>   - url: /hacsfiles/electrical-panel-card/electrical-panel-card.js
>     type: module
> ```

### Manual

1. Descarcă `electrical-panel-card.js` din [ultima versiune](https://github.com/jello1974/electrical-panel-card/releases/latest) și copiază-l în `/config/www/`.
2. **Setări → Tablouri de bord → ⋮ → Resurse → Adaugă resursă**: URL `/local/electrical-panel-card.js`, tip **JavaScript module**.
3. Refresh forțat în browser. După o actualizare, ca să ocolești cache-ul, folosește `/local/electrical-panel-card.js?v=2`, `?v=3` etc.

## Utilizare

**Editare tablou de bord → Adaugă card → „Electrical Panel Card”**, apoi folosește editorul vizual:

1. La **Setări generale** alegi titlul, tema, limba, modul LCD și opțiunile.
2. Adaugi un **rând**, îi dai o etichetă, apoi **+ Adaugă modul** și alegi un model.
3. Apeși pe un modul din bandă ca să-l editezi: nume, amperaj, tensiune, curbă, entitatea de comutare, senzorul de consum, senzorii opționali de tensiune / curent / temperatură, pragurile.
   Sfat: nu trebuie să cauți dispozitivul – **alege orice entitate a lui** (de exemplu comutatorul), iar cardul găsește dispozitivul entității și completează câmpurile încă goale (comutare, putere, tensiune, curent, temperatură, curent de scurgere, defect și numele). Poți alege și direct un **Dispozitiv**. Butonul **Completează entitățile lipsă din acest dispozitiv** completează un modul existent (detectează dispozitivul din entitățile deja setate), iar **Completează din nou (suprascrie)** le înlocuiește și pe cele setate. Rezultatul arată ce s-a completat și ce nu s-a găsit.

4. **Reorganizare**: trage un modul peste altă poziție ca să-l reordonezi sau peste alt rând ca să-l muți (un marcaj albastru arată unde ajunge; lasă-l pe o zonă goală a rândului ca să ajungă la capăt). Pe ecrane tactile folosește butoanele ◀ ▶ și **↑ rând / ↓ rând**. Adaugă un modul **Capac gol** ca să lași un spațiu pe șină.

Totul se poate seta și în YAML — vezi [`examples/example.ro.yaml`](examples/example.ro.yaml).

```yaml
type: custom:electrical-panel-card
language: ro             # en | ro | fr | auto (auto = limba din Home Assistant)
theme: dark              # dark | light
columns: 5               # module pe șină (gol = auto)
confirm: false           # întreabă înainte de comutare (toate siguranțele)
rows:
  - label: General · Bucătărie
    modules:
      - model: rcd2
        name: Diferențial casă
        entity: switch.diferential_casa
        power: sensor.putere_casa
        amps: 40
        sensitivity: 30
        voltage: 230
        confirm_off: true
      - model: mcb1
        name: Prize bucătărie
        entity: switch.prize_bucatarie
        power: sensor.consum_prize_bucatarie
        curve: C
        amps: 16
        voltage: 230
        voltage_sensor: sensor.tensiune_bucatarie   # opțional
        current_sensor: sensor.curent_bucatarie     # opțional
        temp_sensor: sensor.temperatura_siguranta   # opțional
        leak_sensor: sensor.curent_scurgere         # opțional (mA)
        fault_sensor: sensor.defect_siguranta       # opțional (ex. codul de eroare / DP)
```

## Opțiuni

### Card

| Opțiune | Implicit | Descriere |
|---|---|---|
| `rows` | – | **Obligatoriu.** Lista de rânduri (vezi mai jos). |
| `title` | tradus | Titlul de pe placa de sus. |
| `language` | `en` | `en`, `ro`, `fr` sau `auto` (urmează limba din Home Assistant). |
| `theme` | `dark` | `dark` sau `light`. |
| `columns` | auto | Module pe șină. Auto = cel mai lung rând. |
| `max` | `6000` | Puterea maximă implicită (W) pentru module fără amperaj. |
| `display` | `power` | Mod LCD: `power` (W/kW) sau `current` (A). |
| `show_title` | `true` | Afișează placa cu titlul. |
| `show_ducts` | `true` | Desenează canalele de cabluri între șine. |
| `sensor_tap` | `more-info` | Ce face atingerea unei valori din LCD: `more-info` (fereastra de detalii cu graficul istoric), `history` (deschide pagina Istoric pentru senzor) sau `none`. |
| `show_lcd` | `true` | Afișează fereastra LCD pe fiecare modul. |
| `show_ratings` | `true` | Afișează amperajul (ex. `C16`). |
| `fill_blanks` | `true` | Completează șinele incomplete cu capace goale. |
| `readonly` | `false` | Atingerea deschide detaliile în loc să comute. |
| `confirm` | `false` | Cere confirmare înainte de comutare (toate siguranțele). |
| `fault_blink` | `false` | Siguranțele cu defect activ pâlpâie. |
| `fault_text` | `true` | Afișează mesajul de defect pe LCD cât timp defectul e activ. |

### Rând

| Opțiune | Descriere |
|---|---|
| `label` | Text gravat deasupra șinei. |
| `modules` | Lista de module. |

### Modul

| Opțiune | Descriere |
|---|---|
| `model` | `mcb1`, `mcb2`, `mcb3`, `mcb4`, `rcbo`, `rcd2`, `rcd4`, `main`, `meter`, `blank`. |
| `device` | Dispozitivul ales în editor. Servește doar la completarea automată a entităților – cardul nu îl citește. |
| `name` | Textul de pe plăcuță (`\n` pentru rând nou). |
| `entity` | Entitatea de comutat (`switch`, `light`, `input_boolean`, `fan`). |
| `power` | Senzor de consum (W sau kW). La `meter`: puterea totală. |
| `energy` | *(contor)* Senzor de energie afișat sub putere. |
| `voltage_sensor` / `current_sensor` / `temp_sensor` | Senzori opționali, afișați în LCD doar dacă sunt setați. |
| `curve` | Curba de declanșare `B`, `C` sau `D`. |
| `amps` | Amperaj (A). Determină textul de pe modul și puterea maximă. |
| `voltage` | Tensiune nominală (V). Implicit 230 (400 la 3P/4P). |
| `sensitivity` | *(RCD/RCBO)* Curent diferențial (mA). |
| `poles` / `slots` | Suprascrie numărul de poli / sloturi ocupate. |
| `rating` | Suprascrie textul de amperaj. |
| `max`, `yellow`, `red` | Suprascriu puterea maximă și pragurile de avertizare (W). |
| `temp_yellow`, `temp_red` | Praguri de temperatură (°C). Implicit 60 / 80. |
| `leak_sensor` | Senzor opțional de curent de scurgere (A, mA sau µA). Apare în mA pe LCD. |
| `leak_yellow`, `leak_red` | Praguri pentru scurgere (mA). Implicit: 50 % / 80 % din `sensitivity` la RCD/RCBO, altfel 15 / 30. |
| `fault_sensor` | Senzor opțional de defect. Cât timp defectul e activ, siguranța devine OrangeRed, are un triunghi de avertizare, iar LCD-ul arată mesajul. |
| `fault_state` | Starea exactă care înseamnă „defect” (altfel vezi *Cum se detectează defectele*). |
| `fault_ok` | Stări (separate prin virgulă) care înseamnă „fără defect”, ex. `idle, normal`. |
| `fault_attribute` | Citește codul/codurile de defect din acest atribut, nu din stare. |
| `fault_map` | Mesajele tale: `{ '4': Suprasarcină, short_circuit_alarm: Scurtcircuit }`. |
| `fault_blink` | `true` / `false` – suprascrie pâlpâirea de la nivel de card. |
| `notify` | `false` – fără notificări pentru acest modul. |
| `display` | Suprascrie modul LCD pentru acest modul. |
| `sensor_tap` | Suprascrie ce face atingerea unei valori pentru acest modul (`more-info`, `history`, `none`). |
| `handle_color` | Culoarea manetei (hex). |
| `tap_action` | `toggle` (implicit), `more-info` sau `none`. |
| `confirm` | `true` / `false` – suprascrie confirmarea de la nivel de card. |
| `confirm_off` | `true` – întreabă doar la **oprire**. |

### Modele

| Model | Descriere | Sloturi |
|---|---|---|
| `mcb1` / `mcb2` / `mcb3` / `mcb4` | Siguranță automată 1P / 2P / 3P / 4P | 1 / 2 / 3 / 4 |
| `rcbo` | RCBO (1P+N) cu buton TEST | 2 |
| `rcd2` / `rcd4` | Diferențial 2P / 4P | 2 / 4 |
| `main` | Întrerupător general (mâner portocaliu) | 2 |
| `meter` | LCD mare cu puterea totală și energie opțională | 2 |
| `blank` | Capac gol | 1 |

## Cum funcționează limitele și culorile

- **Puterea maximă** = `tensiune × amperaj` (×√3 la 3P/4P). Fără `amps` se folosește `max` de la nivel de card. Se poate suprascrie cu `max`.
- **Bara / culoarea de consum**: verde sub 60 %, galben de la 60 %, roșu de la 80 % din maxim — sau `yellow` / `red` proprii.
- **Tensiunea** devine galbenă la ±10 % și roșie la ±15 % față de nominal.
- **Curentul** devine galben la 80 % și roșu la 100 % din `amps`.
- **Temperatura** devine galbenă la 60 °C și roșie la 80 °C implicit (senzorii în °F și K se convertesc).
- **Curentul de scurgere** devine galben la 50 % și roșu la 80 % din `sensitivity` al RCD/RCBO (15 / 30 mA fără). Temperatura și scurgerea împart al doilea rând din LCD.

### Cum se detectează defectele

- `binary_sensor`, `input_boolean`, `switch`: defect când starea e `on`, `true`, `fault`, `problem`, `tripped`, `alarm` sau `triggered`.
- `sensor`, `text`, `select`: **orice valoare care nu e „ok”** e defect. Valori „ok”: gol, `none`, `normal`, `ok`, `off`, `false`, `no`, `clear`, `0`.
- Se poate schimba cu `fault_state` (potrivire exactă) sau `fault_ok` (lista ta de stări „fără defect”). `unavailable` / `unknown` nu înseamnă niciodată defect.
- **Mesajul**: întâi `fault_map` al tău, apoi traduceri integrate pentru coduri uzuale (ex. `short_circuit_alarm`, `overload_alarm`, `ov_cr`, `leakagecurr_alarm`, `miss_phase_alarm` – EN/RO/FR), apoi un cod numeric ca „Eroare N”, altfel codul însuși, curățat. Mai multe coduri (separate prin virgulă sau în `fault_attribute`) se unesc cu „·”. Tooltip-ul arată codul brut.
- Fără senzor de putere, modulele **1P/2P** calculează puterea ca *senzor tensiune × senzor curent*.
- Rândurile în care cel puțin un modul are senzori suplimentari au LCD mai înalt; conținutul se centrează vertical.

## Istoricul unei valori

Atinge o valoare din LCD și cardul deschide istoricul **acelui** senzor:

- rândul de consum → senzorul de consum (cât timp pe LCD se vede un defect, senzorul de defect);
- tensiune și curent → senzorii lor (jumătatea stângă și dreaptă a rândului); temperatură și scurgere → la fel, pe rândul următor;
- rândul de energie al unui contor → senzorul de energie.

Implicit se deschide fereastra de detalii a senzorului, care începe cu graficul istoric. Cu `sensor_tap: history` se deschide în schimb pagina Istoric, iar cu `none` se dezactivează (la nivel de card sau pe modul). Valoarea peste care treci cu mouse-ul se luminează. Atingerea manetei sau a plăcuței cu nume comută în continuare siguranța (apăsare lungă: detaliile comutatorului), iar `readonly` nu afectează valorile.

## Notificări

Un card rulează doar cât timp un tablou de bord e deschis, deci nu te poate anunța fiabil. De aceea editorul (secțiunea **Notificări**) **generează o automatizare Home Assistant** care rulează pe server și te anunță chiar dacă niciun tablou de bord nu e deschis.

1. Deschide **Notificări**, alege ce urmărești – **un senzor de defect raportează un defect** și, opțional, **o siguranță se oprește** – și unde se trimite:
   - **Servicii de notificare**: orice serviciu `notify.*` – telefoane (`notify.mobile_app_…`, iOS și Android), Alexa Media Player (`notify.alexa_media_…`, rostit ca anunț), HASS.Agent, …
   - **Boxe**: Google Nest, Sonos sau orice `media_player`, împreună cu un **motor TTS** (folosește `tts.speak`).
   - **Notificare persistentă** în Home Assistant și **Alertă critică** pentru telefoane (iOS critical alert, canal de alarmă Android).
2. Apasă **Creează / actualizează automatizarea** (necesită administrator). Cardul scrie o automatizare numită *Electrical Panel Card notifications (…)* și reîncarcă automatizările. După ce schimbi cardul, apasă din nou butonul – editorul îți spune când automatizarea e depășită. **Copiază YAML** îți dă automatizarea ca s-o lipești singur, **Șterge automatizarea** o elimină.
3. Pe un modul poți opri notificările (**Notificări pentru acest modul → Oprite**, `notify: false`).

Mesajul spune care siguranță are ce defect: codurile cunoscute sunt traduse și se folosește `fault_map` al tău; mai multe coduri se unesc cu „·”. Schimbările care vin din `unavailable` / `unknown` (de exemplu după o repornire) nu trimit niciodată notificări.

| Opțiune (`notify:` pe card) | Implicit | Descriere |
|---|---|---|
| `on_fault` | `true` | Notifică când senzorul de defect al unui modul raportează un defect. |
| `on_trip` | `false` | Notifică când comutatorul unui modul trece din `on` în `off` (se întâmplă și când îl oprești tu). |
| `services` | `[]` | Servicii de notificare, ex. `notify.mobile_app_iphone`, `notify.alexa_media_echo`. |
| `speakers` | `[]` | Entități `media_player` care rostesc mesajul (necesită `tts`). |
| `tts` | – | Entitatea `tts.*` folosită pentru boxe. |
| `persistent` | `true` | Creează și o notificare persistentă. |
| `critical` | `false` | iOS critical alert / canal de alarmă Android pe `notify.mobile_app_*`. |
| `title`, `message` | – | Șabloane opționale; variabilele `name` și `text` sunt disponibile. |
| `automation_id`, `automation_hash` | – | Scrise de editor. |

## Depanare

- **„Editorul vizual nu este acceptat”** – browserul are încă o copie veche a fișierului. Fă refresh forțat sau adaugă `?v=N` la URL-ul resursei. În consolă ar trebui să apară `ELECTRICAL-PANEL-CARD v1.x`.
- **Card negăsit / „Custom element doesn't exist”** – lipsește resursa; verifică **Setări → Tablouri de bord → Resurse**.
- **Selectorul de entități apare ca simplu câmp text** – folosește un câmp text cu sugestii; scrierea id-ului entității funcționează la fel.

## Traduceri

Traducerile se află în obiectul `I18N` de la începutul fișierului [`dist/electrical-panel-card.js`](dist/electrical-panel-card.js). Pentru o limbă nouă, copiază blocul `en`, tradu valorile (păstrează cheile), rulează `node scripts/check-i18n.js` și deschide un pull request. Limba apare automat în editor.

Mulțumiri lui [@Nono01360](https://github.com/Nono01360) pentru traducerea în franceză.

## Dezvoltare

```bash
node scripts/check-i18n.js        # verifică același set de chei în toate limbile
node scripts/generate-preview.js  # regenerează docs/preview*.svg
```

Publicare: crești `VERSION` în JS și `CHANGELOG.md`, faci commit, apoi `git tag v1.0.1 && git push --tags` — workflow-ul *Release* publică fișierul pentru HACS.

## Licență

MIT — vezi [LICENSE](LICENSE).
