/*
 * Electrical Panel Card — electrical panel card for Home Assistant (Lovelace)
 * Realistic SVG breaker panel: RCDs, breakers, meters, blanks — with a visual editor.
 * Languages: English (default), Română, and Français (thanks to @Nono01360). Set `language: auto` to follow the Home Assistant language.
 * No external dependencies. License: MIT.
 */
const VERSION = '1.0.12';
const SW = 108;   // latimea unui slot (unitati SVG)
const MH = 200;   // inaltimea unui modul
const SQ3 = Math.sqrt(3);

const MODELS = {
  mcb1:  { type: 'breaker', poles: 1, slots: 1, v: 230 },
  mcb2:  { type: 'breaker', poles: 2, slots: 2, v: 230 },
  mcb3:  { type: 'breaker', poles: 3, slots: 3, v: 400 },
  mcb4:  { type: 'breaker', poles: 4, slots: 4, v: 400 },
  rcbo:  { type: 'rcbo',    poles: 2, slots: 2, v: 230 },
  rcd2:  { type: 'rcd',     poles: 2, slots: 2, v: 230 },
  rcd4:  { type: 'rcd',     poles: 4, slots: 4, v: 400 },
  main:  { type: 'main',    poles: 2, slots: 2, v: 230 },
  meter: { type: 'meter',   poles: 2, slots: 2, v: 230 },
  blank: { type: 'blank',   poles: 1, slots: 1, v: 230 },
};

const THEMES = {
  dark: {
    encA: '#3a3f48', encB: '#23262c', encStroke: '#5a606b', backA: '#1c1f24', backB: '#14161a',
    plate: '#0e1013', plateStroke: '#5a606b', plateText: '#e9f9ff', label: '#8fa0b3',
    ductA: '#4a505a', ductB: '#2f343b', rib: '#101215', screw: '#6b717c',
  },
  light: {
    encA: '#e6e9ee', encB: '#c7ccd4', encStroke: '#9aa1ac', backA: '#f2f4f7', backB: '#dfe3e9',
    plate: '#ffffff', plateStroke: '#9aa1ac', plateText: '#1d2025', label: '#4b5563',
    ductA: '#b4bbc6', ductB: '#8f97a3', rib: '#5d646e', screw: '#8a919c',
  },
};
const COL = { on: '#35e07a', off: '#ff4d4d', na: '#777777', warn: '#ffc53d', bad: '#ff4d4d' };

/* ---------- translations (add a new language by copying the "en" block) ---------- */
const I18N = {
  en: {
    'lang.name': 'English',
    title: 'ELECTRICAL PANEL',
    'err.rows': 'The configuration must contain "rows" (a list of rows, each with "modules").',
    'dlg.off.title': 'Turn off this breaker?', 'dlg.on.title': 'Turn on this breaker?',
    'dlg.current': 'Current consumption: {v}',
    'dlg.warn': 'Turning this off cuts power to the circuits it protects.',
    'dlg.off': 'Turn off', 'dlg.on': 'Turn on', 'dlg.cancel': 'Cancel',
    'stub.row': 'Row 1', 'stub.rcd': 'RCD', 'stub.sockets': 'Sockets', 'stub.lights': 'Lights',
    'model.mcb1': 'Circuit breaker 1P', 'model.mcb2': 'Circuit breaker 2P (1P+N)', 'model.mcb3': 'Circuit breaker 3P',
    'model.mcb4': 'Circuit breaker 4P (3P+N)', 'model.rcbo': 'RCBO (1P+N)', 'model.rcd2': 'RCD 2P', 'model.rcd4': 'RCD 4P',
    'model.main': 'Main switch', 'model.meter': 'Meter / consumption display', 'model.blank': 'Blank cover',
    blank_chip: 'blank',
    'name.breaker': 'Breaker', 'name.rcd': 'RCD', 'name.main': 'Main', 'name.meter': 'Meter',
    'ed.general': 'General settings', 'ed.title': 'Title', 'ed.language': 'Language', 'ed.lang.auto': 'Automatic (follow Home Assistant language)',
    'ed.theme': 'Theme', 'ed.theme.dark': 'Dark', 'ed.theme.light': 'Light',
    'ed.columns': 'Modules per rail (empty = auto)', 'ed.auto': 'auto', 'ed.eg': 'e.g.',
    'ed.max': 'Default max consumption (W)', 'ed.display': 'LCD display',
    'ed.display.power': 'Power (W / kW)', 'ed.display.current': 'Current (A)',
    'ed.show_title': 'Show title', 'ed.show_ducts': 'Cable ducts', 'ed.show_lcd': 'LCD with consumption',
    'ed.show_ratings': 'Show breaker rating', 'ed.fill_blanks': 'Fill rails with blank covers',
    'ed.readonly': 'Read-only (no switching)', 'ed.confirm': 'Ask before turning on/off (all breakers)',
    'ed.row_label': 'Row {n} – label', 'ed.row_up': 'Move row up', 'ed.row_down': 'Move row down',
    'ed.row_del': 'Delete row', 'ed.row_del_confirm': 'Delete the whole row and its modules?',
    'ed.row_empty': 'Empty row – add a module below.', 'ed.add_module': '+ Add module', 'ed.add_row': '+ Add row',
    'ed.module': 'Module {n}', 'ed.left': 'Move left', 'ed.right': 'Move right', 'ed.dup': 'Duplicate', 'ed.del': 'Delete',
    'ed.model': 'Model', 'ed.name': 'Name (on the label; \\n = new line)', 'ed.curve': 'Trip curve',
    'ed.amps': 'Max current (A)', 'ed.voltage': 'Voltage (V)', 'ed.sens': 'Sensitivity (mA)', 'ed.poles': 'Poles',
    'ed.slots': 'Slots used', 'ed.rating': 'Module text (override)',
    'ed.ent.switch': 'Switch entity (switch/light)', 'ed.ent.power': 'Consumption sensor (W)', 'ed.ent.power_total': 'Total power sensor',
    'ed.ent.energy': 'Energy sensor (kWh) – optional', 'ed.ent.voltage': 'Voltage sensor (V) – optional',
    'ed.ent.current': 'Current sensor (A) – optional', 'ed.ent.temp': 'Temperature sensor – optional',
    'ed.ent.leak': 'Leakage current sensor (mA) – optional', 'ed.leak_yellow': 'Leakage – yellow threshold (mA)', 'ed.leak_red': 'Leakage – red threshold (mA)',
    'ed.ent.fault': 'Fault sensor – optional (breaker turns OrangeRed)', 'ed.fault_state': 'Fault active when state is… (empty = on)',
    'ed.fault_blink': 'Blink while a fault is active', 'ed.fault_blink_mod': 'Blink on fault', 'ed.blink.yes': 'Blink', 'ed.blink.no': 'Don\u2019t blink',
    'ed.fault_text': 'Show the fault message on the LCD', 'ed.fault_ok': 'States meaning "no fault" (comma-separated, optional)',
    'ed.fault_attr': 'Attribute holding the fault code (optional)', 'ed.fault_map': 'Fault messages (one per line: code = text)',
    'fault.generic': 'Fault', 'fault.code': 'Error {c}',
    'ed.device': 'Device – auto-fill entities', 'ed.device_ph': 'Type to search a device…', 'ed.dev.overwrite': 'Fill again (overwrite)',
    'ed.dev.loading': 'Loading devices…', 'ed.dev.unavailable': 'Device auto-fill is unavailable: Home Assistant did not provide the device registry.',
    'ed.sensor_tap': 'Tap on a reading (LCD)',
    'ed.sensor_tap.more': 'Open the sensor details (history graph)',
    'ed.sensor_tap.history': 'Open the History page',
    'ed.sensor_tap.none': 'Nothing',
    'ed.sensor_tap_mod': 'Tap on a reading (module)',
    'ed.notify': 'Notifications',
    'ed.notify.hint': 'The card cannot send notifications by itself – it only runs while a dashboard is open. This section creates a Home Assistant automation that runs on the server and notifies you even when no dashboard is open.',
    'ed.notify.on_fault': 'Notify when a fault sensor reports a fault',
    'ed.notify.on_trip': 'Notify when a breaker switches off',
    'ed.notify.persistent': 'Persistent notification in Home Assistant',
    'ed.notify.critical': 'Critical alert on phones (iOS critical alert / Android alarm channel)',
    'ed.notify.services': 'Notify services – phones (iOS/Android), Alexa Media Player, HASS.Agent…',
    'ed.notify.speakers': 'Speakers – Google Nest, Sonos… (spoken message)',
    'ed.notify.tts': 'TTS engine for the speakers',
    'ed.notify.title': 'Title (optional template)',
    'ed.notify.message': 'Message (optional template)',
    'ed.notify.filter': 'Filter…',
    'ed.notify.none_found': 'Nothing found',
    'ed.notify.create': 'Create / update the automation',
    'ed.notify.copy': 'Copy YAML',
    'ed.notify.remove': 'Remove the automation',
    'ed.notify.preview': 'Preview of the automation (YAML)',
    'ed.notify.status.none': 'The automation has not been created yet.',
    'ed.notify.status.ok': 'Automation created and up to date ({id}).',
    'ed.notify.status.old': 'Settings changed since the automation was created – press “Create / update”.',
    'ed.notify.err.targets': 'Choose at least one target: a notify service, speakers with a TTS engine, or the persistent notification.',
    'ed.notify.err.tts': 'Speakers need a TTS engine.',
    'ed.notify.err.triggers': 'Nothing to watch: add a fault sensor to a module (or enable “breaker switches off” and set a switch entity).',
    'ed.notify.confirm': 'Create or overwrite the automation “{id}” in Home Assistant?',
    'ed.notify.confirm_remove': 'Remove the automation “{id}” from Home Assistant?',
    'ed.notify.done': 'Automation saved: {id}',
    'ed.notify.removed': 'Automation removed.',
    'ed.notify.failed': 'Could not save the automation: {err}. This needs an administrator and automations managed from the UI – you can use “Copy YAML” instead.',
    'ed.notify.copied': 'YAML copied to the clipboard.',
    'ed.notify_mod': 'Notifications for this module',
    'ed.notify_mod.same': 'Same as the card settings',
    'ed.notify_mod.off': 'Off',
    'notif.title_fault': 'Breaker fault',
    'notif.title_trip': 'Breaker switched off',
    'notif.trip_text': 'Switched off',
    'notif.speak_fault': 'Warning. Fault on {n}. {t}.',
    'notif.speak_trip': 'Warning. {n} has switched off.',
    'ed.drag_hint': 'Tip: drag the modules to reorder them or move them to another row (on touch screens use the ◀ ▶ and ↑ ↓ row buttons). Add a blank cover to leave a gap.',
    'ed.to_prev_row': 'Move to the previous row', 'ed.to_next_row': 'Move to the next row', 'ed.row_short': 'row',
    'ed.dev.fill_missing': 'Fill missing entities from this device', 'ed.dev.detected': 'Detected device: {name}', 'ed.dev.missing': 'Not found on this device: {list}',
    'ed.dev.filled': 'Filled from the device: {list}', 'ed.dev.nothing': 'Nothing to fill – entities already set, or none found on this device.',
    'ed.sensors_hint': 'Voltage, current, temperature and leakage current show on the LCD only when set. Without a consumption sensor, power is computed as voltage × current (1P/2P only).',
    'ed.hint.rated': 'Rated power: {kw} kW ({k}{v} V × {a} A) · yellow from {y} W · red from {r} W',
    'ed.hint.manual': 'Max power: {m} W (set the current rating to compute it automatically) · yellow from {y} W · red from {r} W',
    'ed.max_over': 'Max consumption (W) – override', 'ed.yellow': 'Yellow threshold (W)', 'ed.red': 'Red threshold (W)',
    'ed.t_yellow': 'Temperature – yellow threshold (°C)', 'ed.t_red': 'Temperature – red threshold (°C)',
    'ed.mod_display': 'LCD display (module)', 'ed.same_general': 'Same as general settings',
    'ed.tap': 'On tap', 'ed.tap.toggle': 'Toggle', 'ed.tap.more': 'Open details', 'ed.tap.none': 'Nothing',
    'ed.handle': 'Handle color', 'ed.confirm_mod': 'Confirm on toggle', 'ed.confirm.yes': 'Ask (turn on and off)',
    'ed.confirm.no': 'Don\u2019t ask', 'ed.confirm_off': 'Ask only when turning off',
  },
  ro: {
    'lang.name': 'Română',
    title: 'TABLOU ELECTRIC',
    'err.rows': 'Configurația trebuie să conțină „rows” (o listă de rânduri, fiecare cu „modules”).',
    'dlg.off.title': 'Oprești siguranța?', 'dlg.on.title': 'Pornești siguranța?',
    'dlg.current': 'Consum curent: {v}',
    'dlg.warn': 'Oprirea întrerupe alimentarea circuitelor protejate de acest modul.',
    'dlg.off': 'Oprește', 'dlg.on': 'Pornește', 'dlg.cancel': 'Anulează',
    'stub.row': 'Rândul 1', 'stub.rcd': 'Diferențial', 'stub.sockets': 'Prize', 'stub.lights': 'Lumini',
    'model.mcb1': 'Siguranță automată 1P', 'model.mcb2': 'Siguranță automată 2P (1P+N)', 'model.mcb3': 'Siguranță automată 3P',
    'model.mcb4': 'Siguranță automată 4P (3P+N)', 'model.rcbo': 'Siguranță diferențială RCBO (1P+N)', 'model.rcd2': 'Diferențial 2P', 'model.rcd4': 'Diferențial 4P',
    'model.main': 'Întrerupător general', 'model.meter': 'Contor / afișaj consum', 'model.blank': 'Capac gol',
    blank_chip: 'gol',
    'name.breaker': 'Siguranță', 'name.rcd': 'Diferențial', 'name.main': 'General', 'name.meter': 'Contor',
    'ed.general': 'Setări generale', 'ed.title': 'Titlu', 'ed.language': 'Limbă', 'ed.lang.auto': 'Automată (limba din Home Assistant)',
    'ed.theme': 'Temă', 'ed.theme.dark': 'Întunecată', 'ed.theme.light': 'Luminoasă',
    'ed.columns': 'Module pe șină (gol = auto)', 'ed.auto': 'auto', 'ed.eg': 'ex:',
    'ed.max': 'Consum maxim implicit (W)', 'ed.display': 'Afișaj în LCD',
    'ed.display.power': 'Putere (W / kW)', 'ed.display.current': 'Curent (A)',
    'ed.show_title': 'Afișează titlul', 'ed.show_ducts': 'Canale de cabluri', 'ed.show_lcd': 'Fereastra LCD cu consum',
    'ed.show_ratings': 'Amperaj pe siguranță', 'ed.fill_blanks': 'Completează cu capace goale',
    'ed.readonly': 'Doar citire (fără comutare)', 'ed.confirm': 'Întreabă înainte de pornire/oprire (toate siguranțele)',
    'ed.row_label': 'Rândul {n} – etichetă', 'ed.row_up': 'Mută rândul mai sus', 'ed.row_down': 'Mută rândul mai jos',
    'ed.row_del': 'Șterge rândul', 'ed.row_del_confirm': 'Ștergi tot rândul și modulele lui?',
    'ed.row_empty': 'Rând gol – adaugă un modul mai jos.', 'ed.add_module': '+ Adaugă modul', 'ed.add_row': '+ Adaugă rând',
    'ed.module': 'Modulul {n}', 'ed.left': 'Mută la stânga', 'ed.right': 'Mută la dreapta', 'ed.dup': 'Duplică', 'ed.del': 'Șterge',
    'ed.model': 'Model', 'ed.name': 'Nume (pe plăcuță; \\n = rând nou)', 'ed.curve': 'Curbă de declanșare',
    'ed.amps': 'Amperaj maxim (A)', 'ed.voltage': 'Tensiune (V)', 'ed.sens': 'Sensibilitate (mA)', 'ed.poles': 'Poli',
    'ed.slots': 'Sloturi ocupate', 'ed.rating': 'Text pe modul (suprascrie)',
    'ed.ent.switch': 'Entitate comutare (switch/light)', 'ed.ent.power': 'Senzor consum (W)', 'ed.ent.power_total': 'Senzor putere totală',
    'ed.ent.energy': 'Senzor energie (kWh) – opțional', 'ed.ent.voltage': 'Senzor tensiune (V) – opțional',
    'ed.ent.current': 'Senzor curent (A) – opțional', 'ed.ent.temp': 'Senzor temperatură – opțional',
    'ed.ent.leak': 'Senzor curent de scurgere (mA) – opțional', 'ed.leak_yellow': 'Scurgere – prag galben (mA)', 'ed.leak_red': 'Scurgere – prag roșu (mA)',
    'ed.ent.fault': 'Senzor defect – opțional (siguranța devine OrangeRed)', 'ed.fault_state': 'Defect activ când starea este… (gol = on)',
    'ed.fault_blink': 'Pâlpâie cât timp există un defect', 'ed.fault_blink_mod': 'Pâlpâire la defect', 'ed.blink.yes': 'Pâlpâie', 'ed.blink.no': 'Nu pâlpâi',
    'ed.fault_text': 'Afișează mesajul de defect pe LCD', 'ed.fault_ok': 'Stări care înseamnă „fără defect” (separate prin virgulă, opțional)',
    'ed.fault_attr': 'Atribut cu codul de defect (opțional)', 'ed.fault_map': 'Mesaje de defect (câte unul pe linie: cod = text)',
    'fault.generic': 'Defect', 'fault.code': 'Eroare {c}',
    'ed.device': 'Dispozitiv – completează automat entitățile', 'ed.device_ph': 'Scrie ca să cauți un dispozitiv…', 'ed.dev.overwrite': 'Completează din nou (suprascrie)',
    'ed.dev.loading': 'Se încarcă dispozitivele…', 'ed.dev.unavailable': 'Completarea automată nu e disponibilă: Home Assistant nu a oferit registrul de dispozitive.',
    'ed.sensor_tap': 'La atingerea unei valori (LCD)',
    'ed.sensor_tap.more': 'Deschide detaliile senzorului (grafic istoric)',
    'ed.sensor_tap.history': 'Deschide pagina Istoric',
    'ed.sensor_tap.none': 'Nimic',
    'ed.sensor_tap_mod': 'La atingerea unei valori (modul)',
    'ed.notify': 'Notificări',
    'ed.notify.hint': 'Cardul nu poate trimite singur notificări – rulează doar cât timp un tablou de bord e deschis. Această secțiune creează o automatizare Home Assistant care rulează pe server și te anunță chiar dacă niciun tablou de bord nu e deschis.',
    'ed.notify.on_fault': 'Notifică la defect raportat de senzorul de defect',
    'ed.notify.on_trip': 'Notifică la oprirea unei siguranțe',
    'ed.notify.persistent': 'Notificare persistentă în Home Assistant',
    'ed.notify.critical': 'Alertă critică pe telefoane (iOS critical alert / canal de alarmă Android)',
    'ed.notify.services': 'Servicii de notificare – telefoane (iOS/Android), Alexa Media Player, HASS.Agent…',
    'ed.notify.speakers': 'Boxe – Google Nest, Sonos… (mesaj vorbit)',
    'ed.notify.tts': 'Motor TTS pentru boxe',
    'ed.notify.title': 'Titlu (șablon opțional)',
    'ed.notify.message': 'Mesaj (șablon opțional)',
    'ed.notify.filter': 'Filtrează…',
    'ed.notify.none_found': 'Nimic găsit',
    'ed.notify.create': 'Creează / actualizează automatizarea',
    'ed.notify.copy': 'Copiază YAML',
    'ed.notify.remove': 'Șterge automatizarea',
    'ed.notify.preview': 'Previzualizare automatizare (YAML)',
    'ed.notify.status.none': 'Automatizarea nu a fost creată încă.',
    'ed.notify.status.ok': 'Automatizare creată și la zi ({id}).',
    'ed.notify.status.old': 'Setările s-au schimbat de la crearea automatizării – apasă „Creează / actualizează”.',
    'ed.notify.err.targets': 'Alege cel puțin o țintă: un serviciu de notificare, boxe cu motor TTS sau notificarea persistentă.',
    'ed.notify.err.tts': 'Boxele au nevoie de un motor TTS.',
    'ed.notify.err.triggers': 'Nimic de urmărit: adaugă un senzor de defect la un modul (sau bifează „la oprirea unei siguranțe” și setează entitatea de comutare).',
    'ed.notify.confirm': 'Creezi sau suprascrii automatizarea „{id}” în Home Assistant?',
    'ed.notify.confirm_remove': 'Ștergi automatizarea „{id}” din Home Assistant?',
    'ed.notify.done': 'Automatizare salvată: {id}',
    'ed.notify.removed': 'Automatizare ștearsă.',
    'ed.notify.failed': 'Nu am putut salva automatizarea: {err}. Necesită un administrator și automatizări gestionate din interfață – poți folosi „Copiază YAML”.',
    'ed.notify.copied': 'YAML copiat în clipboard.',
    'ed.notify_mod': 'Notificări pentru acest modul',
    'ed.notify_mod.same': 'Ca în setările cardului',
    'ed.notify_mod.off': 'Oprite',
    'notif.title_fault': 'Defect la siguranță',
    'notif.title_trip': 'Siguranță oprită',
    'notif.trip_text': 'S-a oprit',
    'notif.speak_fault': 'Atenție. Defect la {n}. {t}.',
    'notif.speak_trip': 'Atenție. {n} s-a oprit.',
    'ed.drag_hint': 'Sfat: trage modulele ca să le reordonezi sau să le muți în alt rând (pe ecrane tactile folosește butoanele ◀ ▶ și ↑ ↓ rând). Adaugă un capac gol ca să lași un spațiu.',
    'ed.to_prev_row': 'Mută în rândul de sus', 'ed.to_next_row': 'Mută în rândul de jos', 'ed.row_short': 'rând',
    'ed.dev.fill_missing': 'Completează entitățile lipsă din acest dispozitiv', 'ed.dev.detected': 'Dispozitiv detectat: {name}', 'ed.dev.missing': 'Negăsite pe acest dispozitiv: {list}',
    'ed.dev.filled': 'Completate din dispozitiv: {list}', 'ed.dev.nothing': 'Nimic de completat – entitățile sunt deja setate sau dispozitivul nu are entități potrivite.',
    'ed.sensors_hint': 'Tensiunea, curentul, temperatura și curentul de scurgere apar în LCD doar dacă sunt setate. Fără senzor de consum, puterea se calculează din tensiune × curent (doar la 1P/2P).',
    'ed.hint.rated': 'Putere nominală: {kw} kW ({k}{v} V × {a} A) · galben de la {y} W · roșu de la {r} W',
    'ed.hint.manual': 'Putere maximă: {m} W (setează amperajul ca să se calculeze automat) · galben de la {y} W · roșu de la {r} W',
    'ed.max_over': 'Consum maxim (W) – suprascrie', 'ed.yellow': 'Prag galben (W)', 'ed.red': 'Prag roșu (W)',
    'ed.t_yellow': 'Temperatură – prag galben (°C)', 'ed.t_red': 'Temperatură – prag roșu (°C)',
    'ed.mod_display': 'Afișaj LCD (modul)', 'ed.same_general': 'Ca în setările generale',
    'ed.tap': 'La atingere', 'ed.tap.toggle': 'Comută', 'ed.tap.more': 'Deschide detalii', 'ed.tap.none': 'Nimic',
    'ed.handle': 'Culoare mâner', 'ed.confirm_mod': 'Confirmare la comutare', 'ed.confirm.yes': 'Întreabă (pornire și oprire)',
    'ed.confirm.no': 'Nu întreba', 'ed.confirm_off': 'Întreabă doar la oprire',
  },
  fr: {
    'lang.name': 'Français',
    title: 'TABLEAU ÉLECTRIQUE',
    'err.rows': 'La configuration doit contenir « rows » (une liste de rangées, chacune avec « modules »).',
    'dlg.off.title': 'Couper ce disjoncteur ?', 'dlg.on.title': 'Enclencher ce disjoncteur ?',
    'dlg.current': 'Consommation actuelle : {v}',
    'dlg.warn': 'Couper ce disjoncteur interrompt l\u2019alimentation des circuits qu\u2019il protège.',
    'dlg.off': 'Couper', 'dlg.on': 'Enclencher', 'dlg.cancel': 'Annuler',
    'stub.row': 'Rangée 1', 'stub.rcd': 'ID', 'stub.sockets': 'Prises', 'stub.lights': 'Éclairage',
    'model.mcb1': 'Disjoncteur 1P', 'model.mcb2': 'Disjoncteur 2P (1P+N)', 'model.mcb3': 'Disjoncteur 3P',
    'model.mcb4': 'Disjoncteur 4P (3P+N)', 'model.rcbo': 'Disjoncteur différentiel (1P+N)', 'model.rcd2': 'Interrupteur différentiel 2P', 'model.rcd4': 'Interrupteur différentiel 4P',
    'model.main': 'Interrupteur sectionneur général', 'model.meter': 'Compteur / afficheur de consommation', 'model.blank': 'Obturateur',
    blank_chip: 'obturateur',
    'name.breaker': 'Disjoncteur', 'name.rcd': 'Différentiel', 'name.main': 'Général', 'name.meter': 'Compteur',
    'ed.general': 'Paramètres généraux', 'ed.title': 'Titre', 'ed.language': 'Langue', 'ed.lang.auto': 'Automatique (langue de Home Assistant)',
    'ed.theme': 'Thème', 'ed.theme.dark': 'Sombre', 'ed.theme.light': 'Clair',
    'ed.columns': 'Modules par rail (vide = auto)', 'ed.auto': 'auto', 'ed.eg': 'ex.',
    'ed.max': 'Consommation max. par défaut (W)', 'ed.display': 'Affichage LCD',
    'ed.display.power': 'Puissance (W / kW)', 'ed.display.current': 'Intensité (A)',
    'ed.show_title': 'Afficher le titre', 'ed.show_ducts': 'Goulottes de câblage', 'ed.show_lcd': 'Écran LCD avec consommation',
    'ed.show_ratings': 'Afficher le calibre du disjoncteur', 'ed.fill_blanks': 'Combler les rails avec des obturateurs',
    'ed.readonly': 'Lecture seule (aucune commutation)', 'ed.confirm': 'Confirmer avant d\u2019enclencher/couper (tous les disjoncteurs)',
    'ed.row_label': 'Rangée {n} – libellé', 'ed.row_up': 'Monter la rangée', 'ed.row_down': 'Descendre la rangée',
    'ed.row_del': 'Supprimer la rangée', 'ed.row_del_confirm': 'Supprimer toute la rangée et ses modules ?',
    'ed.row_empty': 'Rangée vide – ajoutez un module ci-dessous.', 'ed.add_module': '+ Ajouter un module', 'ed.add_row': '+ Ajouter une rangée',
    'ed.module': 'Module {n}', 'ed.left': 'Déplacer à gauche', 'ed.right': 'Déplacer à droite', 'ed.dup': 'Dupliquer', 'ed.del': 'Supprimer',
    'ed.model': 'Modèle', 'ed.name': 'Nom (sur l\u2019étiquette ; \\n = saut de ligne)', 'ed.curve': 'Courbe de déclenchement',
    'ed.amps': 'Intensité max. (A)', 'ed.voltage': 'Tension (V)', 'ed.sens': 'Sensibilité (mA)', 'ed.poles': 'Pôles',
    'ed.slots': 'Emplacements utilisés', 'ed.rating': 'Texte du module (remplacement)',
    'ed.ent.switch': 'Entité de commutation (switch/light)', 'ed.ent.power': 'Capteur de consommation (W)', 'ed.ent.power_total': 'Capteur de puissance totale',
    'ed.ent.energy': 'Capteur d\u2019énergie (kWh) – facultatif', 'ed.ent.voltage': 'Capteur de tension (V) – facultatif',
    'ed.ent.current': 'Capteur d\u2019intensité (A) – facultatif', 'ed.ent.temp': 'Capteur de température – facultatif',
    'ed.ent.leak': 'Capteur de courant de fuite (mA) – facultatif', 'ed.leak_yellow': 'Fuite – seuil jaune (mA)', 'ed.leak_red': 'Fuite – seuil rouge (mA)',
    'ed.ent.fault': 'Capteur de défaut – facultatif (le disjoncteur devient rouge orangé)', 'ed.fault_state': 'Défaut actif quand l\u2019état est… (vide = on)',
    'ed.fault_blink': 'Clignoter tant qu\u2019un défaut est actif', 'ed.fault_blink_mod': 'Clignotement en cas de défaut', 'ed.blink.yes': 'Clignoter', 'ed.blink.no': 'Ne pas clignoter',
    'ed.fault_text': 'Afficher le message de défaut sur le LCD', 'ed.fault_ok': 'États signifiant « aucun défaut » (séparés par des virgules, facultatif)',
    'ed.fault_attr': 'Attribut contenant le code de défaut (facultatif)', 'ed.fault_map': 'Messages de défaut (un par ligne : code = texte)',
    'fault.generic': 'Défaut', 'fault.code': 'Erreur {c}',
    'ed.device': 'Appareil – remplir automatiquement les entités', 'ed.device_ph': 'Tapez pour chercher un appareil…', 'ed.dev.overwrite': 'Remplir à nouveau (écraser)',
    'ed.dev.loading': 'Chargement des appareils…', 'ed.dev.unavailable': 'Remplissage automatique indisponible : Home Assistant n\u2019a pas fourni le registre des appareils.',
    'ed.sensor_tap': 'Au clic sur une valeur (LCD)',
    'ed.sensor_tap.more': 'Ouvrir les détails du capteur (graphique d’historique)',
    'ed.sensor_tap.history': 'Ouvrir la page Historique',
    'ed.sensor_tap.none': 'Aucune action',
    'ed.sensor_tap_mod': 'Au clic sur une valeur (module)',
    'ed.notify': 'Notifications',
    'ed.notify.hint': 'La carte ne peut pas envoyer de notifications seule – elle ne s’exécute que lorsqu’un tableau de bord est ouvert. Cette section crée une automatisation Home Assistant exécutée sur le serveur, qui vous prévient même lorsqu’aucun tableau de bord n’est ouvert.',
    'ed.notify.on_fault': 'Notifier quand un capteur de défaut signale un défaut',
    'ed.notify.on_trip': 'Notifier quand un disjoncteur se coupe',
    'ed.notify.persistent': 'Notification persistante dans Home Assistant',
    'ed.notify.critical': 'Alerte critique sur les téléphones (alerte critique iOS / canal d’alarme Android)',
    'ed.notify.services': 'Services de notification – téléphones (iOS/Android), Alexa Media Player, HASS.Agent…',
    'ed.notify.speakers': 'Enceintes – Google Nest, Sonos… (message vocal)',
    'ed.notify.tts': 'Moteur TTS pour les enceintes',
    'ed.notify.title': 'Titre (modèle facultatif)',
    'ed.notify.message': 'Message (modèle facultatif)',
    'ed.notify.filter': 'Filtrer…',
    'ed.notify.none_found': 'Rien trouvé',
    'ed.notify.create': 'Créer / mettre à jour l’automatisation',
    'ed.notify.copy': 'Copier le YAML',
    'ed.notify.remove': 'Supprimer l’automatisation',
    'ed.notify.preview': 'Aperçu de l’automatisation (YAML)',
    'ed.notify.status.none': 'L’automatisation n’a pas encore été créée.',
    'ed.notify.status.ok': 'Automatisation créée et à jour ({id}).',
    'ed.notify.status.old': 'Les réglages ont changé depuis la création de l’automatisation – appuyez sur « Créer / mettre à jour ».',
    'ed.notify.err.targets': 'Choisissez au moins une cible : un service de notification, des enceintes avec un moteur TTS ou la notification persistante.',
    'ed.notify.err.tts': 'Les enceintes ont besoin d’un moteur TTS.',
    'ed.notify.err.triggers': 'Rien à surveiller : ajoutez un capteur de défaut à un module (ou activez « disjoncteur coupé » et définissez une entité de commutation).',
    'ed.notify.confirm': 'Créer ou écraser l’automatisation « {id} » dans Home Assistant ?',
    'ed.notify.confirm_remove': 'Supprimer l’automatisation « {id} » de Home Assistant ?',
    'ed.notify.done': 'Automatisation enregistrée : {id}',
    'ed.notify.removed': 'Automatisation supprimée.',
    'ed.notify.failed': 'Impossible d’enregistrer l’automatisation : {err}. Cela nécessite un administrateur et des automatisations gérées depuis l’interface – vous pouvez utiliser « Copier le YAML ».',
    'ed.notify.copied': 'YAML copié dans le presse-papiers.',
    'ed.notify_mod': 'Notifications pour ce module',
    'ed.notify_mod.same': 'Identique aux réglages de la carte',
    'ed.notify_mod.off': 'Désactivées',
    'notif.title_fault': 'Défaut de disjoncteur',
    'notif.title_trip': 'Disjoncteur coupé',
    'notif.trip_text': 'Coupé',
    'notif.speak_fault': 'Attention. Défaut sur {n}. {t}.',
    'notif.speak_trip': 'Attention. {n} s’est coupé.',
    'ed.drag_hint': 'Astuce : faites glisser les modules pour les réordonner ou les déplacer vers une autre rangée (sur écran tactile, utilisez les boutons ◀ ▶ et ↑ ↓ rangée). Ajoutez un obturateur pour laisser un espace.',
    'ed.to_prev_row': 'Déplacer vers la rangée précédente', 'ed.to_next_row': 'Déplacer vers la rangée suivante', 'ed.row_short': 'rangée',
    'ed.dev.fill_missing': 'Compléter les entités manquantes depuis cet appareil', 'ed.dev.detected': 'Appareil détecté : {name}', 'ed.dev.missing': 'Introuvables sur cet appareil : {list}',
    'ed.dev.filled': 'Rempli depuis l\u2019appareil : {list}', 'ed.dev.nothing': 'Rien à remplir – entités déjà définies ou aucune trouvée sur cet appareil.',
    'ed.sensors_hint': 'La tension, l\u2019intensité, la température et le courant de fuite s\u2019affichent sur le LCD uniquement si elles sont définies. Sans capteur de consommation, la puissance est calculée par tension × intensité (1P/2P uniquement).',
    'ed.hint.rated': 'Puissance nominale : {kw} kW ({k}{v} V × {a} A) · jaune dès {y} W · rouge dès {r} W',
    'ed.hint.manual': 'Puissance max. : {m} W (définissez le calibre en ampères pour la calculer automatiquement) · jaune dès {y} W · rouge dès {r} W',
    'ed.max_over': 'Consommation max. (W) – remplacement', 'ed.yellow': 'Seuil jaune (W)', 'ed.red': 'Seuil rouge (W)',
    'ed.t_yellow': 'Température – seuil jaune (°C)', 'ed.t_red': 'Température – seuil rouge (°C)',
    'ed.mod_display': 'Affichage LCD (module)', 'ed.same_general': 'Identique aux paramètres généraux',
    'ed.tap': 'Au clic', 'ed.tap.toggle': 'Basculer', 'ed.tap.more': 'Ouvrir les détails', 'ed.tap.none': 'Aucune action',
    'ed.handle': 'Couleur de la manette', 'ed.confirm_mod': 'Confirmer au basculement', 'ed.confirm.yes': 'Demander (enclenchement et coupure)',
    'ed.confirm.no': 'Ne pas demander', 'ed.confirm_off': 'Demander uniquement à la coupure',
  },
};

/** Translate a key; falls back to English, then to the key itself. {vars} are substituted. */
function tr(lang, key, vars) {
  const d = I18N[lang] || I18N.en;
  let t = d[key] !== undefined ? d[key] : (I18N.en[key] !== undefined ? I18N.en[key] : key);
  if (vars) Object.keys(vars).forEach((k) => { t = t.split(`{${k}}`).join(vars[k]); });
  return t;
}

/** Language selection. Default is English. `language: auto` follows the Home Assistant language; `en` / `ro` / `fr` force one. */
function pickLang(cfg, hass) {
  const c = cfg && cfg.language;
  if (c && c !== 'auto' && I18N[c]) return c;
  if (c === 'auto') {
    const l = String((hass && hass.language) || (typeof navigator !== 'undefined' && navigator.language) || 'en').slice(0, 2).toLowerCase();
    return I18N[l] ? l : 'en';
  }
  return 'en';
}


/* ---------- fault messages: well-known codes -> readable text (anything else is prettified) ---------- */
const FAULT_OK = ['', 'none', 'null', 'normal', 'ok', 'off', 'false', 'no', 'clear', '0', '0.0', '[]', '{}'];
const FAULT_BINARY = ['binary_sensor', 'input_boolean', 'switch', 'light', 'automation'];
const FAULT_ON = ['on', 'true', 'fault', 'problem', 'tripped', 'alarm', 'triggered'];
const FAULT_LABELS = [
  [['short_circuit_alarm', 'short_circuit', 'short-circuit'], { en: 'Short circuit', ro: 'Scurtcircuit', fr: 'Court-circuit' }],
  [['overload_alarm', 'overload'], { en: 'Overload', ro: 'Suprasarcină', fr: 'Surcharge' }],
  [['ov_cr', 'overcurrent', 'over_current'], { en: 'Overcurrent', ro: 'Supracurent', fr: 'Surintensité' }],
  [['ov_vol', 'overvoltage', 'over_voltage'], { en: 'Overvoltage', ro: 'Supratensiune', fr: 'Surtension' }],
  [['surge_alarm', 'surge'], { en: 'Surge', ro: 'Supratensiune tranzitorie', fr: 'Surtension transitoire' }],
  [['undervoltage_alarm', 'undervoltage', 'under_voltage'], { en: 'Undervoltage', ro: 'Subtensiune', fr: 'Sous-tension' }],
  [['leakagecurr_alarm', 'leakage_alarm', 'leakage'], { en: 'Leakage current', ro: 'Curent de scurgere', fr: 'Courant de fuite' }],
  [['ground_fault', 'earth_fault'], { en: 'Ground fault', ro: 'Defect la pământ', fr: 'Défaut de terre' }],
  [['temp_dif_fault', 'overtemperature', 'over_temp', 'overheat'], { en: 'Over-temperature', ro: 'Temperatură ridicată', fr: 'Surchauffe' }],
  [['fire_alarm'], { en: 'Fire alarm', ro: 'Alarmă de incendiu', fr: 'Alarme incendie' }],
  [['high_power_alarm', 'high_power'], { en: 'High power', ro: 'Putere ridicată', fr: 'Puissance élevée' }],
  [['self_test_alarm', 'self_test'], { en: 'Self-test fault', ro: 'Eroare autotestare', fr: 'Défaut d\u2019autotest' }],
  [['unbalance_alarm', 'unbalance'], { en: 'Unbalance', ro: 'Dezechilibru', fr: 'Déséquilibre' }],
  [['miss_phase_alarm', 'phase_loss'], { en: 'Phase loss', ro: 'Lipsă fază', fr: 'Perte de phase' }],
  [['outage_alarm', 'power_outage'], { en: 'Power outage', ro: 'Pană de curent', fr: 'Coupure de courant' }],
  [['magnetism_alarm'], { en: 'Magnetic fault', ro: 'Defect magnetic', fr: 'Défaut magnétique' }],
  [['credit_alarm', 'no_balance_alarm'], { en: 'Low credit', ro: 'Credit scăzut', fr: 'Crédit faible' }],
];

/** Readable text for a fault code: user map (`fault_map`) -> known codes -> numeric "Error N" -> prettified code. */
function faultLabel(code, lang, map) {
  const raw = String(code).trim();
  const key = raw.toLowerCase();
  if (map) { for (const k of Object.keys(map)) { if (k.toLowerCase() === key) return String(map[k]); } }
  for (const [ids, t] of FAULT_LABELS) { if (ids.includes(key)) return t[lang] || t.en; }
  if (/^-?\d+(\.\d+)?$/.test(raw)) return tr(lang, 'fault.code', { c: raw });
  return raw.replace(/[_-]+/g, ' ');
}

/* ---------- device auto-fill: pick the right entities of a Home Assistant device ---------- */
const DEV_BAD = ['threshold', 'limit', 'max', 'min', 'maximum', 'minimum', 'setting', 'target', 'rated', 'calibration', 'offset', 'coefficient', 'ratio', 'prag', 'limita'];
const KW_LEAK = ['leak', 'residual', 'scurgere', 'fuite'];
const KW_FAULT = ['fault', 'error', 'alarm', 'problem', 'tripped', 'defect', 'eroare', 'alarma', 'alarmă', 'erreur', 'défaut'];
const KW_FAULT_STRONG = ['fault', 'defect', 'eroare', 'défaut'];
const NUMERIC_DC = ['power', 'energy', 'voltage', 'current', 'temperature', 'apparent_power', 'reactive_power', 'power_factor', 'frequency', 'battery'];

/** Looks at the entities of a device and returns the best match for every field the card can use:
 *  { entity, power, energy, voltage_sensor, current_sensor, leak_sensor, temp_sensor, fault_sensor } (only keys that were found).
 *  Works on device class, unit, and (EN / RO / FR) keywords in the entity id / name / translation key. */
function matchDeviceEntities(hass, deviceId, type) {
  const out = {};
  if (!hass || !deviceId || type === 'blank') return out;
  const info = Object.values(hass.entities || {})
    .filter((e) => e.device_id === deviceId && !e.hidden && hass.states[e.entity_id])
    .map((e) => {
      const a = hass.states[e.entity_id].attributes || {};
      const txt = `${e.entity_id} ${a.friendly_name || ''} ${e.translation_key || ''}`.toLowerCase();
      return {
        id: e.entity_id, dom: e.entity_id.split('.')[0], dc: a.device_class, unit: String(a.unit_of_measurement || ''), cat: e.entity_category,
        txt, toks: txt.split(/[^a-z0-9ăâîșțşţéèêàç]+/).filter(Boolean),
      };
    });
  const has = (x, words) => words.some((w) => x.txt.includes(w));
  const bad = (x) => DEV_BAD.some((w) => x.toks.includes(w));
  const kind = (x) => {
    if (x.dom !== 'sensor') return '';
    if (x.dc === 'power' || ['W', 'kW', 'mW'].includes(x.unit)) return 'power';
    if (x.dc === 'energy' || ['kWh', 'Wh', 'MWh'].includes(x.unit)) return 'energy';
    if (x.dc === 'voltage' || ['V', 'mV', 'kV'].includes(x.unit)) return 'voltage';
    if (x.dc === 'current' || ['A', 'mA', 'µA', 'μA'].includes(x.unit)) return 'current';
    if (x.dc === 'temperature' || ['°C', '°F', 'K'].includes(x.unit)) return 'temperature';
    return '';
  };
  const best = (scorer) => {
    let pick = null, ps = -Infinity;
    info.forEach((x) => { const sc = scorer(x); if (sc !== null && (sc > ps || (sc === ps && pick && x.id < pick.id))) { pick = x; ps = sc; } });
    return pick ? pick.id : undefined;
  };
  const set = (k, v) => { if (v) out[k] = v; };
  const isLeak = (x) => has(x, KW_LEAK);

  if (type !== 'meter') {
    const sw = (dom) => best((x) => (x.dom === dom && x.cat !== 'config' && !has(x, ['child', 'lock', 'backlight', 'led', 'indicator', 'mode', 'alarm', 'buzzer', 'beep'])
      ? 5 + (has(x, ['switch', 'relay', 'breaker', 'releu', 'intrerupator']) ? 3 : 0) - (x.cat ? 2 : 0) : null));
    set('entity', sw('switch') || sw('light'));
  }
  set('power', best((x) => (kind(x) === 'power' && !bad(x) && !has(x, ['apparent', 'reactive', 'factor'])
    ? 5 + (has(x, ['total']) ? (type === 'meter' ? 2 : -1) : 0) - (x.cat ? 1 : 0) : null)));
  if (type === 'meter') {
    set('energy', best((x) => (kind(x) === 'energy' && !has(x, ['produced', 'return', 'export', 'reverse', 'daily', 'today', 'yesterday', 'month', 'week', 'year'])
      ? 5 + (has(x, ['total']) ? 2 : 0) : null)));
  }
  set('voltage_sensor', best((x) => (kind(x) === 'voltage' && !bad(x) && !has(x, ['battery']) ? 5 : null)));
  // leakage: by keyword; otherwise a mA/µA current that sits next to a normal A current
  const hasA = info.some((x) => kind(x) === 'current' && x.unit === 'A' && !isLeak(x) && !bad(x));
  set('leak_sensor', best((x) => {
    if (x.dom !== 'sensor' || bad(x)) return null;
    if (isLeak(x)) return kind(x) === 'current' ? 6 : 4;
    if (kind(x) === 'current' && /^(m|µ|μ|u)A$/.test(x.unit) && hasA) return 3;
    return null;
  }));
  set('current_sensor', best((x) => (kind(x) === 'current' && x.id !== out.leak_sensor && !isLeak(x) && !bad(x) ? 5 + (x.unit === 'A' ? 1 : 0) : null)));
  set('temp_sensor', best((x) => (kind(x) === 'temperature' && !bad(x) ? 5 : null)));
  set('fault_sensor', best((x) => {
    if (bad(x)) return null;
    if (x.dom === 'binary_sensor' && (x.dc === 'problem' || has(x, KW_FAULT))) return 6 + (has(x, KW_FAULT_STRONG) ? 2 : 0);
    if ((x.dom === 'sensor' || x.dom === 'text') && !NUMERIC_DC.includes(x.dc) && !kind(x) && has(x, KW_FAULT)) return 7 + (has(x, KW_FAULT_STRONG) ? 2 : 0);
    return null;
  }));
  return out;
}

/* ---------- notifications ----------
 * A card only runs while a dashboard is open, so it cannot reliably notify anyone. Instead the editor GENERATES a Home Assistant
 * automation (server side) from the card settings: it watches the fault sensors (and optionally the breaker switches) and notifies
 * phones (notify.mobile_app_*: iOS / Android), Alexa Media Player, HASS.Agent, any notify.* service, and speakers through tts.speak
 * (Google Nest, Sonos…). */
const NOTIFY_DEFAULTS = { on_fault: true, on_trip: false, services: [], speakers: [], tts: '', persistent: true, critical: false };

const haAtLeast = (ver, maj, min) => {
  const m = String(ver || '').match(/^(\d+)\.(\d+)/);
  return !m || (+m[1] > maj || (+m[1] === maj && +m[2] >= min));
};
const hashStr = (str) => { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0; return h.toString(16); };

const yamlScalar = (x) => (typeof x === 'string' ? JSON.stringify(x) : String(x));   // JSON strings are valid YAML
const yamlKey = (k) => (/^[A-Za-z_][A-Za-z0-9_-]*$/.test(k) ? k : JSON.stringify(k));
const isBig = (x) => x !== null && typeof x === 'object' && (Array.isArray(x) ? x.length > 0 : Object.keys(x).length > 0);
function toYaml(v, ind) {
  ind = ind || 0;
  const pad = '  '.repeat(ind);
  if (Array.isArray(v)) {
    return v.map((x) => {
      if (isBig(x)) { const lines = toYaml(x, ind + 1).split('\n'); return `${pad}- ${lines[0].trimStart()}${lines.length > 1 ? '\n' + lines.slice(1).join('\n') : ''}`; }
      return `${pad}- ${Array.isArray(x) ? '[]' : (x && typeof x === 'object') ? '{}' : yamlScalar(x)}`;
    }).join('\n');
  }
  if (v && typeof v === 'object') {
    return Object.keys(v).map((k) => {
      const x = v[k];
      if (isBig(x)) return `${pad}${yamlKey(k)}:\n${toYaml(x, ind + 1)}`;
      return `${pad}${yamlKey(k)}: ${Array.isArray(x) ? '[]' : (x && typeof x === 'object') ? '{}' : yamlScalar(x)}`;
    }).join('\n');
  }
  return pad + yamlScalar(v);
}

/* Jinja (Home Assistant templates) that turns the new state of the fault sensor into readable text. */
const FAULT_TEXT_TEMPLATE = [
  "{%- set mod = modules[trigger.entity_id] -%}",
  "{%- if mod.kind == 'trip' -%}{{ trip_text }}",
  "{%- else -%}",
  "{%- set raw = (trigger.to_state.attributes.get(mod.attr) if mod.attr else trigger.to_state.state) | string -%}",
  "{%- if mod.binary and not mod.attr -%}{{ generic }}",
  "{%- else -%}",
  "{%- set map = labels | combine(mod.map) -%}",
  "{%- set ns = namespace(items=[]) -%}",
  "{%- for p in raw.replace('[', '').replace(']', '').replace(\"'\", '').split(',') -%}",
  "{%- set k = p | trim | lower -%}",
  "{%- if k and k not in ok -%}",
  "{%- if k in map -%}{%- set ns.items = ns.items + [map[k]] -%}",
  "{%- elif k is match('^-?[0-9]+([.][0-9]+)?$') -%}{%- set ns.items = ns.items + [err_fmt | replace('{c}', k)] -%}",
  "{%- else -%}{%- set ns.items = ns.items + [k | replace('_', ' ') | replace('-', ' ') | capitalize] -%}",
  "{%- endif -%}",
  "{%- endif -%}",
  "{%- endfor -%}",
  "{{ ns.items | join(' · ') if ns.items else generic }}",
  "{%- endif -%}",
  "{%- endif -%}",
].join('\n');

/** Builds the automation for the whole card: { id, automation, yaml, hash, problems[] }. */
function buildNotifyAutomation(config, hass, lang) {
  lang = lang || 'en';
  const n = Object.assign({}, NOTIFY_DEFAULTS, config.notify || {});
  const services = (n.services || []).map((x) => String(x).replace(/^notify\./, ''));
  const speakers = n.speakers || [];
  const id = n.automation_id || 'epc_notifications';
  const problems = [];
  if (!services.length && !speakers.length && !n.persistent) problems.push('targets');
  if (speakers.length && !n.tts) problems.push('tts');
  const modern = haAtLeast(hass && hass.config && hass.config.version, 2024, 10);
  const L = layout(config, lang);
  const skip = FAULT_OK.concat(['unavailable', 'unknown']);
  const labels = {};
  FAULT_LABELS.forEach(([ids, t]) => ids.forEach((k) => { labels[k] = t[lang] || t.en; }));
  const modules = {}, triggers = [];
  L.mods.forEach((m) => {
    if (m.type === 'blank' || m.notify === false) return;
    const name = m.name || m.entity || m.fault_sensor || '';
    if (n.on_fault && m.fault_sensor) {
      const binary = FAULT_BINARY.includes(String(m.fault_sensor).split('.')[0]);
      const map = {};
      Object.keys(m.fault_map || {}).forEach((k) => { map[String(k).toLowerCase()] = String(m.fault_map[k]); });
      modules[m.fault_sensor] = { kind: 'fault', name, binary, attr: m.fault_attribute || '', map };
      const t = { entity_id: m.fault_sensor };
      if (m.fault_state !== undefined && m.fault_state !== null && m.fault_state !== '') t.to = String(m.fault_state);
      else if (m.fault_ok !== undefined && m.fault_ok !== null && m.fault_ok !== '') {
        t.not_to = (Array.isArray(m.fault_ok) ? m.fault_ok : String(m.fault_ok).split(',')).map((x) => String(x).trim()).filter(Boolean).concat(['unavailable', 'unknown']);
      } else if (binary) t.to = FAULT_ON.slice();
      else t.not_to = skip.slice();
      triggers.push(t);
    }
    if (n.on_trip && m.entity) {
      modules[m.entity] = { kind: 'trip', name, binary: true, attr: '', map: {} };
      triggers.push({ entity_id: m.entity, from: 'on', to: 'off' });
    }
  });
  if (!triggers.length) problems.push('triggers');

  const call = (service, data, target) => {
    const o = modern ? { action: service } : { service };
    if (target) o.target = target;
    if (data) o.data = data;
    o.continue_on_error = true;
    return o;
  };
  const tag = "epc_{{ trigger.entity_id | replace('.', '_') }}";
  const actions = [{ variables: {
    mod: '{{ modules[trigger.entity_id] }}',
    name: '{{ mod.name }}',
    text: FAULT_TEXT_TEMPLATE,
    title: n.title || "{{ title_fault if mod.kind == 'fault' else title_trip }}",
    message: n.message || '{{ name }}: {{ text }}',
    speech: "{{ (speak_fault if mod.kind == 'fault' else speak_trip) | replace('{n}', name) | replace('{t}', text) }}",
  } }];
  if (n.persistent) actions.push(call('persistent_notification.create', { title: '{{ title }}', message: '{{ message }}', notification_id: tag }));
  services.forEach((svc) => {
    let data;
    if (/^alexa_media/.test(svc)) data = { message: '{{ speech }}', data: { type: 'announce' } };
    else if (/^mobile_app_/.test(svc)) {
      data = { title: '{{ title }}', message: '{{ message }}', data: Object.assign({ tag },
        n.critical ? { ttl: 0, priority: 'high', channel: 'alarm_stream', push: { sound: { name: 'default', critical: 1, volume: 1.0 }, 'interruption-level': 'critical' } } : {}) };
    } else data = { title: '{{ title }}', message: '{{ message }}' };
    actions.push(call(`notify.${svc}`, data));
  });
  if (speakers.length && n.tts) actions.push(call('tts.speak', { media_player_entity_id: speakers, message: '{{ speech }}' }, { entity_id: n.tts }));

  const condition = { condition: 'template', value_template: "{{ trigger.from_state is not none and trigger.from_state.state not in ['unavailable', 'unknown'] }}" };
  const auto = {
    alias: `Electrical Panel Card notifications (${id})`,
    description: 'Generated by Electrical Panel Card. Change the card settings and press "Create / update the automation" to regenerate it.',
  };
  if (modern) auto.triggers = triggers.map((t) => Object.assign({ trigger: 'state' }, t));
  else auto.trigger = triggers.map((t) => Object.assign({ platform: 'state' }, t));
  auto[modern ? 'conditions' : 'condition'] = [condition];
  auto.variables = {
    modules, labels, ok: skip,
    generic: tr(lang, 'fault.generic'), err_fmt: tr(lang, 'fault.code', { c: '{c}' }),
    title_fault: tr(lang, 'notif.title_fault'), title_trip: tr(lang, 'notif.title_trip'), trip_text: tr(lang, 'notif.trip_text'),
    speak_fault: tr(lang, 'notif.speak_fault'), speak_trip: tr(lang, 'notif.speak_trip'),
  };
  auto[modern ? 'actions' : 'action'] = actions;
  auto.mode = 'queued';
  auto.max = 10;
  return { id, automation: auto, yaml: toYaml(auto), hash: hashStr(JSON.stringify(auto)), problems };
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function wrapName(text, maxChars) {
  text = String(text || '').replace(/\\n/g, '\n');
  if (text.includes('\n')) return text.split('\n').slice(0, 3);
  const lines = []; let cur = '';
  for (const w of text.split(/\s+/).filter(Boolean)) {
    const t = (cur ? cur + ' ' : '') + w;
    if (t.length <= maxChars) cur = t; else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}

/** Completeaza un modul din config cu valorile derivate (model, sloturi, putere maxima, praguri, text rating). */
function resolveModule(m, cfgMax) {
  cfgMax = parseFloat(cfgMax) || 6000;
  const legacy = {
    breaker: 'mcb' + Math.min(4, Math.max(1, parseInt(m.poles, 10) || 1)),
    rcd: parseInt(m.poles, 10) === 4 ? 'rcd4' : 'rcd2',
    rcbo: 'rcbo', main: 'main', meter: 'meter', blank: 'blank',
  };
  const id = (m.model && MODELS[m.model]) ? m.model : (legacy[m.type || 'breaker'] || 'mcb1');
  const b = MODELS[id];
  const r = Object.assign({}, m);
  r.model = id;
  r.type = m.type || b.type;
  r.poles = parseInt(m.poles, 10) || b.poles;
  r.slots = Math.max(1, parseInt(m.slots, 10) || b.slots);
  const amps = parseFloat(m.amps) || 0;
  const V = parseFloat(m.voltage) || b.v || 230;
  const k = r.poles >= 3 ? SQ3 : 1;
  r._V = V; r._amps = amps; r._k = k; r._showSpec = !!m.voltage && r.type !== 'meter';
  r._hasVA = !!(m.voltage_sensor || m.current_sensor);
  r._hasT = !!m.temp_sensor;
  r._hasL = !!m.leak_sensor;
  r._hasTL = r._hasT || r._hasL;          // temperature and leakage share the second sensor line
  r._lines = (r._hasVA ? 1 : 0) + (r._hasTL ? 1 : 0);
  const sens = parseFloat(m.sensitivity) || 0;
  r._lyel = parseFloat(m.leak_yellow) || (sens ? 0.5 * sens : 15);
  r._lred = parseFloat(m.leak_red) || (sens ? 0.8 * sens : 30);
  const max = parseFloat(m.max) || (amps ? Math.round(V * amps * k) : cfgMax);
  r._max = max;
  r._yel = parseFloat(m.yellow) || 0.6 * max;
  r._red = parseFloat(m.red) || 0.8 * max;
  let rating = m.rating;
  if (rating === undefined || rating === null || rating === '') {
    if (r.type === 'breaker') rating = amps ? `${m.curve || ''}${amps}` : '';
    else if (r.type === 'rcbo') rating = amps ? `${m.curve || ''}${amps}` + (m.sensitivity ? ` ${m.sensitivity}mA` : '') : 'RCBO';
    else if (r.type === 'rcd') rating = ['RCD', amps ? `${amps}A` : '', m.sensitivity ? `${m.sensitivity}mA` : ''].filter(Boolean).join(' ');
    else if (r.type === 'main') rating = amps ? `${amps}A` : '';
    else rating = '';
  }
  r._rating = String(rating);
  return r;
}

/** Normalizeaza configuratia si calculeaza pozitiile. */
function layout(config, lang) {
  const cfg = Object.assign({
    show_title: true, theme: 'dark', show_ducts: true,
    show_lcd: true, show_ratings: true, fill_blanks: true, readonly: false,
    max: 6000, display: 'power', fault_blink: false, fault_text: true,
  }, config);
  if (cfg.title === undefined) cfg.title = tr(lang || 'en', 'title');
  const rows = (cfg.rows || []).map((r) => {
    const row = Array.isArray(r) ? { modules: r } : r;
    return { label: row.label || '', mods: (row.modules || []).map((m) => resolveModule(m, cfg.max)) };
  });
  const sum = (r) => r.mods.reduce((a, m) => a + m.slots, 0);
  const columns = Math.max(parseInt(cfg.columns || 0, 10) || 0, 3, ...rows.map(sum));
  if (cfg.fill_blanks) {
    rows.forEach((r) => {
      let used = sum(r);
      while (used < columns) { r.mods.push(resolveModule({ type: 'blank', model: 'blank' }, cfg.max)); used++; }
    });
  }
  const X0 = 30;
  const W = X0 * 2 + columns * SW;
  let y = cfg.show_title ? 75 : 32;
  const list = [];
  const rowInfo = rows.map((r) => {
    const labelH = r.label ? 22 : 0;
    const y0 = y + labelH;
    const nl = Math.max(0, ...r.mods.filter((m) => m.type !== 'meter' && m.type !== 'blank').map((m) => m._lines));
    const extra = nl === 0 ? 0 : 16 + (nl - 1) * 12;
    const mh = MH + extra;
    let slot = 0;
    r.mods.forEach((m) => {
      m.mh = mh; m.extra = extra;
      m.x = X0 + slot * SW + 2; m.w = m.slots * SW - 4; m.cx = m.x + m.w / 2; m.y0 = y0;
      m.idx = list.length; list.push(m);
      slot += m.slots;
    });
    const info = { label: r.label, y0, labelY: y0 - 7, mh };
    y = y0 + mh + (cfg.show_ducts ? 45 : 22);
    return info;
  });
  return { cfg, W, H: y + 5, X0, columns, rows: rowInfo, mods: list };
}

function buildSvg(L, uid) {
  const { cfg, W, H, X0 } = L;
  const T = THEMES[cfg.theme] || THEMES.dark;
  const F = 'font-family="Roboto,Helvetica,Arial,sans-serif"';
  const o = [];
  const a = (s) => o.push(s);
  const id = (n) => `${n}${uid}`;
  a(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent">`);
  a(`<defs>
<linearGradient id="${id('enc')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.encA}"/><stop offset="1" stop-color="${T.encB}"/></linearGradient>
<linearGradient id="${id('back')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.backA}"/><stop offset="1" stop-color="${T.backB}"/></linearGradient>
<linearGradient id="${id('mod')}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9ccd2"/><stop offset=".3" stop-color="#f4f5f7"/><stop offset=".7" stop-color="#e6e7ea"/><stop offset="1" stop-color="#b9bcc3"/></linearGradient>
<linearGradient id="${id('blank')}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2b2f36"/><stop offset=".4" stop-color="#3b4049"/><stop offset="1" stop-color="#262a30"/></linearGradient>
<linearGradient id="${id('rail')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7dbe2"/><stop offset=".5" stop-color="#8e95a0"/><stop offset="1" stop-color="#5d636c"/></linearGradient>
<linearGradient id="${id('duct')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.ductA}"/><stop offset="1" stop-color="${T.ductB}"/></linearGradient>
<linearGradient id="${id('term')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b919b"/><stop offset="1" stop-color="#5a5f68"/></linearGradient>
<linearGradient id="${id('lcd')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0d0f"/><stop offset="1" stop-color="#1a2024"/></linearGradient>
<linearGradient id="${id('knob')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7b818c"/><stop offset="1" stop-color="#2a2d33"/></linearGradient>
<linearGradient id="${id('fault')}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e63e00"/><stop offset=".3" stop-color="#ff6a3d"/><stop offset=".7" stop-color="#ff4500"/><stop offset="1" stop-color="#c93600"/></linearGradient>
</defs>`);
  a('<style>@keyframes epcpulse{0%,100%{opacity:1}50%{opacity:.5}}.blink{animation:epcpulse 1.1s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.blink{animation:none}}.rd{fill:#fff;fill-opacity:0;cursor:pointer}.rd:hover{fill-opacity:.14}</style>');
  a(`<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="16" fill="url(#${id('enc')})" stroke="${T.encStroke}" stroke-width="2"/>`);
  a(`<rect x="14" y="14" width="${W - 28}" height="${H - 28}" rx="10" fill="url(#${id('back')})" stroke="#000" stroke-opacity=".6" stroke-width="2"/>`);
  [[22, 22], [W - 22, 22], [22, H - 22], [W - 22, H - 22]].forEach(([sx, sy]) => {
    a(`<circle cx="${sx}" cy="${sy}" r="5" fill="${T.screw}"/><path d="M${sx - 3.5} ${sy}H${sx + 3.5}" stroke="#222" stroke-width="1.6"/>`);
  });
  if (cfg.show_title) {
    const tw = Math.max(200, String(cfg.title).length * 15 + 50);
    a(`<rect x="${W / 2 - tw / 2}" y="22" width="${tw}" height="30" rx="4" fill="${T.plate}" stroke="${T.plateStroke}"/>`);
    a(`<text x="${W / 2}" y="43" text-anchor="middle" ${F} font-size="15" font-weight="700" letter-spacing="4" fill="${T.plateText}">${esc(cfg.title)}</text>`);
    [60, W - 60].forEach((tx) => {
      a(`<path d="M${tx} 26 L${tx + 18} 56 L${tx - 18} 56 Z" fill="#ffc53d" stroke="#222" stroke-width="2" stroke-linejoin="round"/><path d="M${tx + 2} 33 L${tx - 4} 45 H${tx + 2} L${tx - 1} 53 L${tx + 8} 41 H${tx + 2} Z" fill="#222"/>`);
    });
  }
  // transparent clickable area over a reading of the LCD (opens the history of that sensor)
  const lcdReg = (key, ent, ya, ha, xa, xb) => {
    if (!ent) return;
    a(`<rect class="rd" data-k="${key}"${key === 'power' ? '' : ` data-e="${esc(ent)}"`} x="${xa}" y="${ya}" width="${xb - xa}" height="${ha}" rx="2"><title>${esc(ent)}</title></rect>`);
  };
  const term = (x, y, w) => {
    a(`<rect x="${x + 10}" y="${y}" width="${w - 20}" height="11" rx="2" fill="url(#${id('term')})" stroke="#333" stroke-width=".8"/>`);
    a(`<circle cx="${x + w / 2}" cy="${y + 5.5}" r="3.6" fill="#2a2d33"/><path d="M${x + w / 2 - 2.6} ${y + 5.5}H${x + w / 2 + 2.6}" stroke="#9aa0aa" stroke-width="1.2"/>`);
  };

  L.rows.forEach((ri) => {
    const y0 = ri.y0;
    if (ri.label) a(`<text x="${X0 + 4}" y="${ri.labelY}" ${F} font-size="11" font-weight="700" letter-spacing="3" fill="${T.label}">${esc(String(ri.label).toUpperCase())}</text>`);
    const ry = y0 + ri.mh / 2 - 9;
    a(`<rect x="${X0 - 6}" y="${ry}" width="${W - 2 * X0 + 12}" height="18" fill="url(#${id('rail')})" stroke="#333" stroke-width=".8"/>`);
    for (let sx = X0 + 10; sx < W - X0 - 10; sx += 24) a(`<rect x="${sx}" y="${ry + 6}" width="10" height="6" rx="3" fill="#15171b"/>`);
    if (cfg.show_ducts) {
      const dy = y0 + ri.mh + 10;
      a(`<rect x="${X0 - 6}" y="${dy}" width="${W - 2 * X0 + 12}" height="24" rx="3" fill="url(#${id('duct')})" stroke="#111"/>`);
      for (let sx = X0; sx < W - X0 - 4; sx += 9) a(`<rect x="${sx}" y="${dy + 4}" width="4" height="16" rx="1.5" fill="${T.rib}"/>`);
    }
  });

  L.mods.forEach((m) => {
    const { x, w, cx, y0 } = m;
    if (m.type === 'blank') {
      a(`<rect x="${x}" y="${y0}" width="${w}" height="${m.mh}" rx="5" fill="url(#${id('blank')})" stroke="#111" stroke-width="1.2"/>`);
      a(`<rect x="${x + 6}" y="${y0 + 6}" width="${w - 12}" height="${m.mh - 12}" rx="3" fill="none" stroke="#fff" stroke-opacity=".07"/>`);
      return;
    }
    const pw = w - 16;
    a(`<g data-i="${m.idx}">`);
    a(`<rect class="body" x="${x}" y="${y0}" width="${w}" height="${m.mh}" rx="5" fill="url(#${id('mod')})" stroke="#6b6f78" stroke-width="1.2"/>`);
    term(x, y0 + 5, w); term(x, y0 + m.mh - 16, w);
    a(`<g class="flt" style="display:none"><path d="M${x + 14} ${y0 + 19} l7 12 h-14 z" fill="#fff" stroke="#7a1d00" stroke-width="1" stroke-linejoin="round"/><text x="${x + 14}" y="${y0 + 29.5}" text-anchor="middle" ${F} font-size="8" font-weight="800" fill="#c93600">!</text></g>`);
    if (m._showSpec) {
      const spec = [`${m._V}V`, (m.type !== 'meter' ? `${m.poles}P` : '')].filter(Boolean).join(' · ');
      a(`<text x="${cx}" y="${y0 + 24}" text-anchor="middle" ${F} font-size="8" font-weight="600" fill="#666">${esc(spec)}</text>`);
    }
    if (cfg.show_ratings !== false && m._rating) {
      a(`<text x="${cx}" y="${y0 + 36}" text-anchor="middle" ${F} font-size="16" font-weight="800" fill="#1d2025">${esc(m._rating)}</text>`);
    }
    a(`<line x1="${x + 10}" y1="${y0 + 42}" x2="${x + w - 10}" y2="${y0 + 42}" stroke="#000" stroke-opacity=".2"/>`);

    if (m.type === 'meter') {
      const ly = y0 + 48, lh = 66;
      a(`<rect x="${x + 8}" y="${ly}" width="${pw}" height="${lh}" rx="3" fill="url(#${id('lcd')})" stroke="#000" stroke-width="1"/>`);
      a(`<text class="lcdt" data-tw="${pw - 10}" x="${cx}" y="${ly + 21}" text-anchor="middle" font-family="monospace" font-size="${w > 150 ? 20 : 15}" font-weight="700" fill="${COL.on}">--</text>`);
      a(`<text class="lcde" x="${cx}" y="${ly + 33}" text-anchor="middle" font-family="monospace" font-size="10" font-weight="700" fill="#9aa7a0"></text>`);
      a(`<text class="lcds" x="${cx}" y="${ly + 45}" text-anchor="middle" font-family="monospace" font-size="10" font-weight="700"><tspan class="lv"></tspan><tspan class="lc"></tspan></text>`);
      a(`<text class="lt" x="${cx}" y="${ly + 57}" text-anchor="middle" font-family="monospace" font-size="10" font-weight="700"><tspan class="ltt" fill="#ffb27f"></tspan><tspan class="ll"></tspan></text>`);
      a(`<rect x="${x + 14}" y="${ly + lh - 5}" width="${pw - 12}" height="3" rx="1.5" fill="#fff" fill-opacity=".12"/>`);
      a(`<rect class="lcdb" x="${x + 14}" y="${ly + lh - 5}" width="0" height="3" rx="1.5" fill="${COL.on}" data-maxw="${pw - 12}"/>`);
      if ((m.sensor_tap || cfg.sensor_tap || 'more-info') !== 'none') {
        const X1 = x + 8, X2 = x + 8 + pw, both = (u, v) => !!(u && v);
        lcdReg('power', m.power || m.fault_sensor || m.current_sensor || m.voltage_sensor, ly, 24, X1, X2);
        lcdReg('energy', m.energy, ly + 24, 12, X1, X2);
        lcdReg('volt', m.voltage_sensor, ly + 36, 12, X1, both(m.voltage_sensor, m.current_sensor) ? cx : X2);
        lcdReg('curr', m.current_sensor, ly + 36, 12, both(m.voltage_sensor, m.current_sensor) ? cx : X1, X2);
        lcdReg('temp', m.temp_sensor, ly + 48, 12, X1, both(m.temp_sensor, m.leak_sensor) ? cx : X2);
        lcdReg('leak', m.leak_sensor, ly + 48, 12, both(m.temp_sensor, m.leak_sensor) ? cx : X1, X2);
      }
    } else {
      const rcdStyle = (m.type === 'rcd' || m.type === 'rcbo') && w >= 150;
      const n = m.type === 'breaker' ? Math.max(1, Math.min(m.poles, Math.floor(w / 44))) : 1;
      const pitch = w / n;
      const sy = y0 + 44;
      const kf = m.handle_color ? esc(m.handle_color) : (m.type === 'main' ? '#e8a33d' : `url(#${id('knob')})`);
      let shift = 0;
      if (rcdStyle) {
        a(`<rect x="${cx + 34}" y="${y0 + 62}" width="34" height="22" rx="5" fill="#e8a33d" stroke="#8a5a10"/>`);
        a(`<text x="${cx + 51}" y="${y0 + 77}" text-anchor="middle" ${F} font-size="10" font-weight="800" fill="#222">TEST</text>`);
        a(`<text x="${cx - 64}" y="${y0 + 72}" ${F} font-size="9" font-weight="700" fill="#555">I = ON</text>`);
        a(`<text x="${cx - 64}" y="${y0 + 84}" ${F} font-size="9" font-weight="700" fill="#555">O = OFF</text>`);
        shift = -8;
      }
      for (let k = 0; k < n; k++) {
        const lx = (n === 1 ? cx : x + pitch * (k + 0.5)) + shift;
        a(`<rect x="${lx - 18}" y="${sy}" width="36" height="66" rx="6" fill="#0f1114" stroke="#000" stroke-width="1.5"/>`);
        a(`<rect x="${lx - 16}" y="${sy + 2}" width="32" height="62" rx="5" fill="none" stroke="#fff" stroke-opacity=".08"/>`);
        a(`<g class="knob" style="transform:translateY(14px);transition:transform .25s ease">`);
        if (k < n - 1) a(`<rect x="${lx + 14}" y="${sy + 14}" width="${pitch - 28}" height="8" fill="#2a2d33" stroke="#000" stroke-width=".8"/>`);
        a(`<rect x="${lx - 14}" y="${sy + 4}" width="28" height="30" rx="4" fill="${kf}" stroke="#000" stroke-width="1"/>`);
        a(`<line x1="${lx - 10}" y1="${sy + 11}" x2="${lx + 10}" y2="${sy + 11}" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>`);
        a(`<circle class="ledg" cx="${lx}" cy="${sy + 23}" r="9" fill="${COL.na}" fill-opacity=".25"/><circle class="led" cx="${lx}" cy="${sy + 23}" r="5" fill="${COL.na}"/>`);
        a(`</g>`);
      }
      if (cfg.show_lcd !== false) {
        const ly = y0 + 159, lh = 22 + m.extra;
        // continutul (putere + bara + senzori) se centreaza vertical in LCD, in functie de cate randuri are modulul
        const own = m._lines === 0 ? 0 : 16 + (m._lines - 1) * 12;
        const dy = (m.extra - own) / 2;
        a(`<rect x="${x + 8}" y="${ly}" width="${pw}" height="${lh}" rx="3" fill="url(#${id('lcd')})" stroke="#000" stroke-width="1"/>`);
        a(`<text class="lcdt" data-tw="${pw - 10}" x="${cx}" y="${ly + 14 + dy}" text-anchor="middle" font-family="monospace" font-size="${w > 150 ? 15 : 13}" font-weight="700" fill="${COL.on}">--</text>`);
        a(`<rect x="${x + 14}" y="${ly + 17.5 + dy}" width="${pw - 12}" height="2.5" rx="1" fill="#fff" fill-opacity=".12"/>`);
        a(`<rect class="lcdb" x="${x + 14}" y="${ly + 17.5 + dy}" width="0" height="2.5" rx="1" fill="${COL.on}" data-maxw="${pw - 12}"/>`);
        if (m._hasVA) a(`<text class="lcds" x="${cx}" y="${ly + 32 + dy}" text-anchor="middle" font-family="monospace" font-size="10" font-weight="700"><tspan class="lv"></tspan><tspan class="lc"></tspan></text>`);
        if (m._hasTL) a(`<text class="lt" x="${cx}" y="${ly + (m._hasVA ? 44 : 32) + dy}" text-anchor="middle" font-family="monospace" font-size="10" font-weight="700"><tspan class="ltt" fill="#ffb27f"></tspan><tspan class="ll"></tspan></text>`);
        if ((m.sensor_tap || cfg.sensor_tap || 'more-info') !== 'none') {
          const X1 = x + 8, X2 = x + 8 + pw;
          const ph = (m._hasVA || m._hasTL) ? 20 + dy : lh;     // power area: the whole LCD when there are no extra lines
          lcdReg('power', m.power || m.fault_sensor || m.current_sensor || m.voltage_sensor, ly, ph, X1, X2);
          if (m._hasVA) {
            const both = m.voltage_sensor && m.current_sensor, yv = ly + 22 + dy;
            lcdReg('volt', m.voltage_sensor, yv, 12, X1, both ? cx : X2);
            lcdReg('curr', m.current_sensor, yv, 12, both ? cx : X1, X2);
          }
          if (m._hasTL) {
            const both = m.temp_sensor && m.leak_sensor, yt = ly + (m._hasVA ? 35 : 23) + dy;
            lcdReg('temp', m.temp_sensor, yt, 12, X1, both ? cx : X2);
            lcdReg('leak', m.leak_sensor, yt, 12, both ? cx : X1, X2);
          }
        }
      }
    }
    const mc = Math.floor(pw / (12 * 0.58));
    const lines = wrapName(m.name, mc);
    const fs = lines.length >= 3 ? 10 : (lines.length === 2 ? 12 : 13);
    a(`<rect x="${x + 8}" y="${y0 + 118}" width="${pw}" height="36" rx="2" fill="#fff" stroke="#999" stroke-width=".8"/>`);
    const th = lines.length * fs * 1.15, c = y0 + 136;
    lines.forEach((ln, k) => {
      a(`<text x="${cx}" y="${c - th / 2 + fs * 0.85 + k * fs * 1.15}" text-anchor="middle" ${F} font-size="${fs}" font-weight="${k === 0 ? 700 : 600}" fill="#16181c">${esc(ln)}</text>`);
    });
    a(`<rect class="hit" x="${x}" y="${y0 + 44}" width="${w}" height="112" fill="#000" fill-opacity="0" style="cursor:${m.entity ? 'pointer' : 'default'};touch-action:manipulation"><title class="tip"></title></rect>`);
    a(`</g>`);
  });
  a('</svg>');
  return o.join('\n');
}

/* ---------- fereastra de confirmare ---------- */
function confirmDialog(o) {
  return new Promise((resolve) => {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    const col = o.turnOn ? COL.on : COL.off;
    const ky = 7 + (o.turnOn ? 4 : 32);
    root.innerHTML = `
<style>
*{box-sizing:border-box}
.ov{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);animation:f .15s ease}
.dlg{width:min(340px,calc(100vw - 32px));background:var(--card-background-color,#1c1c1c);color:var(--primary-text-color,#fff);border-radius:var(--ha-card-border-radius,16px);box-shadow:0 12px 40px rgba(0,0,0,.5);padding:22px 20px 16px;text-align:center;font-family:var(--paper-font-body1_-_font-family,Roboto,Arial,sans-serif);animation:p .18s ease}
svg{display:block;margin:0 auto 10px}
h2{margin:0 0 8px;font-size:18px;font-weight:600}
.nm{font-size:15px;font-weight:600;word-break:break-word}
.sub{font-size:13px;color:var(--secondary-text-color,#aaa);margin-top:4px}
.warn{margin-top:12px;font-size:12.5px;line-height:1.35;color:#ffb74d;background:rgba(255,183,77,.12);border-radius:8px;padding:8px 10px}
.btns{display:flex;gap:10px;margin-top:18px}
button{flex:1;padding:11px 8px;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer;border:1px solid var(--divider-color,#555);background:transparent;color:var(--primary-text-color,#fff);font-family:inherit}
button:hover{filter:brightness(1.15)}
button.ok{background:${col};border-color:${col};color:${o.turnOn ? '#06210f' : '#fff'}}
button:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}
@keyframes f{from{opacity:0}}
@keyframes p{from{opacity:0;transform:scale(.92) translateY(8px)}}
</style>
<div class="ov"><div class="dlg" role="dialog" aria-modal="true">
<svg width="56" height="80" viewBox="0 0 56 80">
<rect x="0.5" y="0.5" width="55" height="79" rx="7" fill="#e9eaee" stroke="#9aa0aa"/>
<rect x="10" y="7" width="36" height="66" rx="6" fill="#0f1114"/>
<rect x="14" y="${ky}" width="28" height="30" rx="4" fill="#5b616c" stroke="#000"/>
<circle cx="28" cy="${ky + 19}" r="9" fill="${col}" fill-opacity=".25"/><circle cx="28" cy="${ky + 19}" r="5" fill="${col}"/>
</svg>
<h2>${esc(o.title)}</h2>
<div class="nm">${esc(o.name)}</div>
${o.info ? `<div class="sub">${esc(o.info)}</div>` : ''}
${o.warn ? `<div class="warn">${esc(o.warn)}</div>` : ''}
<div class="btns"><button class="cancel">${esc(o.cancelText)}</button><button class="ok">${esc(o.okText)}</button></div>
</div></div>`;
    const done = (v) => { document.removeEventListener('keydown', onKey, true); host.remove(); resolve(v); };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); done(false); } };
    root.querySelector('.cancel').addEventListener('click', () => done(false));
    root.querySelector('.ok').addEventListener('click', () => done(true));
    root.querySelector('.ov').addEventListener('click', (e) => { if (e.target === e.currentTarget) done(false); });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(host);
    setTimeout(() => { const b = root.querySelector('.cancel'); if (b) b.focus(); }, 30);
  });
}

/* ===================================================================== */
/*  CARDUL                                                                */
/* ===================================================================== */
class ElectricalPanelCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._uid = Math.random().toString(36).slice(2, 7);
  }

  setConfig(config) {
    if (!config || !Array.isArray(config.rows)) {
      throw new Error(tr(pickLang(null, null), 'err.rows'));
    }
    this._config = config;
    this._lang = pickLang(config, this._hass);
    this._L = layout(config, this._lang);
    this._build();
  }

  set hass(hass) {
    this._hass = hass;
    const l = pickLang(this._config, hass);
    if (l !== this._lang) {
      this._lang = l;
      if (this._config && this._config.title === undefined) { this._L = layout(this._config, l); this._build(); }
    }
    this._update();
  }
  getCardSize() { return Math.max(4, Math.round(this._L.H / 50)); }

  static getConfigElement() { return document.createElement('electrical-panel-card-editor'); }
  static getStubConfig() {
    const l = pickLang(null, null);
    return {
      rows: [{
        label: tr(l, 'stub.row'),
        modules: [
          { model: 'rcd2', name: tr(l, 'stub.rcd'), amps: 40, sensitivity: 30, voltage: 230 },
          { model: 'mcb1', name: tr(l, 'stub.sockets'), curve: 'C', amps: 16, voltage: 230 },
          { model: 'mcb1', name: tr(l, 'stub.lights'), curve: 'B', amps: 10, voltage: 230 },
        ],
      }],
    };
  }

  _build() {
    const L = this._L;
    this.shadowRoot.innerHTML = `<ha-card><div>${buildSvg(L, this._uid)}</div></ha-card>`;
    this._refs = {};
    L.mods.forEach((m) => {
      if (m.type === 'blank') return;
      const g = this.shadowRoot.querySelector(`[data-i="${m.idx}"]`);
      if (!g) return;
      this._refs[m.idx] = {
        m, knobs: [...g.querySelectorAll('.knob')], leds: [...g.querySelectorAll('.led')], ledgs: [...g.querySelectorAll('.ledg')],
        lcdt: g.querySelector('.lcdt'), lcde: g.querySelector('.lcde'), lcdb: g.querySelector('.lcdb'),
        lv: g.querySelector('.lv'), lc: g.querySelector('.lc'), lt: g.querySelector('.lt'), ltt: g.querySelector('.ltt'), ll: g.querySelector('.ll'),
        body: g.querySelector('.body'), flt: g.querySelector('.flt'), tip: g.querySelector('.tip'), sig: null,
      };
      const hit = g.querySelector('.hit');
      let timer = null, fired = false;
      const clear = () => { if (timer) { clearTimeout(timer); timer = null; } };
      hit.addEventListener('pointerdown', () => { fired = false; clear(); timer = setTimeout(() => { fired = true; this._act(m, true); }, 500); });
      hit.addEventListener('pointerup', () => { clear(); if (!fired) this._act(m, false); });
      hit.addEventListener('pointerleave', clear);
      hit.addEventListener('pointercancel', clear);
      hit.addEventListener('contextmenu', (e) => e.preventDefault());
      g.querySelectorAll('.rd').forEach((rd) => {
        rd.addEventListener('click', (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); this._openSensor(m, rd.getAttribute('data-k')); });
      });
    });
    if (this._hass) this._update();
  }

  /** The entity a reading belongs to. While a fault is shown on the LCD, the power area belongs to the fault sensor. */
  _sensorTarget(m, key) {
    if (key === 'power') {
      const fs = m.fault_sensor && this._hass && this._hass.states[m.fault_sensor];
      if (fs && this._faultInfo(fs, m).active && this._L.cfg.fault_text !== false) return m.fault_sensor;
      return m.power || m.current_sensor || m.voltage_sensor || m.fault_sensor || '';
    }
    return { volt: m.voltage_sensor, curr: m.current_sensor, temp: m.temp_sensor, leak: m.leak_sensor, energy: m.energy }[key] || '';
  }

  /** Tap on a reading: the details dialog of that sensor (it shows the history graph), or the History page. */
  _openSensor(m, key) {
    const id = this._sensorTarget(m, key);
    const mode = m.sensor_tap || this._config.sensor_tap || 'more-info';
    if (!id || !this._hass || mode === 'none') return;
    if (mode === 'history') {
      history.pushState(null, '', `/history?entity_id=${encodeURIComponent(id)}`);
      window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
      return;
    }
    const ev = new Event('hass-more-info', { bubbles: true, composed: true });
    ev.detail = { entityId: id };
    this.dispatchEvent(ev);
  }

  async _act(m, hold) {
    if (!m.entity || !this._hass) return;
    if (hold || this._config.readonly || m.tap_action === 'more-info') {
      const ev = new Event('hass-more-info', { bubbles: true, composed: true });
      ev.detail = { entityId: m.entity };
      this.dispatchEvent(ev);
      return;
    }
    if (m.tap_action === 'none') return;
    const st = this._hass.states[m.entity];
    const isOn = !!st && st.state === 'on';
    const ask = (m.confirm !== undefined && m.confirm !== '' && m.confirm !== null) ? !!m.confirm : !!this._config.confirm;
    if (ask || (isOn && m.confirm_off)) {
      if (this._dlg) return;
      const w = m.power ? this._num(m.power) : null;
      this._dlg = true;
      const ok = await confirmDialog({
        title: tr(this._lang, isOn ? 'dlg.off.title' : 'dlg.on.title'),
        name: m.name || m.entity,
        info: isOn && w !== null ? tr(this._lang, 'dlg.current', { v: w >= 1000 ? (w / 1000).toFixed(2) + ' kW' : Math.round(w) + ' W' }) : '',
        warn: isOn && ['rcd', 'rcbo', 'main'].includes(m.type) ? tr(this._lang, 'dlg.warn') : '',
        turnOn: !isOn,
        okText: tr(this._lang, isOn ? 'dlg.off' : 'dlg.on'),
        cancelText: tr(this._lang, 'dlg.cancel'),
      });
      this._dlg = false;
      if (!ok) return;
    }
    this._hass.callService('homeassistant', 'toggle', { entity_id: m.entity });
  }

  /** Evaluates the fault sensor: { active, text, raw }.
   *  binary_sensor / input_boolean / switch: active on `on`/`true`/... ; sensor / text / select: active for any value that is not "ok"
   *  (empty, none, normal, ok, off, false, 0...). Overridable with `fault_state` (exact match) or `fault_ok` (list of "no fault" states). */
  _faultInfo(s, m) {
    if (!s) return { active: false };
    const raw = String(s.state);
    const st = raw.trim().toLowerCase();
    if (st === 'unavailable' || st === 'unknown') return { active: false };
    const binary = FAULT_BINARY.includes(String(m.fault_sensor).split('.')[0]);
    let active;
    if (m.fault_state !== undefined && m.fault_state !== null && m.fault_state !== '') active = st === String(m.fault_state).toLowerCase();
    else if (m.fault_ok !== undefined && m.fault_ok !== null && m.fault_ok !== '') {
      const ok = (Array.isArray(m.fault_ok) ? m.fault_ok : String(m.fault_ok).split(',')).map((x) => String(x).trim().toLowerCase());
      active = !ok.includes(st);
    } else active = binary ? FAULT_ON.includes(st) : !FAULT_OK.includes(st);
    if (!active) return { active: false };
    let codes = binary ? '' : raw;
    if (m.fault_attribute) {
      const av = s.attributes ? s.attributes[m.fault_attribute] : undefined;
      if (av !== undefined && av !== null) codes = Array.isArray(av) ? av.join(',') : String(av);
    }
    const parts = String(codes).split(/[,;|]/).map((x) => x.trim()).filter((x) => x && !FAULT_OK.includes(x.toLowerCase()));
    const text = parts.length ? parts.map((p) => faultLabel(p, this._lang, m.fault_map)).join(' · ') : tr(this._lang, 'fault.generic');
    return { active: true, text, raw: parts.join(', ') };
  }

  /** Leakage current in mA (accepts A, mA, µA sensors; unit-less values are taken as mA). */
  _leakMa(entityId) {
    const s = entityId && this._hass.states[entityId];
    if (!s) return null;
    const v = parseFloat(s.state);
    if (isNaN(v)) return null;
    const u = String(s.attributes.unit_of_measurement || 'mA');
    if (u === 'A') return v * 1000;
    if (u === 'µA' || u === 'μA' || u === 'uA') return v / 1000;
    return v;
  }

  _scaled(entityId, base) {
    const s = entityId && this._hass.states[entityId];
    if (!s) return null;
    let v = parseFloat(s.state);
    if (isNaN(v)) return null;
    const u = s.attributes.unit_of_measurement;
    if (u === 'm' + base) v /= 1000; else if (u === 'k' + base) v *= 1000;
    return v;
  }

  _num(entityId) {
    const s = entityId && this._hass.states[entityId];
    if (!s) return null;
    let v = parseFloat(s.state);
    if (isNaN(v)) return null;
    const u = s.attributes.unit_of_measurement;
    if (u === 'kW') v *= 1000; else if (u === 'mW') v /= 1000;
    return v;
  }

  _update() {
    if (!this._hass || !this._refs) return;
    const H = this._hass, cfg = this._L.cfg;
    Object.values(this._refs).forEach((r) => {
      const m = r.m;
      const es = m.entity ? H.states[m.entity] : null;
      const ps = m.power ? H.states[m.power] : null;
      const xs = m.energy ? H.states[m.energy] : null;
      const vss = m.voltage_sensor ? H.states[m.voltage_sensor] : null;
      const css = m.current_sensor ? H.states[m.current_sensor] : null;
      const tss = m.temp_sensor ? H.states[m.temp_sensor] : null;
      const fss = m.fault_sensor ? H.states[m.fault_sensor] : null;
      const lss = m.leak_sensor ? H.states[m.leak_sensor] : null;
      const sig = `${es ? es.state : '-'}|${ps ? ps.state : '-'}|${xs ? xs.state : '-'}|${vss ? vss.state : '-'}|${css ? css.state : '-'}|${tss ? tss.state : '-'}|${fss ? fss.state : '-'}|${lss ? lss.state : '-'}`;
      if (sig === r.sig) return;
      r.sig = sig;
      const fi = this._faultInfo(fss, m);
      const fault = fi.active;
      if (r.tip) r.tip.textContent = fault ? `${m.name || ''}: ${fi.text}${fi.raw ? ' (' + fi.raw + ')' : ''}` : (m.name || '');
      if (r.body) r.body.setAttribute('fill', `url(#${fault ? 'fault' : 'mod'}${this._uid})`);
      if (r.flt) r.flt.style.display = fault ? '' : 'none';
      const blink = fault && ((m.fault_blink !== undefined && m.fault_blink !== '' && m.fault_blink !== null) ? !!m.fault_blink : !!cfg.fault_blink);
      if (r.body) r.body.classList.toggle('blink', blink);
      if (r.flt) r.flt.classList.toggle('blink', blink);
      const state = !m.entity ? 'on' : (!es || es.state === 'unavailable' || es.state === 'unknown') ? 'na' : es.state === 'on' ? 'on' : 'off';
      const c0 = COL[state];
      r.knobs.forEach((k) => { k.style.transform = `translateY(${state === 'on' ? 0 : state === 'off' ? 28 : 14}px)`; });
      r.leds.forEach((l) => l.setAttribute('fill', c0));
      r.ledgs.forEach((l) => l.setAttribute('fill', c0));
      if (r.lcdt) {
        const isMeter = m.type === 'meter';
        const offLike = state === 'off' && !isMeter;
        let txt, col = COL.on, pct = 0;
        const vVal = this._scaled(m.voltage_sensor, 'V'), iVal = this._scaled(m.current_sensor, 'A');
        const derived = !m.power && vVal !== null && iVal !== null && m.poles < 3;
        const w = derived ? vVal * iVal : (m.power ? this._num(m.power) : null);
        const hasP = !!m.power || derived;
        if (state === 'na' && !isMeter) { txt = 'N/A'; col = COL.na; }
        else if (hasP) {
          if (w === null) { txt = 'N/A'; col = COL.na; }
          else {
            const mode = m.display || cfg.display || 'power';
            if (offLike) txt = 'OFF';
            else if (mode === 'current') { const i = iVal !== null ? iVal : w / (m._V * m._k); txt = `${i.toFixed(i < 10 ? 1 : 0)} A`; }
            else txt = w >= 1000 ? `${(w / 1000).toFixed(2)} kW` : `${Math.round(w)} W`;
            col = offLike ? COL.off : (w >= m._red ? COL.bad : w >= m._yel ? COL.warn : COL.on);
            pct = offLike ? 0 : Math.max(0, Math.min(1, w / m._max));
          }
        } else { txt = state === 'on' ? 'ON' : state === 'off' ? 'OFF' : 'N/A'; col = COL[state]; }
        if (fault && fi.text && cfg.fault_text !== false) { txt = fi.text.toUpperCase(); col = '#ff5a1f'; }
        const fsz = parseFloat(r.lcdt.getAttribute('font-size')) || 13, tw = parseFloat(r.lcdt.getAttribute('data-tw')) || 80;
        if (txt.length * fsz * 0.62 > tw) { r.lcdt.setAttribute('textLength', tw); r.lcdt.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
        else { r.lcdt.removeAttribute('textLength'); r.lcdt.removeAttribute('lengthAdjust'); }
        r.lcdt.textContent = txt; r.lcdt.setAttribute('fill', col);
        if (r.lcdb) { r.lcdb.setAttribute('width', (pct * parseFloat(r.lcdb.dataset.maxw)).toFixed(1)); r.lcdb.setAttribute('fill', col); }
      }
      if (r.lv && r.lc) {
        const vVal = this._scaled(m.voltage_sensor, 'V'), iVal = this._scaled(m.current_sensor, 'A');
        let vc = '#7fd4ff';
        if (vVal !== null) { const d = Math.abs(vVal - m._V) / m._V; vc = d > 0.15 ? COL.bad : d > 0.10 ? COL.warn : vc; }
        let ic = '#8dffaa';
        if (iVal !== null && m._amps) ic = iVal >= m._amps ? COL.bad : iVal >= 0.8 * m._amps ? COL.warn : ic;
        r.lv.textContent = vVal !== null ? `${vVal.toFixed(vVal >= 100 ? 0 : 1)}V` : '';
        r.lv.setAttribute('fill', vc);
        r.lc.textContent = iVal !== null ? `${iVal.toFixed(iVal >= 100 ? 0 : 1)}A` : '';
        r.lc.setAttribute('fill', ic);
        r.lc.setAttribute('dx', vVal !== null && iVal !== null ? 8 : 0);
      }
      if (r.ltt && r.ll) {
        const tv = tss ? parseFloat(tss.state) : NaN;
        if (isNaN(tv)) r.ltt.textContent = '';
        else {
          const u = tss.attributes.unit_of_measurement || '°C';
          const tc = u === '°F' ? (tv - 32) / 1.8 : u === 'K' ? tv - 273.15 : tv;
          const ty = parseFloat(m.temp_yellow) || 60, tr = parseFloat(m.temp_red) || 80;
          r.ltt.textContent = `${tv.toFixed(1)}${u}`;
          r.ltt.setAttribute('fill', tc >= tr ? COL.bad : tc >= ty ? COL.warn : '#ffb27f');
        }
        const lv = this._leakMa(m.leak_sensor);
        if (lv === null) r.ll.textContent = '';
        else {
          r.ll.textContent = `${lv.toFixed(lv < 10 ? 1 : 0)}mA`;
          r.ll.setAttribute('fill', lv >= m._lred ? COL.bad : lv >= m._lyel ? COL.warn : '#c9a0ff');
        }
        r.ll.setAttribute('dx', r.ltt.textContent && r.ll.textContent ? 8 : 0);
      }
      if (r.lcde) {
        r.lcde.textContent = xs && !isNaN(parseFloat(xs.state)) ? `${parseFloat(xs.state).toFixed(1)} ${xs.attributes.unit_of_measurement || 'kWh'}` : '';
      }
    });
  }
}

/* ===================================================================== */
/*  EDITORUL VIZUAL                                                       */
/* ===================================================================== */
function el(tag, o, ...kids) {
  o = o || {};
  const n = document.createElement(tag);
  if (o.class) n.className = o.class;
  if (o.text !== undefined) n.textContent = o.text;
  if (o.style) n.setAttribute('style', o.style);
  Object.entries(o.attrs || {}).forEach(([k, v]) => n.setAttribute(k, v));
  Object.entries(o.props || {}).forEach(([k, v]) => { n[k] = v; });
  Object.entries(o.on || {}).forEach(([k, f]) => n.addEventListener(k, f));
  kids.flat().forEach((c) => { if (c !== null && c !== undefined) n.append(c); });
  return n;
}

const EDITOR_CSS = `
:host{display:block;color:var(--primary-text-color)}
*{box-sizing:border-box}
.sec{border:1px solid var(--divider-color);border-radius:10px;margin:0 0 12px;overflow:hidden}
.sec>h3{margin:0;padding:12px 14px;font-size:14px;font-weight:600;cursor:pointer;display:flex;justify-content:space-between;background:var(--secondary-background-color)}
.sec .body{padding:12px 14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-bottom:10px}
label.f{display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--secondary-text-color)}
label.c{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--primary-text-color)}
input[type=text],input[type=number],select{padding:8px;border:1px solid var(--divider-color);border-radius:6px;background:var(--card-background-color);color:var(--primary-text-color);font-size:14px;width:100%}
textarea{padding:8px;border:1px solid var(--divider-color);border-radius:6px;background:var(--card-background-color);color:var(--primary-text-color);font-size:13px;width:100%;font-family:monospace;resize:vertical}
input.dev{margin-top:3px}
.devrow{margin:0 0 10px}
.multi{margin-bottom:10px}
.multi .lbl{font-size:12px;color:var(--secondary-text-color)}
.multi input[type=text]{margin:4px 0}
.multilist{max-height:150px;overflow:auto;border:1px solid var(--divider-color);border-radius:6px;padding:6px}
.multilist label.c{padding:2px 0}
details summary{cursor:pointer;font-size:12px;margin:6px 0}
input[type=color]{width:100%;height:36px;border:1px solid var(--divider-color);border-radius:6px;background:var(--card-background-color);padding:2px}
button{padding:7px 11px;border:1px solid var(--divider-color);border-radius:6px;background:var(--card-background-color);color:var(--primary-text-color);cursor:pointer;font-size:13px}
button:hover{border-color:var(--primary-color)}
button.p{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:var(--primary-color)}
button.d{color:var(--error-color,#db4437)}
.bar{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:8px 0}
.bar .sp{flex:1}
.strip{display:grid;gap:4px;margin:10px 0;padding:8px;background:#23262c;border-radius:8px}
.strip{min-height:70px}
.chip{cursor:grab;user-select:none;-webkit-user-select:none;min-width:0;height:54px;padding:4px;border:2px solid transparent;border-radius:5px;background:#e3e5e9;color:#1d2025;font-size:11px;line-height:1.1;overflow:hidden;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}
.chip small{font-size:10px;opacity:.7}
.chip.t-rcd,.chip.t-rcbo{background:#cfd6e4}.chip.t-main{background:#f0cf94}.chip.t-meter{background:#bfe3c9}.chip.t-blank{background:#3a3f48;color:#aaa}
.chip.dragging{opacity:.35}
.chip.drop-before{box-shadow:inset 5px 0 0 var(--primary-color)}
.chip.drop-after{box-shadow:inset -5px 0 0 var(--primary-color)}
.strip.drop-end{outline:2px dashed var(--primary-color);outline-offset:-2px}
.chip.sel{border-color:var(--primary-color);box-shadow:0 0 0 2px var(--primary-color)}
.mf{border:1px dashed var(--divider-color);border-radius:8px;padding:12px;margin-top:8px}
.hint{font-size:12px;color:var(--secondary-text-color);margin:2px 0 10px;white-space:pre-line}
.rowbox{border:1px solid var(--divider-color);border-radius:10px;padding:12px;margin-bottom:12px}
.ent{min-width:0}
.ent input{margin-top:3px}
`;

class ElectricalPanelCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._sel = { r: 0, m: 0 };
    this._genOpen = true;
    this._addModel = 'mcb1';
    this._chips = {};
    this._lang = 'en';
  }

  _t(k, v) { return tr(this._lang, k, v); }

  setConfig(cfg) {
    const s = JSON.stringify(cfg || {});
    if (s === this._json) return;
    this._json = s;
    this._config = JSON.parse(s);
    this._lang = pickLang(this._config, this._hass);
    this._normalize();
    this._render();
  }

  set hass(h) {
    const first = !this._hass;
    this._hass = h;
    const l = pickLang(this._config, h);
    if (this._config && l !== this._lang) { this._lang = l; this._render(); }
    this.shadowRoot.querySelectorAll('ha-entity-picker').forEach((p) => { p.hass = h; });
    if (first) this._ensurePickers();
  }

  async _ensurePickers() {
    try {
      if (customElements.get('ha-entity-picker')) return;
      const helpers = await window.loadCardHelpers();
      const c = await helpers.createCardElement({ type: 'entities', entities: [] });
      if (c && c.constructor && c.constructor.getConfigElement) await c.constructor.getConfigElement();
      await customElements.whenDefined('ha-entity-picker');
      this._render();
    } catch (e) { /* ramane campul simplu cu lista de sugestii */ }
  }

  _normalize() {
    const c = this._config;
    c.rows = (c.rows || []).map((r) => (Array.isArray(r) ? { modules: r } : r));
    c.rows.forEach((r) => { r.modules = r.modules || []; });
    if (!c.rows.length) c.rows.push({ label: '', modules: [] });
    if (this._sel.r >= c.rows.length) this._sel = { r: 0, m: 0 };
  }

  _clean() {
    const c = JSON.parse(JSON.stringify(this._config));
    c.type = c.type || 'custom:electrical-panel-card';
    ['columns', 'max'].forEach((k) => { if (c[k] === '' || c[k] === null || Number.isNaN(c[k])) delete c[k]; });
    if (c.notify) {
      Object.keys(c.notify).forEach((k) => { const v = c.notify[k]; if (v === '' || (Array.isArray(v) && !v.length)) delete c.notify[k]; });
      if (!Object.keys(c.notify).length) delete c.notify;
    }
    c.rows = c.rows.map((r) => {
      const row = { modules: r.modules.map((m) => {
        const x = {};
        Object.entries(m).forEach(([k, v]) => { if (v !== '' && v !== null && v !== undefined && !(typeof v === 'number' && Number.isNaN(v))) x[k] = v; });
        return x;
      }) };
      if (r.label) row.label = r.label;
      return row;
    });
    return c;
  }

  _emit() {
    const cfg = this._clean();
    this._json = JSON.stringify(cfg);
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: cfg }, bubbles: true, composed: true }));
  }

  /* ---------- campuri ---------- */
  _text(label, value, cb, o = {}) {
    const inp = el('input', { attrs: { type: o.number ? 'number' : 'text', placeholder: o.placeholder || '', ...(o.list ? { list: o.list } : {}), ...(o.step ? { step: o.step } : {}), ...(o.min !== undefined ? { min: o.min } : {}) } });
    inp.value = value === undefined || value === null ? '' : value;
    inp.addEventListener('input', () => {
      if (o.number) cb(inp.value === '' ? '' : parseFloat(inp.value)); else cb(inp.value);
      this._emit();
    });
    const f = el('label', { class: 'f' }, el('span', { text: label }), inp);
    f._input = inp;
    return f;
  }

  _map(label, value, cb) {
    const ta = el('textarea', { attrs: { rows: 3, placeholder: 'short_circuit_alarm = Short circuit\n4 = Overload' } });
    ta.value = Object.entries(value || {}).map(([k, v]) => `${k} = ${v}`).join('\n');
    ta.addEventListener('input', () => {
      const o = {};
      ta.value.split('\n').forEach((ln) => {
        const i = ln.indexOf('=');
        if (i > 0) { const k = ln.slice(0, i).trim(), v = ln.slice(i + 1).trim(); if (k && v) o[k] = v; }
      });
      cb(Object.keys(o).length ? o : undefined);
      this._emit();
    });
    const f = el('label', { class: 'f' }, el('span', { text: label }), ta);
    f.style.gridColumn = '1 / -1';
    return f;
  }

  _select(label, opts, value, cb) {
    const s = el('select', {}, opts.map((o) => el('option', { text: o.t, attrs: { value: o.v } })));
    s.value = value === undefined || value === null ? '' : String(value);
    s.addEventListener('change', () => cb(s.value));
    return el('label', { class: 'f' }, el('span', { text: label }), s);
  }

  _check(label, value, cb) {
    const i = el('input', { attrs: { type: 'checkbox' } });
    i.checked = !!value;
    i.addEventListener('change', () => { cb(i.checked); this._emit(); });
    return el('label', { class: 'c' }, i, el('span', { text: label }));
  }

  _entity(label, value, domains, cb) {
    const wrap = el('div', { class: 'ent' });
    if (customElements.get('ha-entity-picker')) {
      const p = document.createElement('ha-entity-picker');
      p.hass = this._hass; p.label = label; p.value = value || ''; p.allowCustomEntity = true;
      if (domains) p.includeDomains = domains;
      p.addEventListener('value-changed', (e) => { e.stopPropagation(); cb(e.detail.value || ''); this._emit(); });
      wrap.append(p);
    } else {
      const id = 'dl' + Math.random().toString(36).slice(2, 7);
      const inp = el('input', { attrs: { type: 'text', placeholder: this._t('ed.eg') + ' ' + (domains ? domains[0] : 'sensor') + '.name', list: id } });
      inp.value = value || '';
      const dl = el('datalist', { attrs: { id } });
      if (this._hass) Object.keys(this._hass.states).filter((k) => !domains || domains.includes(k.split('.')[0])).slice(0, 4000).forEach((k) => dl.append(el('option', { attrs: { value: k } })));
      inp.addEventListener('change', () => { cb(inp.value.trim()); this._emit(); });
      wrap.append(el('label', { class: 'f' }, el('span', { text: label }), inp), dl);
    }
    return wrap;
  }

  /* ---------- randare ---------- */
  _render() {
    const root = this.shadowRoot;
    root.innerHTML = '';
    this._chips = {};
    root.append(el('style', { text: EDITOR_CSS }));
    root.append(this._general());
    root.append(this._notifySection());
    root.append(el('div', { class: 'hint', text: this._t('ed.drag_hint') }));
    this._config.rows.forEach((row, ri) => root.append(this._rowBox(row, ri)));
    root.append(el('div', { class: 'hint', text: `Electrical Panel Card v${VERSION}` }));
    root.append(el('div', { class: 'bar' },
      el('button', { class: 'p', text: this._t('ed.add_row'), on: { click: () => {
        this._config.rows.push({ label: '', modules: [] });
        this._sel = { r: this._config.rows.length - 1, m: 0 };
        this._emit(); this._render();
      } } })));
  }

  _general() {
    const c = this._config;
    const sec = el('div', { class: 'sec' });
    const h = el('h3', { on: { click: () => { this._genOpen = !this._genOpen; this._render(); } } }, el('span', { text: this._t('ed.general') }), el('span', { text: this._genOpen ? '▾' : '▸' }));
    sec.append(h);
    if (!this._genOpen) return sec;
    const body = el('div', { class: 'body' });
    const g = el('div', { class: 'grid' });
    g.append(
      this._text(this._t('ed.title'), c.title === undefined ? tr(this._lang, 'title') : c.title, (v) => { c.title = v; }),
      this._select(this._t('ed.language'), Object.keys(I18N).map((k) => ({ v: k, t: I18N[k]['lang.name'] || k })).concat([{ v: 'auto', t: this._t('ed.lang.auto') }]), c.language || 'en', (v) => {
        if (v === 'en') delete c.language; else c.language = v;
        this._lang = pickLang(c, this._hass); this._emit(); this._render();
      }),
      this._select(this._t('ed.theme'), [{ v: 'dark', t: this._t('ed.theme.dark') }, { v: 'light', t: this._t('ed.theme.light') }], c.theme || 'dark', (v) => { c.theme = v; this._emit(); }),
      this._text(this._t('ed.columns'), c.columns, (v) => { c.columns = v; }, { number: true, min: 3, placeholder: this._t('ed.auto') }),
      this._text(this._t('ed.max'), c.max, (v) => { c.max = v; }, { number: true, placeholder: '6000' }),
      this._select(this._t('ed.display'), [{ v: 'power', t: this._t('ed.display.power') }, { v: 'current', t: this._t('ed.display.current') }], c.display || 'power', (v) => { c.display = v; this._emit(); }),
      this._select(this._t('ed.sensor_tap'), [{ v: 'more-info', t: this._t('ed.sensor_tap.more') }, { v: 'history', t: this._t('ed.sensor_tap.history') }, { v: 'none', t: this._t('ed.sensor_tap.none') }], c.sensor_tap || 'more-info', (v) => { if (v === 'more-info') delete c.sensor_tap; else c.sensor_tap = v; this._emit(); }),
    );
    body.append(g);
    const ck = el('div', { class: 'grid' });
    const flag = (k, label, def) => this._check(label, c[k] === undefined ? def : c[k], (v) => { c[k] = v; });
    ck.append(
      flag('show_title', this._t('ed.show_title'), true), flag('show_ducts', this._t('ed.show_ducts'), true),
      flag('show_lcd', this._t('ed.show_lcd'), true), flag('show_ratings', this._t('ed.show_ratings'), true),
      flag('fill_blanks', this._t('ed.fill_blanks'), true), flag('readonly', this._t('ed.readonly'), false),
      flag('confirm', this._t('ed.confirm'), false), flag('fault_blink', this._t('ed.fault_blink'), false), flag('fault_text', this._t('ed.fault_text'), true),
    );
    body.append(ck);
    sec.append(body);
    return sec;
  }

  _rowBox(row, ri) {
    const c = this._config;
    const box = el('div', { class: 'rowbox' });
    const head = el('div', { class: 'bar' });
    const lbl = this._text(this._t('ed.row_label', { n: ri + 1 }), row.label || '', (v) => { row.label = v; });
    lbl.style.flex = '1';
    head.append(lbl,
      el('button', { text: '↑', attrs: { title: this._t('ed.row_up') }, on: { click: () => this._moveRow(ri, -1) } }),
      el('button', { text: '↓', attrs: { title: this._t('ed.row_down') }, on: { click: () => this._moveRow(ri, 1) } }),
      el('button', { class: 'd', text: this._t('ed.row_del'), on: { click: () => {
        if (!window.confirm(this._t('ed.row_del_confirm'))) return;
        c.rows.splice(ri, 1); this._normalize(); this._emit(); this._render();
      } } }));
    box.append(head);

    const sum = Math.max(...c.rows.map((r) => r.modules.reduce((a, m) => a + resolveModule(m, c.max).slots, 0)), 0);
    const cols = Math.max(parseInt(c.columns, 10) || 0, sum, 3);
    const strip = el('div', { class: 'strip', style: `grid-template-columns:repeat(${cols},1fr)` });
    strip.addEventListener('dragover', (e) => { if (!this._drag) return; e.preventDefault(); this._clearDrop(); strip.classList.add('drop-end'); });
    strip.addEventListener('dragleave', (e) => { if (e.target === strip) strip.classList.remove('drop-end'); });
    strip.addEventListener('drop', (e) => { if (!this._drag) return; e.preventDefault(); this._moveTo(this._drag, ri, row.modules.length); });
    row.modules.forEach((m, mi) => {
      const select = () => { this._sel = { r: ri, m: mi }; this._render(); };
      const chip = el('div', { class: 'chip', attrs: { role: 'button', tabindex: '0', draggable: 'true' }, on: {
        click: select,
        keydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(); } },
        dragstart: (e) => {
          this._drag = { r: ri, m: mi };
          if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', `${ri}:${mi}`); } catch (x) { /* ignore */ } }
          chip.classList.add('dragging');
        },
        dragend: () => { this._drag = null; chip.classList.remove('dragging'); this._clearDrop(); },
        dragover: (e) => {
          if (!this._drag) return;
          e.preventDefault(); e.stopPropagation();
          this._clearDrop();
          chip.classList.add(this._dropAfter(e, chip) ? 'drop-after' : 'drop-before');
        },
        dragleave: () => { chip.classList.remove('drop-before'); chip.classList.remove('drop-after'); },
        drop: (e) => {
          if (!this._drag) return;
          e.preventDefault(); e.stopPropagation();
          this._moveTo(this._drag, ri, this._dropAfter(e, chip) ? mi + 1 : mi);
        },
      } });
      this._chips[`${ri}-${mi}`] = chip;
      this._fillChip(chip, m);
      if (this._sel.r === ri && this._sel.m === mi) chip.classList.add('sel');
      strip.append(chip);
    });
    box.append(strip);
    if (!row.modules.length) box.append(el('div', { class: 'hint', text: this._t('ed.row_empty') }));

    const add = el('div', { class: 'bar' });
    const sel = el('select', {}, Object.entries(MODELS).map(([k]) => el('option', { text: this._t('model.' + k), attrs: { value: k } })));
    sel.value = this._addModel;
    sel.addEventListener('change', () => { this._addModel = sel.value; });
    add.append(sel, el('button', { class: 'p', text: this._t('ed.add_module'), on: { click: () => {
      row.modules.push(this._newModule(this._addModel));
      this._sel = { r: ri, m: row.modules.length - 1 };
      this._emit(); this._render();
    } } }));
    box.append(add);

    if (this._sel.r === ri && row.modules[this._sel.m]) box.append(this._moduleForm(row, ri, this._sel.m));
    return box;
  }

  _fillChip(chip, m) {
    const r = resolveModule(m, this._config.max);
    chip.className = `chip t-${r.type}` + (chip.classList.contains('sel') ? ' sel' : '');
    chip.style.gridColumn = `span ${r.slots}`;
    chip.textContent = '';
    if (r.type === 'blank') { chip.append(el('span', { text: this._t('blank_chip') })); return; }
    chip.append(el('span', { text: m.name || this._t('model.' + r.model) }), el('small', { text: r._rating }));
  }

  _newModule(model) {
    const b = MODELS[model];
    const m = { model };
    if (model === 'blank') return m;
    m.name = this._t(model === 'meter' ? 'name.meter' : (b.type === 'rcd' ? 'name.rcd' : b.type === 'main' ? 'name.main' : 'name.breaker'));
    if (b.type !== 'meter') m.voltage = b.v;
    if (b.type === 'breaker' || b.type === 'rcbo') { m.curve = 'C'; m.amps = 16; }
    if (b.type === 'rcd') { m.amps = 40; m.sensitivity = 30; }
    if (b.type === 'rcbo') m.sensitivity = 30;
    if (b.type === 'main') m.amps = 63;
    return m;
  }

  /* ---------- auto-fill from a device ---------- */
  /** Registry data. Home Assistant normally provides it on `hass` (devices / entities / areas); when it does not,
   *  it is loaded once through the websocket API (the editor is only available to administrators anyway). */
  _registry() {
    const h = this._hass;
    if (!h) return null;
    const ok = h.devices && h.entities && Object.keys(h.devices).length && Object.values(h.entities).some((e) => e.device_id);
    if (ok) return { devices: h.devices, entities: h.entities, areas: h.areas || {}, states: h.states };
    if (this._reg) return Object.assign({ states: h.states }, this._reg);
    return null;
  }

  async _loadRegistry() {
    if (this._regLoading || this._reg || this._regFailed) return;
    if (!this._hass || !this._hass.callWS) { this._regFailed = true; return; }
    this._regLoading = true;
    try {
      const [devs, ents, areas] = await Promise.all([
        this._hass.callWS({ type: 'config/device_registry/list' }),
        this._hass.callWS({ type: 'config/entity_registry/list' }),
        this._hass.callWS({ type: 'config/area_registry/list' }).catch(() => []),
      ]);
      const devices = {}, entities = {}, areaMap = {};
      devs.forEach((d) => { devices[d.id] = d; });
      ents.forEach((e) => { entities[e.entity_id] = { entity_id: e.entity_id, device_id: e.device_id, entity_category: e.entity_category, hidden: !!e.hidden_by, translation_key: e.translation_key }; });
      areas.forEach((a) => { areaMap[a.area_id] = a; });
      this._reg = { devices, entities, areas: areaMap };
    } catch (e) { this._regFailed = true; }
    this._regLoading = false;
    this._render();
  }

  _deviceLabel(id, reg) {
    const d = reg && reg.devices && reg.devices[id];
    if (!d) return '';
    const area = d.area_id && reg.areas && reg.areas[d.area_id] ? reg.areas[d.area_id].name : '';
    return `${d.name_by_user || d.name || id}${area ? ' · ' + area : ''}`;
  }

  _deviceList(reg) {
    const ids = new Set();
    Object.values(reg.entities || {}).forEach((e) => {
      if (e.device_id && ['switch', 'sensor', 'binary_sensor'].includes(e.entity_id.split('.')[0])) ids.add(e.device_id);
    });
    const byLabel = {}, labels = [];
    [...ids].map((id) => ({ id, label: this._deviceLabel(id, reg) })).filter((x) => x.label).sort((a, b) => a.label.localeCompare(b.label)).forEach((x) => {
      let l = x.label;
      if (byLabel[l]) l = `${l} (${x.id.slice(0, 4)})`;
      byLabel[l] = x.id; labels.push(l);
    });
    return { labels, byLabel };
  }

  /** The device a module belongs to: the one chosen explicitly, otherwise the one most of its entities belong to. */
  _inferDevice(m, reg) {
    if (m.device && reg.devices[m.device]) return m.device;
    const count = {};
    ['entity', 'power', 'energy', 'voltage_sensor', 'current_sensor', 'temp_sensor', 'leak_sensor', 'fault_sensor'].forEach((k) => {
      const e = m[k] && reg.entities[m[k]];
      if (e && e.device_id) count[e.device_id] = (count[e.device_id] || 0) + 1;
    });
    const ids = Object.keys(count).sort((a, b) => count[b] - count[a]);
    return ids.length ? ids[0] : '';
  }

  /** Called when an entity is picked: the first time, look at that entity's device and fill what is still empty. */
  _autoDevice(m, entityId) {
    if (!entityId || m.device) return;
    const reg = this._registry();
    const e = reg && reg.entities[entityId];
    if (e && e.device_id) this._applyDevice(m, e.device_id, false, true);
  }

  _applyDevice(m, deviceId, overwrite, auto) {
    const reg = this._registry();
    if (!reg) return;
    const type = resolveModule(m, this._config.max).type;
    const found = matchDeviceEntities(reg, deviceId, type);
    const lines = [];
    Object.keys(found).forEach((k) => { if (overwrite || !m[k]) { if (m[k] !== found[k]) lines.push(`• ${k} → ${found[k]}`); m[k] = found[k]; } });
    const defaults = new Set(Object.values(I18N).flatMap((d) => [d['name.breaker'], d['name.rcd'], d['name.main'], d['name.meter']]));
    const dev = reg.devices[deviceId];
    const devName = dev && (dev.name_by_user || dev.name);
    if (devName && (!m.name || defaults.has(m.name))) { m.name = devName; lines.push(`• name → ${devName}`); }
    m.device = deviceId;
    const keys = type === 'meter' ? ['power', 'energy', 'voltage_sensor', 'current_sensor', 'temp_sensor', 'leak_sensor', 'fault_sensor']
      : ['entity', 'power', 'voltage_sensor', 'current_sensor', 'temp_sensor', 'leak_sensor', 'fault_sensor'];
    const missing = keys.filter((k) => !m[k]);
    if (auto && !lines.length) { this._emit(); return; }
    const parts = [lines.length ? this._t('ed.dev.filled', { list: '\n' + lines.join('\n') }) : this._t('ed.dev.nothing')];
    if (missing.length) parts.push(this._t('ed.dev.missing', { list: missing.join(', ') }));
    this._devMsg = parts.join('\n');
    this._emit(); this._render();
  }

  _devicePicker(m) {
    const wrap = el('div', { class: 'devrow' });
    const reg = this._registry();
    if (!reg) {
      const failed = this._regFailed || !this._hass.callWS;
      if (!this._reg && !failed) this._loadRegistry();
      wrap.append(el('div', { class: 'hint', text: this._t(failed ? 'ed.dev.unavailable' : 'ed.dev.loading') }));
      return wrap;
    }
    const { labels, byLabel } = this._deviceList(reg);
    const known = this._inferDevice(m, reg);
    const inp = el('input', { class: 'dev', attrs: { type: 'text', placeholder: this._t('ed.device_ph'), list: 'devlist' } });
    inp.value = m.device ? this._deviceLabel(m.device, reg) : '';
    inp.addEventListener('change', () => {
      const id = byLabel[inp.value];
      if (id) { m.device = id; this._applyDevice(m, id, false); }
      else if (inp.value === '') { delete m.device; this._emit(); }
    });
    wrap.append(el('label', { class: 'f' }, el('span', { text: this._t('ed.device') }), inp),
      el('datalist', { attrs: { id: 'devlist' } }, labels.map((l) => el('option', { attrs: { value: l } }))));
    if (known) {
      if (!m.device) wrap.append(el('div', { class: 'hint', text: this._t('ed.dev.detected', { name: this._deviceLabel(known, reg) }) }));
      wrap.append(el('div', { class: 'bar' },
        el('button', { class: 'p', text: this._t('ed.dev.fill_missing'), on: { click: () => this._applyDevice(m, known, false) } }),
        el('button', { text: this._t('ed.dev.overwrite'), on: { click: () => this._applyDevice(m, known, true) } })));
    }
    if (this._devMsg) { wrap.append(el('div', { class: 'hint', text: this._devMsg })); this._devMsg = ''; }
    return wrap;
  }

  /* ---------- drag & drop / move between rows ---------- */
  _dropAfter(e, chip) {
    const r = chip.getBoundingClientRect ? chip.getBoundingClientRect() : null;
    return !!(r && typeof e.clientX === 'number' && e.clientX > r.left + r.width / 2);
  }

  _clearDrop() {
    this.shadowRoot.querySelectorAll('.drop-before,.drop-after,.drop-end').forEach((n) => {
      n.classList.remove('drop-before'); n.classList.remove('drop-after'); n.classList.remove('drop-end');
    });
  }

  /** Moves a module to row `toRow`, inserting it at `toIndex` (an index in the target row *before* the module is removed). */
  _moveTo(from, toRow, toIndex) {
    this._drag = null;
    const rows = this._config.rows;
    if (!rows[from.r] || !rows[toRow] || !rows[from.r].modules[from.m]) return;
    let idx = toIndex;
    if (toRow === from.r && from.m < idx) idx -= 1;
    if (toRow === from.r && idx === from.m) { this._render(); return; }
    const [mod] = rows[from.r].modules.splice(from.m, 1);
    idx = Math.max(0, Math.min(idx, rows[toRow].modules.length));
    rows[toRow].modules.splice(idx, 0, mod);
    this._sel = { r: toRow, m: idx };
    this._emit(); this._render();
  }

  /* ---------- notifications ---------- */
  _multi(label, options, selected, cb) {
    const box = el('div', { class: 'multi' });
    const filter = el('input', { attrs: { type: 'text', placeholder: this._t('ed.notify.filter') } });
    const list = el('div', { class: 'multilist' });
    const all = [...new Set(options.concat(selected))];
    const draw = () => {
      list.innerHTML = '';
      const q = filter.value.trim().toLowerCase();
      const shown = all.filter((o) => !q || o.toLowerCase().includes(q) || selected.includes(o));
      if (!shown.length) list.append(el('div', { class: 'hint', text: this._t('ed.notify.none_found') }));
      shown.forEach((o) => {
        const c = el('input', { attrs: { type: 'checkbox' } });
        c.checked = selected.includes(o);
        c.addEventListener('change', () => {
          const i = selected.indexOf(o);
          if (c.checked && i < 0) selected.push(o);
          if (!c.checked && i >= 0) selected.splice(i, 1);
          cb(selected.slice());
        });
        list.append(el('label', { class: 'c' }, c, el('span', { text: o })));
      });
    };
    filter.addEventListener('input', draw);
    draw();
    box.append(el('span', { class: 'lbl', text: label }), filter, list);
    return box;
  }

  _notifySection() {
    const c = this._config, h = this._hass || {};
    const n = Object.assign({}, NOTIFY_DEFAULTS, c.notify || {});
    const sec = el('div', { class: 'sec' });
    sec.append(el('h3', { on: { click: () => { this._notifyOpen = !this._notifyOpen; this._render(); } } },
      el('span', { text: this._t('ed.notify') }), el('span', { text: this._notifyOpen ? '▾' : '▸' })));
    if (!this._notifyOpen) return sec;
    const body = el('div', { class: 'body' });
    const set = (patch) => { c.notify = Object.assign({}, c.notify || {}, patch); this._emit(); };
    body.append(el('div', { class: 'hint', text: this._t('ed.notify.hint') }));
    body.append(el('div', { class: 'grid' },
      this._check(this._t('ed.notify.on_fault'), n.on_fault, (v) => set({ on_fault: v })),
      this._check(this._t('ed.notify.on_trip'), n.on_trip, (v) => set({ on_trip: v })),
      this._check(this._t('ed.notify.persistent'), n.persistent, (v) => set({ persistent: v })),
      this._check(this._t('ed.notify.critical'), n.critical, (v) => set({ critical: v }))));
    const services = Object.keys((h.services && h.services.notify) || {}).filter((x) => !['send_message', 'persistent_notification'].includes(x)).map((x) => `notify.${x}`).sort();
    const players = Object.keys(h.states || {}).filter((k) => k.startsWith('media_player.')).sort();
    const engines = Object.keys(h.states || {}).filter((k) => k.startsWith('tts.')).sort();
    body.append(this._multi(this._t('ed.notify.services'), services, (n.services || []).map((x) => (x.startsWith('notify.') ? x : `notify.${x}`)), (v) => set({ services: v })));
    body.append(this._multi(this._t('ed.notify.speakers'), players, (n.speakers || []).slice(), (v) => set({ speakers: v })));
    body.append(el('div', { class: 'grid' },
      this._select(this._t('ed.notify.tts'), [{ v: '', t: '—' }].concat([...new Set(engines.concat(n.tts ? [n.tts] : []))].map((e) => ({ v: e, t: e }))), n.tts || '', (v) => set({ tts: v })),
      this._text(this._t('ed.notify.title'), n.title, (v) => set({ title: v })),
      this._text(this._t('ed.notify.message'), n.message, (v) => set({ message: v }))));

    const cfg = this._clean();
    const built = buildNotifyAutomation(cfg, h, this._lang);
    const msg = el('div', { class: 'hint' });
    const problem = { targets: 'ed.notify.err.targets', tts: 'ed.notify.err.tts', triggers: 'ed.notify.err.triggers' };
    const lines = built.problems.map((x) => this._t(problem[x]));
    if (c.notify && c.notify.automation_id) lines.push(this._t(built.hash === c.notify.automation_hash ? 'ed.notify.status.ok' : 'ed.notify.status.old', { id: c.notify.automation_id }));
    else lines.push(this._t('ed.notify.status.none'));
    if (this._notifyMsg) { lines.push(this._notifyMsg); this._notifyMsg = ''; }
    msg.textContent = lines.join('\n');
    const area = el('textarea', { attrs: { rows: 12, readonly: 'readonly' } });
    area.value = built.yaml;

    const create = async () => {
      if (!h.callApi) return;
      const id = (c.notify && c.notify.automation_id) || `epc_${Math.random().toString(36).slice(2, 8)}`;
      const cfg2 = this._clean();
      cfg2.notify = Object.assign({}, cfg2.notify || {}, { automation_id: id });
      const b = buildNotifyAutomation(cfg2, h, this._lang);
      if (b.problems.length) return;
      if (!window.confirm(this._t('ed.notify.confirm', { id }))) return;
      try {
        await h.callApi('POST', `config/automation/config/${id}`, b.automation);
        await h.callService('automation', 'reload');
        c.notify = Object.assign({}, c.notify || {}, { automation_id: id, automation_hash: b.hash });
        this._emit();
        this._notifyMsg = this._t('ed.notify.done', { id });
      } catch (err) {
        this._notifyMsg = this._t('ed.notify.failed', { err: (err && (err.message || (err.body && err.body.message))) || String(err) });
      }
      this._render();
    };
    const remove = async () => {
      const id = c.notify && c.notify.automation_id;
      if (!id || !h.callApi || !window.confirm(this._t('ed.notify.confirm_remove', { id }))) return;
      try {
        await h.callApi('DELETE', `config/automation/config/${id}`);
        await h.callService('automation', 'reload');
        delete c.notify.automation_id; delete c.notify.automation_hash;
        this._emit();
        this._notifyMsg = this._t('ed.notify.removed');
      } catch (err) {
        this._notifyMsg = this._t('ed.notify.failed', { err: (err && (err.message || (err.body && err.body.message))) || String(err) });
      }
      this._render();
    };
    const copy = async () => {
      try { await navigator.clipboard.writeText(built.yaml); } catch (e) { area.select(); try { document.execCommand('copy'); } catch (x) { /* ignore */ } }
      msg.textContent = this._t('ed.notify.copied');
    };
    const bar = el('div', { class: 'bar' },
      el('button', { class: 'p', text: this._t('ed.notify.create'), on: { click: create } }),
      el('button', { text: this._t('ed.notify.copy'), on: { click: copy } }));
    if (c.notify && c.notify.automation_id) bar.append(el('button', { class: 'd', text: this._t('ed.notify.remove'), on: { click: remove } }));
    body.append(msg, bar, el('details', {}, el('summary', { text: this._t('ed.notify.preview') }), area));
    sec.append(body);
    return sec;
  }

  _moveRow(ri, d) {
    const rows = this._config.rows, j = ri + d;
    if (j < 0 || j >= rows.length) return;
    [rows[ri], rows[j]] = [rows[j], rows[ri]];
    this._sel = { r: j, m: 0 };
    this._emit(); this._render();
  }

  _moduleForm(row, ri, mi) {
    const m = row.modules[mi];
    const r0 = resolveModule(m, this._config.max);
    const t = r0.type;
    const box = el('div', { class: 'mf' });
    const refresh = () => {
      const r = resolveModule(m, this._config.max);
      const kw = (r._max / 1000).toFixed(2);
      hint.textContent = r._amps
        ? this._t('ed.hint.rated', { kw, k: r._k > 1 ? '√3 × ' : '', v: r._V, a: r._amps, y: Math.round(r._yel), r: Math.round(r._red) })
        : this._t('ed.hint.manual', { m: Math.round(r._max), y: Math.round(r._yel), r: Math.round(r._red) });
      if (ymax) { ymax._input.placeholder = String(Math.round(r._max)); yyel._input.placeholder = String(Math.round(r._yel)); yred._input.placeholder = String(Math.round(r._red)); }
      if (lyel) { lyel._input.placeholder = String(Math.round(r._lyel * 10) / 10); lred._input.placeholder = String(Math.round(r._lred * 10) / 10); }
      const chip = this._chips[`${ri}-${mi}`]; if (chip) { chip.classList.add('sel'); this._fillChip(chip, m); }
    };
    const hint = el('div', { class: 'hint' });
    let ymax, yyel, yred, lyel, lred;

    // bara de actiuni
    box.append(el('div', { class: 'bar' },
      el('strong', { text: this._t('ed.module', { n: mi + 1 }) }), el('span', { class: 'sp' }),
      el('button', { text: '◀', attrs: { title: this._t('ed.left') }, on: { click: () => this._moveMod(row, ri, mi, -1) } }),
      el('button', { text: '▶', attrs: { title: this._t('ed.right') }, on: { click: () => this._moveMod(row, ri, mi, 1) } }),
      el('button', { text: `↑ ${this._t('ed.row_short')}`, attrs: { title: this._t('ed.to_prev_row') }, on: { click: () => { if (ri > 0) this._moveTo({ r: ri, m: mi }, ri - 1, this._config.rows[ri - 1].modules.length); } } }),
      el('button', { text: `↓ ${this._t('ed.row_short')}`, attrs: { title: this._t('ed.to_next_row') }, on: { click: () => { if (ri < this._config.rows.length - 1) this._moveTo({ r: ri, m: mi }, ri + 1, this._config.rows[ri + 1].modules.length); } } }),
      el('button', { text: this._t('ed.dup'), on: { click: () => { row.modules.splice(mi + 1, 0, JSON.parse(JSON.stringify(m))); this._sel = { r: ri, m: mi + 1 }; this._emit(); this._render(); } } }),
      el('button', { class: 'd', text: this._t('ed.del'), on: { click: () => { row.modules.splice(mi, 1); this._sel = { r: ri, m: Math.max(0, mi - 1) }; this._emit(); this._render(); } } })));

    // model
    const g1 = el('div', { class: 'grid' });
    g1.append(this._select(this._t('ed.model'), Object.entries(MODELS).map(([k]) => ({ v: k, t: this._t('model.' + k) })), r0.model, (v) => {
      const b = MODELS[v];
      m.model = v; delete m.type; delete m.poles; delete m.slots;
      if (b.type !== 'blank' && b.type !== 'meter') m.voltage = b.v;
      if ((b.type === 'breaker' || b.type === 'rcbo') && !m.curve) m.curve = 'C';
      this._emit(); this._render();
    }));
    box.append(g1);
    if (t === 'blank') return box;

    const g = el('div', { class: 'grid' });
    g.append(this._text(this._t('ed.name'), m.name, (v) => { m.name = v; refresh(); }));
    if (t === 'breaker' || t === 'rcbo') {
      g.append(this._select(this._t('ed.curve'), [{ v: '', t: '—' }, { v: 'B', t: 'B' }, { v: 'C', t: 'C' }, { v: 'D', t: 'D' }], m.curve || '', (v) => { m.curve = v; this._emit(); refresh(); }));
    }
    if (t !== 'meter') {
      g.append(this._text(this._t('ed.amps'), m.amps, (v) => { m.amps = v; refresh(); }, { number: true, min: 0, placeholder: this._t('ed.eg') + ' 16' }));
      g.append(this._text(this._t('ed.voltage'), m.voltage, (v) => { m.voltage = v; refresh(); }, { number: true, min: 0, placeholder: String(r0._V), list: 'volt' }));
      g.append(el('datalist', { attrs: { id: 'volt' } }, ['12', '24', '48', '110', '230', '400'].map((v) => el('option', { attrs: { value: v } }))));
    }
    if (t === 'rcd' || t === 'rcbo') g.append(this._text(this._t('ed.sens'), m.sensitivity, (v) => { m.sensitivity = v; refresh(); }, { number: true, placeholder: '30' }));
    if (t === 'breaker') {
      g.append(this._select(this._t('ed.poles'), [1, 2, 3, 4].map((n) => ({ v: n, t: `${n}P` })), m.poles || r0.poles, (v) => { m.poles = parseInt(v, 10); this._emit(); this._render(); }));
    }
    g.append(this._text(this._t('ed.slots'), m.slots, (v) => { m.slots = v; refresh(); }, { number: true, min: 1, placeholder: String(r0.slots) }));
    g.append(this._text(this._t('ed.rating'), m.rating, (v) => { m.rating = v; refresh(); }, { placeholder: r0._rating || this._t('ed.auto') }));
    box.append(g);
    if (this._hass) box.append(this._devicePicker(m));

    // entitati
    const ge = el('div', { class: 'grid' });
    if (t !== 'meter') ge.append(this._entity(this._t('ed.ent.switch'), m.entity, ['switch', 'light', 'input_boolean', 'fan'], (v) => { m.entity = v; this._autoDevice(m, v); }));
    ge.append(this._entity(this._t(t === 'meter' ? 'ed.ent.power_total' : 'ed.ent.power'), m.power, ['sensor'], (v) => { m.power = v; this._autoDevice(m, v); }));
    if (t === 'meter') ge.append(this._entity(this._t('ed.ent.energy'), m.energy, ['sensor'], (v) => { m.energy = v; this._autoDevice(m, v); }));
    ge.append(this._entity(this._t('ed.ent.voltage'), m.voltage_sensor, ['sensor'], (v) => { m.voltage_sensor = v; this._autoDevice(m, v); }));
    ge.append(this._entity(this._t('ed.ent.current'), m.current_sensor, ['sensor'], (v) => { m.current_sensor = v; this._autoDevice(m, v); }));
    ge.append(this._entity(this._t('ed.ent.temp'), m.temp_sensor, ['sensor'], (v) => { m.temp_sensor = v; this._autoDevice(m, v); }));
    ge.append(this._entity(this._t('ed.ent.leak'), m.leak_sensor, ['sensor'], (v) => { m.leak_sensor = v; this._autoDevice(m, v); }));
    ge.append(this._entity(this._t('ed.ent.fault'), m.fault_sensor, ['binary_sensor', 'sensor', 'input_boolean', 'switch'], (v) => { m.fault_sensor = v; this._autoDevice(m, v); }));
    box.append(ge);
    box.append(el('div', { class: 'hint', text: this._t('ed.sensors_hint') }));

    // consum
    box.append(hint);
    const gc = el('div', { class: 'grid' });
    ymax = this._text(this._t('ed.max_over'), m.max, (v) => { m.max = v; refresh(); }, { number: true, min: 0 });
    yyel = this._text(this._t('ed.yellow'), m.yellow, (v) => { m.yellow = v; refresh(); }, { number: true, min: 0 });
    yred = this._text(this._t('ed.red'), m.red, (v) => { m.red = v; refresh(); }, { number: true, min: 0 });
    gc.append(ymax, yyel, yred);
    gc.append(this._text(this._t('ed.t_yellow'), m.temp_yellow, (v) => { m.temp_yellow = v; }, { number: true, placeholder: '60' }));
    gc.append(this._text(this._t('ed.t_red'), m.temp_red, (v) => { m.temp_red = v; }, { number: true, placeholder: '80' }));
    lyel = this._text(this._t('ed.leak_yellow'), m.leak_yellow, (v) => { m.leak_yellow = v; }, { number: true, min: 0 });
    lred = this._text(this._t('ed.leak_red'), m.leak_red, (v) => { m.leak_red = v; }, { number: true, min: 0 });
    gc.append(lyel, lred);
    gc.append(this._text(this._t('ed.fault_state'), m.fault_state, (v) => { m.fault_state = v; }, { placeholder: 'on' }));
    gc.append(this._text(this._t('ed.fault_ok'), Array.isArray(m.fault_ok) ? m.fault_ok.join(', ') : m.fault_ok, (v) => { m.fault_ok = v; }, { placeholder: 'normal, ok, 0' }));
    gc.append(this._text(this._t('ed.fault_attr'), m.fault_attribute, (v) => { m.fault_attribute = v; }, { placeholder: 'fault' }));
    gc.append(this._map(this._t('ed.fault_map'), m.fault_map, (v) => { m.fault_map = v; }));
    gc.append(this._select(this._t('ed.notify_mod'), [{ v: '', t: this._t('ed.notify_mod.same') }, { v: 'off', t: this._t('ed.notify_mod.off') }], m.notify === false ? 'off' : '',
      (v) => { if (v === 'off') m.notify = false; else delete m.notify; this._emit(); }));
    gc.append(this._select(this._t('ed.sensor_tap_mod'), [{ v: '', t: this._t('ed.same_general') }, { v: 'more-info', t: this._t('ed.sensor_tap.more') }, { v: 'history', t: this._t('ed.sensor_tap.history') }, { v: 'none', t: this._t('ed.sensor_tap.none') }], m.sensor_tap || '',
      (v) => { if (v) m.sensor_tap = v; else delete m.sensor_tap; this._emit(); }));
    gc.append(this._select(this._t('ed.fault_blink_mod'), [{ v: '', t: this._t('ed.same_general') }, { v: 'true', t: this._t('ed.blink.yes') }, { v: 'false', t: this._t('ed.blink.no') }],
      m.fault_blink === undefined || m.fault_blink === '' ? '' : String(m.fault_blink),
      (v) => { if (v === '') delete m.fault_blink; else m.fault_blink = (v === 'true'); this._emit(); }));
    gc.append(this._select(this._t('ed.mod_display'), [{ v: '', t: this._t('ed.same_general') }, { v: 'power', t: this._t('ed.display.power') }, { v: 'current', t: this._t('ed.display.current') }], m.display || '', (v) => { m.display = v; this._emit(); }));
    box.append(gc);

    // comportament
    if (t !== 'meter') {
      const go = el('div', { class: 'grid' });
      go.append(this._select(this._t('ed.tap'), [{ v: '', t: this._t('ed.tap.toggle') }, { v: 'more-info', t: this._t('ed.tap.more') }, { v: 'none', t: this._t('ed.tap.none') }], m.tap_action || '', (v) => { m.tap_action = v; this._emit(); }));
      if (t === 'breaker' || t === 'main') {
        const col = el('input', { attrs: { type: 'color' } });
        col.value = m.handle_color || (t === 'main' ? '#e8a33d' : '#4a4f59');
        col.addEventListener('input', () => { m.handle_color = col.value; this._emit(); });
        go.append(el('label', { class: 'f' }, el('span', { text: this._t('ed.handle') }), col));
      }
      go.append(this._select(this._t('ed.confirm_mod'), [{ v: '', t: this._t('ed.same_general') }, { v: 'true', t: this._t('ed.confirm.yes') }, { v: 'false', t: this._t('ed.confirm.no') }],
        m.confirm === undefined || m.confirm === '' ? '' : String(m.confirm),
        (v) => { if (v === '') delete m.confirm; else m.confirm = (v === 'true'); this._emit(); }));
      go.append(this._check(this._t('ed.confirm_off'), m.confirm_off, (v) => { m.confirm_off = v; }));
      box.append(go);
    }
    refresh();
    return box;
  }

  _moveMod(row, ri, mi, d) {
    const j = mi + d;
    if (j < 0 || j >= row.modules.length) return;
    [row.modules[mi], row.modules[j]] = [row.modules[j], row.modules[mi]];
    this._sel = { r: ri, m: j };
    this._emit(); this._render();
  }
}

if (typeof customElements !== 'undefined') {
  if (typeof console !== 'undefined') console.info(`%c ELECTRICAL-PANEL-CARD %c v${VERSION} `, 'background:#e8a33d;color:#000;font-weight:700', 'background:#333;color:#fff');
  if (!customElements.get('electrical-panel-card')) customElements.define('electrical-panel-card', ElectricalPanelCard);
  if (!customElements.get('tablou-electric-card')) customElements.define('tablou-electric-card', class extends ElectricalPanelCard {}); // deprecated alias of the previous name
  if (!customElements.get('electrical-panel-card-editor')) customElements.define('electrical-panel-card-editor', ElectricalPanelCardEditor);
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === 'electrical-panel-card')) {
    window.customCards.push({
      type: 'electrical-panel-card', name: 'Electrical Panel Card',
      description: 'Realistic electrical panel (SVG): breakers, RCDs, meter, visual editor. Languages: EN / RO / FR.',
      documentationURL: 'https://github.com/jello1974/electrical-panel-card',
    });
  }
}
if (typeof module !== 'undefined') module.exports = { layout, buildSvg, resolveModule, MODELS, tr, pickLang, I18N, VERSION, matchDeviceEntities, buildNotifyAutomation, toYaml };
