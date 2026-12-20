/* HassDNS Alexa panel — visual entity exposure manager. */
import { LitElement, html, css } from "lit";

const WS = "hassdns_alexa";

/* Dominios que se controlan por voz ("Alexa, enciende X"). */
const VOICE_DOMAINS = ["light", "switch", "fan", "cover", "climate", "lock",
  "media_player", "scene", "script", "vacuum", "input_boolean", "water_heater",
  "humidifier", "group"];
/* Solo lectura o lógica interna: sirven para rutinas de Alexa, no para voz. */
const READONLY_DOMAINS = ["sensor", "binary_sensor", "automation", "button",
  "input_button", "alert", "camera"];

const DOMAIN_ORDER = [...VOICE_DOMAINS, ...READONLY_DOMAINS];

const DOMAIN_ICONS = {
  light: "mdi:lightbulb", switch: "mdi:toggle-switch", fan: "mdi:fan",
  cover: "mdi:blinds", climate: "mdi:thermostat", lock: "mdi:lock",
  media_player: "mdi:cast", scene: "mdi:palette", script: "mdi:script-text",
  vacuum: "mdi:robot-vacuum", camera: "mdi:cctv", humidifier: "mdi:air-humidifier",
  water_heater: "mdi:water-boiler", sensor: "mdi:eye", binary_sensor: "mdi:eye-check",
  automation: "mdi:robot", group: "mdi:home-group", input_boolean: "mdi:toggle-switch-variant",
  input_button: "mdi:gesture-tap-button", button: "mdi:gesture-tap-button", alert: "mdi:alert",
};

const I18N = {
  es: {
    of_exposed: (x, y) => `${x} de ${y} entidades expuestas`,
    search: "Buscar por nombre o entidad",
    all: "Todas", no_area: "Sin área",
    readonly_note: "Solo lectura — útiles para rutinas de Alexa, no se controlan por voz",
    voice_domains: { light: "Luces", switch: "Interruptores", fan: "Ventiladores", cover: "Persianas", climate: "Clima", lock: "Cerraduras", media_player: "Multimedia", scene: "Escenas", script: "Scripts", vacuum: "Aspiradoras", input_boolean: "Interruptores auxiliares", water_heater: "Termos", humidifier: "Humidificadores", group: "Grupos" },
    ro_domains: { sensor: "Sensores", binary_sensor: "Sensores binarios", automation: "Automatizaciones", button: "Botones", input_button: "Botones auxiliares", alert: "Alertas", camera: "Cámaras" },
    empty: "Ninguna entidad coincide con el filtro",
    copied: "Copiado",
    link_help: "Ayuda de vinculación", copy: "Copiar",
    gen_token: "Generar token de vinculación", generating: "Generando…",
    link_title: "Vincular este Home Assistant con Alexa",
    link_step1: "En la app Alexa, activa la skill «HassDNS Alexa» e inicia sesión.",
    link_step2_pre: "Abre", link_step2_post: "y pega estos datos:",
    token_created: "Token de vinculación creado",
    edit_alias: "Editar nombre para Alexa",
    alias_title: "Nombre para Alexa",
    alias_hint: "Es el nombre que Alexa escuchará. Corto y fácil de decir funciona mejor. Déjalo vacío para usar el nombre de la entidad. Tras guardar, di «Alexa, descubre dispositivos» para aplicarlo.",
    alias_save: "Guardar", alias_cancel: "Cancelar",
    alias_saved: "Guardado — di «Alexa, descubre dispositivos» para aplicarlo",
    del_entity: "Borrar entidad de Home Assistant",
    del_title: "Borrar entidad",
    del_body_dead: (n) => `«${n}» pertenece a una integración que ya no está cargada en tu sistema — mientras sea así, es imposible que vuelva. Borrarla es limpieza segura.`,
    del_body_dormant: (n) => `«${n}» no la está creando ninguna integración ahora mismo. Si es un resto histórico (dispositivo que ya no tienes, duplicado viejo, helper eliminado), borrarla es limpieza. Pero si es un dispositivo simplemente apagado o sin cobertura, al volver reaparecerá de fábrica — sin tu nombre, área ni historial. Bórrala solo cuando estés seguro de que ya no existe.`,
    del_body_unavailable: (n) => `«${n}» pertenece a un dispositivo que existe pero ahora no responde. Si la borras, cuando vuelva la entidad reaparecerá de fábrica — sin tu nombre, área ni historial. Bórrala solo si el dispositivo se ha ido para siempre.`,
    del_body_disabled: (n) => `«${n}» está deshabilitada. Si la borras y el dispositivo sigue existiendo, la entidad puede reaparecer activada y sin tu configuración.`,
    del_confirm: "Borrar definitivamente",
    del_done: "Entidad borrada de Home Assistant",
    tip_blocked_active: "Solo se pueden borrar entidades no disponibles u obsoletas",
    tip_blocked_noreg: "Sin entrada en el registro — se gestiona desde YAML o su integración",
    cls_dead: "muerta",
    cls_dormant: "en espera",
    cls_unavailable: "no disponible",
    cls_disabled: "deshabilitada",
  },
  en: {
    of_exposed: (x, y) => `${x} of ${y} entities exposed`,
    search: "Search by name or entity",
    all: "All", no_area: "No area",
    readonly_note: "Read-only — useful for Alexa routines, not voice-controlled",
    voice_domains: { light: "Lights", switch: "Switches", fan: "Fans", cover: "Covers", climate: "Climate", lock: "Locks", media_player: "Media players", scene: "Scenes", script: "Scripts", vacuum: "Vacuums", input_boolean: "Input booleans", water_heater: "Water heaters", humidifier: "Humidifiers", group: "Groups" },
    ro_domains: { sensor: "Sensors", binary_sensor: "Binary sensors", automation: "Automations", button: "Buttons", input_button: "Input buttons", alert: "Alerts", camera: "Cameras" },
    empty: "No entity matches the filter",
    copied: "Copied",
    link_help: "Linking help", copy: "Copy",
    gen_token: "Generate link token", generating: "Generating…",
    link_title: "Link this Home Assistant with Alexa",
    link_step1: "In the Alexa app, enable the «HassDNS Alexa» skill and sign in.",
    link_step2_pre: "Open", link_step2_post: "and paste:",
    token_created: "Link token created",
    edit_alias: "Edit Alexa name",
    alias_title: "Name for Alexa",
    alias_hint: "This is the name Alexa will listen for. Short and easy to say works best. Leave it empty to use the entity name. After saving, say \"Alexa, discover devices\" to apply it.",
    alias_save: "Save", alias_cancel: "Cancel",
    alias_saved: "Saved — say \"Alexa, discover devices\" to apply it",
    del_entity: "Delete entity from Home Assistant",
    del_title: "Delete entity",
    del_body_dead: (n) => `"${n}" belongs to an integration that is no longer loaded in your system — while that's true, it cannot come back. Deleting it is safe cleanup.`,
    del_body_dormant: (n) => `"${n}" is not being created by any integration right now. If it's historic residue (a device you no longer have, an old duplicate, a deleted helper), deleting it is cleanup. But if it's simply a device that's off or out of range, when it returns it will reappear factory-fresh — without your name, area or history. Delete only when you're sure it's gone.`,
    del_body_unavailable: (n) => `"${n}" belongs to a device that exists but is not responding right now. If you delete it, when it comes back the entity will be re-created factory-fresh — without your name, area or history. Only delete if the device is gone for good.`,
    del_body_disabled: (n) => `"${n}" is disabled. If you delete it and the device still exists, the entity may come back enabled and without your configuration.`,
    del_confirm: "Delete permanently",
    del_done: "Entity deleted from Home Assistant",
    tip_blocked_active: "Only unavailable or obsolete entities can be deleted",
    tip_blocked_noreg: "No registry entry — managed by YAML or its integration",
    cls_dead: "dead",
    cls_dormant: "dormant",
    cls_unavailable: "unavailable",
    cls_disabled: "disabled",
  },
  de: {
    of_exposed: (x, y) => `${x} von ${y} Entitäten freigegeben`,
    search: "Nach Name oder Entität suchen",
    all: "Alle", no_area: "Kein Bereich",
    readonly_note: "Nur lesen — nützlich für Alexa-Routinen, nicht per Sprache steuerbar",
    voice_domains: { light: "Lichter", switch: "Schalter", fan: "Ventilatoren", cover: "Rollläden", climate: "Klima", lock: "Schlösser", media_player: "Medienplayer", scene: "Szenen", script: "Skripte", vacuum: "Saugroboter", input_boolean: "Hilfsschalter", water_heater: "Warmwasser", humidifier: "Luftbefeuchter", group: "Gruppen" },
    ro_domains: { sensor: "Sensoren", binary_sensor: "Binärsensoren", automation: "Automationen", button: "Tasten", input_button: "Eingabetasten", alert: "Alarme", camera: "Kameras" },
    empty: "Keine Entität passt zum Filter",
    copied: "Kopiert",
    link_help: "Verknüpfungshilfe", copy: "Kopieren",
    gen_token: "Verknüpfungstoken erzeugen", generating: "Erzeuge…",
    link_title: "Dieses Home Assistant mit Alexa verknüpfen",
    link_step1: "Aktiviere in der Alexa-App den Skill «HassDNS Alexa» und melde dich an.",
    link_step2_pre: "Öffne", link_step2_post: "und füge diese Daten ein:",
    token_created: "Verknüpfungstoken erzeugt",
    edit_alias: "Alexa-Namen bearbeiten",
    alias_title: "Name für Alexa",
    alias_hint: "Das ist der Name, auf den Alexa hört. Kurz und gut sprechbar funktioniert am besten. Leer lassen, um den Entitätsnamen zu nutzen. Sage danach \"Alexa, entdecke Geräte\", um ihn zu übernehmen.",
    alias_save: "Speichern", alias_cancel: "Abbrechen",
    alias_saved: "Gespeichert — sage \"Alexa, entdecke Geräte\", um ihn zu übernehmen",
    del_entity: "Entität aus Home Assistant löschen",
    del_title: "Entität löschen",
    del_body_dead: (n) => `„${n}" gehört zu einer Integration, die in deinem System nicht mehr geladen ist — solange das so ist, kann sie nicht zurückkehren. Löschen ist sichere Bereinigung.`,
    del_body_dormant: (n) => `„${n}" wird gerade von keiner Integration erstellt. Wenn sie ein historischer Rest ist (Gerät nicht mehr vorhanden, altes Duplikat, gelöschter Helfer), ist Löschen Bereinigung. Ist sie aber nur ausgeschaltet oder ohne Reichweite, erscheint sie bei der Rückkehr werkseitig neu — ohne deinen Namen, Bereich oder Verlauf. Nur löschen, wenn du sicher bist, dass es sie nicht mehr gibt.`,
    del_body_unavailable: (n) => `„${n}" gehört zu einem Gerät, das existiert, aber gerade nicht antwortet. Beim Löschen wird die Entität bei der Rückkehr des Geräts neu erstellt — ohne deinen Namen, Bereich oder Verlauf. Nur löschen, wenn das Gerät endgültig weg ist.`,
    del_body_disabled: (n) => `„${n}" ist deaktiviert. Beim Löschen kann die Entität aktiviert und ohne deine Konfiguration wiederkehren, falls das Gerät noch existiert.`,
    del_confirm: "Endgültig löschen",
    del_done: "Entität aus Home Assistant gelöscht",
    tip_blocked_active: "Nur nicht verfügbare oder veraltete Entitäten können gelöscht werden",
    tip_blocked_noreg: "Kein Registereintrag — wird über YAML oder die Integration verwaltet",
    cls_dead: "tot",
    cls_dormant: "ruhend",
    cls_unavailable: "nicht verfügbar",
    cls_disabled: "deaktiviert",
  },
  fr: {
    of_exposed: (x, y) => `${x} entités exposées sur ${y}`,
    search: "Rechercher par nom ou entité",
    all: "Toutes", no_area: "Sans zone",
    readonly_note: "Lecture seule — utiles pour les routines Alexa, non pilotables à la voix",
    voice_domains: { light: "Lumières", switch: "Interrupteurs", fan: "Ventilateurs", cover: "Volets", climate: "Climat", lock: "Serrures", media_player: "Médias", scene: "Scènes", script: "Scripts", vacuum: "Aspirateurs", input_boolean: "Interrupteurs virtuels", water_heater: "Chauffe-eau", humidifier: "Humidificateurs", group: "Groupes" },
    ro_domains: { sensor: "Capteurs", binary_sensor: "Capteurs binaires", automation: "Automatisations", button: "Boutons", input_button: "Boutons virtuels", alert: "Alertes", camera: "Caméras" },
    empty: "Aucune entité ne correspond au filtre",
    copied: "Copié",
    link_help: "Aide à la liaison", copy: "Copier",
    gen_token: "Générer le token de liaison", generating: "Génération…",
    link_title: "Lier ce Home Assistant à Alexa",
    link_step1: "Dans l'app Alexa, active la skill «HassDNS Alexa» et connecte-toi.",
    link_step2_pre: "Ouvre", link_step2_post: "et colle ces données :",
    token_created: "Token de liaison créé",
    edit_alias: "Modifier le nom pour Alexa",
    alias_title: "Nom pour Alexa",
    alias_hint: "C'est le nom qu'Alexa écoutera. Court et facile à dire, c'est mieux. Laisse vide pour utiliser le nom de l'entité. Dis ensuite « Alexa, découvre mes appareils » pour l'appliquer.",
    alias_save: "Enregistrer", alias_cancel: "Annuler",
    alias_saved: "Enregistré — dis « Alexa, découvre mes appareils » pour l'appliquer",
    del_entity: "Supprimer l'entité de Home Assistant",
    del_title: "Supprimer l'entité",
    del_body_dead: (n) => `« ${n} » appartient à une intégration qui n'est plus chargée dans ton système — tant que c'est le cas, elle ne peut pas revenir. La supprimer est un nettoyage sûr.`,
    del_body_dormant: (n) => `« ${n} » n'est créée par aucune intégration actuellement. Si c'est un reste historique (appareil que tu n'as plus, vieux doublon, helper supprimé), la supprimer est un nettoyage. Mais si c'est un appareil simplement éteint ou hors de portée, il réapparaîtra à zéro en revenant — sans ton nom, ta zone ni l'historique. Ne supprime que quand tu es sûr qu'elle n'existe plus.`,
    del_body_unavailable: (n) => `« ${n} » appartient à un appareil qui existe mais ne répond pas actuellement. Si tu la supprimes, l'entité sera recréée à zéro au retour de l'appareil — sans ton nom, ta zone ni l'historique. Ne supprime que si l'appareil est parti pour de bon.`,
    del_body_disabled: (n) => `« ${n} » est désactivée. Si tu la supprimes et que l'appareil existe encore, l'entité peut revenir activée et sans ta configuration.`,
    del_confirm: "Supprimer définitivement",
    del_done: "Entité supprimée de Home Assistant",
    tip_blocked_active: "Seules les entités indisponibles ou obsolètes peuvent être supprimées",
    tip_blocked_noreg: "Pas d'entrée au registre — gérée par YAML ou son intégration",
    cls_dead: "morte",
    cls_dormant: "en attente",
    cls_unavailable: "indisponible",
    cls_disabled: "désactivée",
  },
  it: {
    of_exposed: (x, y) => `${x} di ${y} entità esposte`,
    search: "Cerca per nome o entità",
    all: "Tutte", no_area: "Senza area",
    readonly_note: "Sola lettura — utili per le routine Alexa, non controllabili a voce",
    voice_domains: { light: "Luci", switch: "Interruttori", fan: "Ventilatori", cover: "Tapparelle", climate: "Clima", lock: "Serrature", media_player: "Media player", scene: "Scene", script: "Script", vacuum: "Aspirapolvere", input_boolean: "Interruttori virtuali", water_heater: "Scaldabagni", humidifier: "Umidificatori", group: "Gruppi" },
    ro_domains: { sensor: "Sensori", binary_sensor: "Sensori binari", automation: "Automazioni", button: "Pulsanti", input_button: "Pulsanti virtuali", alert: "Avvisi", camera: "Videocamere" },
    empty: "Nessuna entità corrisponde al filtro",
    copied: "Copiato",
    link_help: "Aiuto collegamento", copy: "Copia",
    gen_token: "Genera token di collegamento", generating: "Generazione…",
    link_title: "Collega questo Home Assistant ad Alexa",
    link_step1: "Nell'app Alexa, attiva la skill «HassDNS Alexa» e accedi.",
    link_step2_pre: "Apri", link_step2_post: "e incolla questi dati:",
    token_created: "Token di collegamento creato",
    edit_alias: "Modifica nome per Alexa",
    alias_title: "Nome per Alexa",
    alias_hint: "È il nome che Alexa ascolterà. Corto e facile da dire funziona meglio. Lascialo vuoto per usare il nome dell'entità. Poi di' «Alexa, rileva dispositivi» per applicarlo.",
    alias_save: "Salva", alias_cancel: "Annulla",
    alias_saved: "Salvato — di' «Alexa, rileva dispositivi» per applicarlo",
    del_entity: "Elimina entità da Home Assistant",
    del_title: "Elimina entità",
    del_body_dead: (n) => `«${n}» appartiene a un'integrazione non più caricata nel tuo sistema — finché è così, non può tornare. Eliminarla è pulizia sicura.`,
    del_body_dormant: (n) => `«${n}» non è creata da nessuna integrazione in questo momento. Se è un residuo storico (dispositivo che non hai più, vecchio duplicato, helper eliminato), eliminarla è pulizia. Ma se è un dispositivo semplicemente spento o fuori copertura, al ritorno riapparirà di fabbrica — senza nome, area né storico. Eliminala solo quando sei sicuro che non esista più.`,
    del_body_unavailable: (n) => `«${n}» appartiene a un dispositivo che esiste ma ora non risponde. Se la elimini, quando tornerà l'entità verrà ricreata da zero — senza nome, area né storico. Eliminala solo se il dispositivo se n'è andato per sempre.`,
    del_body_disabled: (n) => `«${n}» è disabilitata. Se la elimini e il dispositivo esiste ancora, l'entità può tornare abilitata e senza la tua configurazione.`,
    del_confirm: "Elimina definitivamente",
    del_done: "Entità eliminata da Home Assistant",
    tip_blocked_active: "Si possono eliminare solo entità non disponibili o obsolete",
    tip_blocked_noreg: "Nessuna voce nel registro — gestita da YAML o dalla sua integrazione",
    cls_dead: "morta",
    cls_dormant: "in attesa",
    cls_unavailable: "non disponibile",
    cls_disabled: "disabilitata",
  },
  pt: {
    of_exposed: (x, y) => `${x} de ${y} entidades expostas`,
    search: "Procurar por nome ou entidade",
    all: "Todas", no_area: "Sem área",
    readonly_note: "Só leitura — úteis para rotinas Alexa, não controláveis por voz",
    voice_domains: { light: "Luzes", switch: "Interruptores", fan: "Ventoinhas", cover: "Estores", climate: "Clima", lock: "Fechaduras", media_player: "Media players", scene: "Cenas", script: "Scripts", vacuum: "Aspiradores", input_boolean: "Interruptores virtuais", water_heater: "Termoacumuladores", humidifier: "Humidificadores", group: "Grupos" },
    ro_domains: { sensor: "Sensores", binary_sensor: "Sensores binários", automation: "Automações", button: "Botões", input_button: "Botões virtuais", alert: "Alertas", camera: "Câmaras" },
    empty: "Nenhuma entidade corresponde ao filtro",
    copied: "Copiado",
    link_help: "Ajuda de ligação", copy: "Copiar",
    gen_token: "Gerar token de ligação", generating: "A gerar…",
    link_title: "Ligar este Home Assistant à Alexa",
    link_step1: "Na app Alexa, ativa a skill «HassDNS Alexa» e inicia sessão.",
    link_step2_pre: "Abre", link_step2_post: "e cola estes dados:",
    token_created: "Token de ligação criado",
    edit_alias: "Editar nome para o Alexa",
    alias_title: "Nome para o Alexa",
    alias_hint: "É o nome que o Alexa vai ouvir. Curto e fácil de dizer funciona melhor. Deixa vazio para usar o nome da entidade. Depois diz «Alexa, descobre dispositivos» para aplicar.",
    alias_save: "Guardar", alias_cancel: "Cancelar",
    alias_saved: "Guardado — diz «Alexa, descobre dispositivos» para aplicar",
    del_entity: "Eliminar entidade do Home Assistant",
    del_title: "Eliminar entidade",
    del_body_dead: (n) => `«${n}» pertence a uma integração que já não está carregada no teu sistema — enquanto for assim, é impossível que volte. Eliminar é limpeza segura.`,
    del_body_dormant: (n) => `«${n}» não está a ser criada por nenhuma integração neste momento. Se for um resto histórico (dispositivo que já não tens, duplicado velho, helper eliminado), eliminar é limpeza. Mas se for um dispositivo simplesmente desligado ou sem cobertura, ao voltar reaparecerá de fábrica — sem o teu nome, área nem histórico. Elimina só quando tiveres a certeza de que já não existe.`,
    del_body_unavailable: (n) => `«${n}» pertence a um dispositivo que existe mas não responde agora. Se a eliminares, quando voltar a entidade será recriada de fábrica — sem o teu nome, área nem histórico. Elimina só se o dispositivo se foi para sempre.`,
    del_body_disabled: (n) => `«${n}» está desativada. Se a eliminares e o dispositivo ainda existir, a entidade pode voltar ativada e sem a tua configuração.`,
    del_confirm: "Eliminar definitivamente",
    del_done: "Entidade eliminada do Home Assistant",
    tip_blocked_active: "Só se podem eliminar entidades indisponíveis ou obsoletas",
    tip_blocked_noreg: "Sem entrada no registo — gerida por YAML ou pela sua integração",
    cls_dead: "morta",
    cls_dormant: "em espera",
    cls_unavailable: "indisponível",
    cls_disabled: "desativada",
  },
};

class HassdnsAlexaPanel extends LitElement {
  static properties = {
    hass: { attribute: false },
    narrow: { type: Boolean },
    _entities: { state: true },
    _link: { state: true },
    _q: { state: true },
    _area: { state: true },
    _showHelp: { state: true },
    _openRO: { state: true },
    _busy: { state: true },
    _editing: { state: true },
    _editValue: { state: true },
    _deleting: { state: true },
    _delBusy: { state: true },
  };

  constructor() {
    super();
    this._entities = [];
    this._link = null;
    this._q = "";
    this._area = "";
    this._showHelp = false;
    this._openRO = {};
    this._editing = null;
    this._editValue = "";
    this._deleting = null;
    this._delBusy = false;
  }

  get _t() {
    const lang = (this.hass && this.hass.language || "en").slice(0, 2);
    return I18N[lang] || I18N.en;
  }

  connectedCallback() {
    super.connectedCallback();
    this._load();
  }

  async _load() {
    const [ents, link] = await Promise.all([
      this.hass.callWS({ type: `${WS}/entities` }),
      this.hass.callWS({ type: `${WS}/link` }),
    ]);
    this._entities = ents.entities;
    this._link = link;
  }

  async _toggle(e) {
    const entity_id = e.currentTarget.dataset.eid;
    const ent = this._entities.find((x) => x.entity_id === entity_id);
    if (!ent) return;
    // Dead residue (no state at all) can never be discovered — exposing it
    // is meaningless, the card only exists so it can be deleted.
    if (["dead", "dormant", "disabled"].includes(ent.cls)) return;
    const expose = !ent.exposed;
    try {
      await this.hass.callWS({ type: `${WS}/set_expose`, entity_id, expose });
      ent.exposed = expose;
      this.requestUpdate();
    } catch (err) {
      this._toast(err.message || err.code || "Error");
    }
  }

  async _genToken() {
    this._busy = true;
    try {
      const res = await this.hass.callWS({ type: `${WS}/generate_token` });
      const token = res.token ?? res;
      this._link = { ...this._link, link_token: token };
      this._toast(this._t.token_created);
    } catch (err) {
      this._toast(err.message || err.code || "Token error");
    }
    this._busy = false;
  }

  _copy(e) {
    navigator.clipboard.writeText(e.currentTarget.dataset.text);
    this._toast(this._t.copied);
  }

  _openEdit(e) {
    e.stopPropagation();
    const entity_id = e.currentTarget.dataset.eid;
    const ent = this._entities.find((x) => x.entity_id === entity_id);
    if (!ent) return;
    this._editing = entity_id;
    this._editValue = ent.alexa_name || "";
    this.updateComplete.then(() => {
      const inp = this.shadowRoot.querySelector(".aminp");
      if (inp) inp.focus();
    });
  }

  _closeEdit() {
    this._editing = null;
  }

  _editKey(e) {
    if (e.key === "Enter") this._saveAlias();
    if (e.key === "Escape") this._closeEdit();
  }

  async _saveAlias() {
    const entity_id = this._editing;
    if (!entity_id) return;
    const ent = this._entities.find((x) => x.entity_id === entity_id);
    const name = this._editValue.trim();
    try {
      await this.hass.callWS({ type: `${WS}/set_entity_config`, entity_id, name });
      if (ent) ent.alexa_name = name;
      this._editing = null;
      this._toast(this._t.alias_saved);
      this.requestUpdate();
    } catch (err) {
      this._toast(err.message || err.code || "Error");
    }
  }

  _toast(text) {
    const el = this.shadowRoot.querySelector(".toast");
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(this._tt);
    this._tt = setTimeout(() => el.classList.remove("show"), 2200);
  }

  _openDelete(e) {
    e.stopPropagation();
    const entity_id = e.currentTarget.dataset.eid;
    if (!this._entities.some((x) => x.entity_id === entity_id)) return;
    this._deleting = entity_id;
  }

  _closeDelete() {
    if (this._delBusy) return;
    this._deleting = null;
  }

  async _confirmDelete() {
    const entity_id = this._deleting;
    if (!entity_id || this._delBusy) return;
    this._delBusy = true;
    try {
      await this.hass.callWS({ type: `${WS}/delete_entity`, entity_id });
      this._entities = this._entities.filter((x) => x.entity_id !== entity_id);
      this._deleting = null;
      this._toast(this._t.del_done);
    } catch (err) {
      this._toast(err.message || err.code || "Error");
    }
    this._delBusy = false;
  }

  get _visible() {
    const q = this._q.toLowerCase().trim();
    return this._entities.filter((e) => {
      if (this._area === "__none__") {
        if ((e.area || "") !== "") return false;
      } else if (this._area && (e.area || "") !== this._area) return false;
      if (q && !e.name.toLowerCase().includes(q) && !e.entity_id.includes(q)) return false;
      return true;
    });
  }

  get _noAreaCount() {
    return this._entities.filter((e) => !(e.area || "")).length;
  }

  get _areas() {
    const set = new Map();
    for (const e of this._entities) {
      const a = e.area || "";
      if (a) set.set(a, (set.get(a) || 0) + 1);
    }
    return [...set.entries()].sort((a, b) => b[1] - a[1]);
  }

  _groups(list, domains) {
    const groups = new Map();
    for (const e of list) {
      if (!domains.includes(e.domain)) continue;
      if (!groups.has(e.domain)) groups.set(e.domain, []);
      groups.get(e.domain).push(e);
    }
    for (const ents of groups.values()) {
      ents.sort((a, b) => a.name.localeCompare(b.name));
    }
    return [...groups.entries()].sort(
      (a, b) => DOMAIN_ORDER.indexOf(a[0]) - DOMAIN_ORDER.indexOf(b[0])
    );
  }

  _renderCard(e, readonly) {
    const t = this._t;
    const ghost = ["dead", "dormant", "disabled"].includes(e.cls);
    const deletable = ["dead", "dormant", "unavailable", "disabled"].includes(e.cls);
    const delTip = deletable ? t.del_entity
      : e.cls === "no_registry" ? t.tip_blocked_noreg : t.tip_blocked_active;
    const chip = e.cls === "dead" ? t.cls_dead
      : e.cls === "dormant" ? t.cls_dormant
      : e.cls === "unavailable" ? t.cls_unavailable
      : e.cls === "disabled" ? t.cls_disabled : "";
    return html`
      <div class="entw">
        <button class="ent ${e.exposed ? "on" : ""} ${readonly ? "ro" : ""} ${ghost ? "ghost" : ""}"
          data-eid=${e.entity_id}
          @click=${this._toggle} title=${e.entity_id}>
          <ha-icon icon=${e.icon || DOMAIN_ICONS[e.domain] || "mdi:eye"}></ha-icon>
          <span class="n">${e.name}</span>
          <span class="d">${e.area || this._t.no_area}</span>
          ${chip ? html`<span class="st ${e.cls}">${chip}</span>` : ""}
          ${e.alexa_name ? html`<span class="an">${e.alexa_name}</span>` : ""}
          ${!ghost ? html`<span class="sw ${e.exposed ? "on" : ""}"></span>` : ""}
        </button>
        ${!readonly && !ghost ? html`
          <button class="ed" data-eid=${e.entity_id} title=${t.edit_alias}
            @click=${this._openEdit}>
            <ha-icon icon="mdi:pencil"></ha-icon>
          </button>` : ""}
        <button class="del ${deletable ? "" : "dis"}" data-eid=${e.entity_id}
          title=${delTip}
          @click=${deletable ? this._openDelete : (ev) => ev.stopPropagation()}>
          <ha-icon icon="mdi:delete-outline"></ha-icon>
        </button>
      </div>`;
  }

  render() {
    const t = this._t;
    const exposed = this._entities.filter((e) => e.exposed).length;
    const vis = this._visible;
    const voiceGroups = this._groups(vis, VOICE_DOMAINS);
    const roGroups = this._groups(vis, READONLY_DOMAINS);
    const searching = this._q.trim() !== "" || this._area !== "";
    return html`
      <div class="page">
        <header>
          <img class="brand-logo" src="/api/hassdns_alexa/static/logo.png" alt="HassDNS" />
          <div class="h-text">
            <h1>HassDNS Alexa</h1>
            <p class="sub">${t.of_exposed(exposed, this._entities.length)}</p>
          </div>
          <div class="searchbox">
            <ha-icon icon="mdi:magnify"></ha-icon>
            <input class="search" type="text" .value=${this._q}
              placeholder=${t.search}
              @input=${(e) => (this._q = e.target.value)} />
          </div>
          <button class="ibtn help" title=${t.link_help}
            @click=${() => (this._showHelp = !this._showHelp)}>
            <ha-icon icon="mdi:link-variant"></ha-icon>
          </button>
        </header>

        ${this._areas.length || this._noAreaCount ? html`
          <div class="chips">
            <button class="chip ${this._area === "" ? "sel" : ""}"
              @click=${() => (this._area = "")}>${t.all}</button>
            ${this._areas.map(([a, n]) => html`
              <button class="chip ${this._area === a ? "sel" : ""}"
                @click=${() => (this._area = this._area === a ? "" : a)}>${a} <span>${n}</span></button>`)}
            ${this._noAreaCount ? html`
              <button class="chip ${this._area === "__none__" ? "sel" : ""}"
                @click=${() => (this._area = this._area === "__none__" ? "" : "__none__")}>${t.no_area} <span>${this._noAreaCount}</span></button>` : ""}
          </div>` : ""}

        ${this._showHelp && this._link
          ? html`<div class="linkbox card">
              <h2>${t.link_title}</h2>
              <ol>
                <li>${t.link_step1}</li>
                <li>${t.link_step2_pre} <a href="${this._link.cloud_url}" target="_blank">${this._link.cloud_url}</a>
                    ${t.link_step2_post}</li>
              </ol>
              <div class="row">
                <span class="lbl">URL</span>
                <code>${this._link.ha_url}</code>
                <button class="ibtn" title=${t.copy}
                  data-text=${this._link.ha_url} @click=${this._copy}>
                  <ha-icon icon="mdi:content-copy"></ha-icon>
                </button>
              </div>
              ${this._link.link_token
                ? html`<div class="row">
                    <span class="lbl">Token</span>
                    <code class="tok">${this._link.link_token}</code>
                    <button class="ibtn" title=${t.copy}
                      data-text=${this._link.link_token} @click=${this._copy}>
                      <ha-icon icon="mdi:content-copy"></ha-icon>
                    </button>
                  </div>`
                : html`<button class="gen" ?disabled=${this._busy}
                    @click=${this._genToken}>${this._busy ? t.generating : t.gen_token}</button>`}
            </div>`
          : ""}

        ${voiceGroups.map(
          ([domain, ents]) => html`
            <section>
              <h3>${(t.voice_domains[domain]) || domain} <span>${ents.length}</span></h3>
              <div class="grid">${ents.map((e) => this._renderCard(e, false))}</div>
            </section>`
        )}

        ${roGroups.map(
          ([domain, ents]) => {
            const open = searching || this._openRO[domain];
            return html`
            <section class="rosec">
              <h3 class="roh" @click=${() => (this._openRO = { ...this._openRO, [domain]: !open })}>
                <ha-icon icon=${open ? "mdi:chevron-down" : "mdi:chevron-right"}></ha-icon>
                ${(t.ro_domains[domain]) || domain} <span>${ents.length}</span>
                <em>${t.readonly_note}</em>
              </h3>
              ${open ? html`<div class="grid">${ents.map((e) => this._renderCard(e, true))}</div>` : ""}
            </section>`;
          }
        )}

        ${!voiceGroups.length && !roGroups.length
          ? html`<p class="empty">${t.empty}</p>` : ""}

        ${this._editing ? html`
          <div class="mback" @click=${this._closeEdit}>
            <div class="modal" @click=${(e) => e.stopPropagation()}>
              <h2>${t.alias_title}</h2>
              ${(() => {
                const ent = this._entities.find((x) => x.entity_id === this._editing);
                return html`<input class="aminp" type="text" .value=${this._editValue}
                  placeholder=${ent ? ent.name : ""}
                  @input=${(e) => (this._editValue = e.target.value)}
                  @keydown=${this._editKey} />`;
              })()}
              <p class="ahint">${t.alias_hint}</p>
              <div class="mrow">
                <button class="mcancel" @click=${this._closeEdit}>${t.alias_cancel}</button>
                <button class="msave" @click=${this._saveAlias}>${t.alias_save}</button>
              </div>
            </div>
          </div>` : ""}

        ${this._deleting ? html`
          <div class="mback" @click=${this._closeDelete}>
            <div class="modal" @click=${(e) => e.stopPropagation()}>
              <h2>${t.del_title}</h2>
              ${(() => {
                const ent = this._entities.find((x) => x.entity_id === this._deleting);
                if (!ent) return "";
                const body = ent.cls === "dead" ? t.del_body_dead
                  : ent.cls === "dormant" ? t.del_body_dormant
                  : ent.cls === "disabled" ? t.del_body_disabled : t.del_body_unavailable;
                return html`<p class="dbody ${ent.cls === "dead" ? "" : "warn"}">${body(ent.name)}</p>`;
              })()}
              <div class="mrow">
                <button class="mcancel" @click=${this._closeDelete}>${t.alias_cancel}</button>
                <button class="mdel" ?disabled=${this._delBusy}
                  @click=${this._confirmDelete}>${t.del_confirm}</button>
              </div>
            </div>
          </div>` : ""}

        <div class="toast"></div>
      </div>
    `;
  }

  static styles = css`
    :host { display: block; height: 100%; overflow-y: auto;
      background: var(--primary-background-color); color: var(--primary-text-color); }
    .page { max-width: 1100px; margin: 0 auto; padding: 16px 20px 80px; }
    header { display: flex; align-items: center; gap: 14px; padding: 6px 0 14px; flex-wrap: wrap; }
    .brand-logo { width: 40px; height: 40px; border-radius: 9px; flex: none; }
    .h-text { flex: 1; min-width: 150px; }
    h1 { font-size: 22px; font-weight: 600; margin: 0; }
    .sub { color: var(--secondary-text-color); font-size: 13px; margin: 2px 0 0; }
    .searchbox { display: flex; align-items: center; gap: 8px; width: 300px; max-width: 100%;
      background: var(--card-background-color); border: 1px solid var(--divider-color);
      border-radius: 10px; padding: 0 12px; height: 40px; box-sizing: border-box; }
    .searchbox:focus-within { border-color: var(--primary-color); }
    .searchbox ha-icon { --mdc-icon-size: 18px; color: var(--secondary-text-color); flex: none; }
    .search { flex: 1; min-width: 0; border: none; outline: none; background: transparent;
      color: var(--primary-text-color); font-size: 14px; font-family: inherit; height: 100%; }
    .search::placeholder { color: var(--secondary-text-color); opacity: .8; }
    .ibtn { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px;
      border: none; border-radius: 50%; background: transparent; cursor: pointer; padding: 0;
      color: var(--secondary-text-color); flex: none; }
    .ibtn:hover { background: var(--divider-color); color: var(--primary-color); }
    .ibtn ha-icon { --mdc-icon-size: 20px; }
    .chips { display: flex; flex-wrap: wrap; gap: 8px; padding: 2px 0 16px; }
    .chip { border: 1px solid var(--divider-color); background: var(--card-background-color);
      color: var(--primary-text-color); border-radius: 999px; padding: 6px 13px; font-size: 13px;
      cursor: pointer; font-family: inherit; }
    .chip span { color: var(--secondary-text-color); font-size: 11px; margin-left: 3px; }
    .chip.sel { background: var(--primary-color); color: var(--text-primary-color, #fff); border-color: var(--primary-color); }
    .chip.sel span { color: inherit; opacity: .75; }
    section { margin-bottom: 22px; }
    h3 { font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: .6px;
      color: var(--secondary-text-color); margin: 0 0 10px; display: flex; align-items: center; gap: 7px; }
    h3 span { background: var(--divider-color); border-radius: 8px; padding: 1px 7px; font-size: 11px; }
    h3 em { font-style: normal; text-transform: none; letter-spacing: 0; font-weight: 400; font-size: 12px; opacity: .85; }
    .roh { cursor: pointer; user-select: none; }
    .roh ha-icon { --mdc-icon-size: 18px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(215px, 1fr)); gap: 10px; }
    .ent { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 5px;
      text-align: left; padding: 13px 14px 12px; border-radius: 12px; cursor: pointer; font-family: inherit;
      border: 1px solid var(--divider-color); background: var(--card-background-color);
      color: var(--primary-text-color); }
    .ent:hover { border-color: var(--primary-color); }
    .ent.on { border-color: var(--primary-color); box-shadow: inset 0 0 0 1px var(--primary-color); }
    .ent ha-icon { --mdc-icon-size: 21px; color: var(--secondary-text-color); }
    .ent.on ha-icon { color: var(--primary-color); }
    .ent.ro { opacity: .8; }
    .n { font-size: 14px; font-weight: 500; line-height: 1.25; overflow: hidden; display: -webkit-box;
      -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
    .d { font-size: 11.5px; color: var(--secondary-text-color); }
    .sw { position: absolute; top: 11px; right: 11px; width: 26px; height: 15px; border-radius: 999px;
      background: var(--divider-color); transition: background .15s; }
    .sw::after { content: ""; position: absolute; top: 2px; left: 2px; width: 11px; height: 11px;
      border-radius: 50%; background: var(--card-background-color); transition: transform .15s; }
    .sw.on { background: var(--primary-color); }
    .sw.on::after { transform: translateX(11px); }
    .entw { position: relative; display: flex; }
    .entw .ent { flex: 1; width: 100%; }
    .ed { position: absolute; bottom: 6px; right: 6px; width: 24px; height: 24px; border: none;
      border-radius: 50%; background: transparent; cursor: pointer; padding: 0; opacity: .38;
      color: var(--secondary-text-color); display: inline-flex; align-items: center; justify-content: center; }
    .ed:hover { opacity: 1; background: var(--divider-color); color: var(--primary-color); }
    .ed ha-icon { --mdc-icon-size: 13px; }
    .an { font-size: 11px; color: var(--primary-color); font-weight: 500; opacity: .9;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%; }
    .ent.ghost { opacity: .55; cursor: default; }
    .ent.ghost:hover { border-color: var(--divider-color); }
    .st { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: .4px;
      border-radius: 6px; padding: 1px 7px; background: var(--divider-color);
      color: var(--secondary-text-color); }
    .st.unavailable { color: var(--warning-color, #b26a00); }
    .del { position: absolute; bottom: 6px; right: 32px; width: 24px; height: 24px; border: none;
      border-radius: 50%; background: transparent; cursor: pointer; padding: 0; opacity: .38;
      color: var(--secondary-text-color); display: inline-flex; align-items: center; justify-content: center; }
    .del:hover { opacity: 1; background: var(--divider-color); color: var(--error-color, #db4437); }
    .del.dis { opacity: .13; cursor: not-allowed; }
    .del.dis:hover { background: transparent; color: var(--secondary-text-color); }
    .del ha-icon { --mdc-icon-size: 13px; }
    .dbody { font-size: 13.5px; line-height: 1.55; margin: 0 0 16px; color: var(--primary-text-color); }
    .dbody.warn { color: var(--warning-color, #b26a00); }
    .mdel { border: none; border-radius: 9px; padding: 9px 18px; font-size: 14px;
      cursor: pointer; font-family: inherit;
      background: var(--error-color, #db4437); color: #fff; }
    .mdel:disabled { opacity: .5; cursor: default; }
    .mback { position: fixed; inset: 0; background: rgba(0,0,0,.5); z-index: 20;
      display: flex; align-items: center; justify-content: center; padding: 20px; }
    .modal { background: var(--card-background-color); border: 1px solid var(--divider-color);
      border-radius: 14px; padding: 22px 22px 18px; width: 420px; max-width: 100%;
      box-shadow: 0 8px 30px rgba(0,0,0,.35); }
    .modal h2 { font-size: 17px; font-weight: 600; margin: 0 0 14px; }
    .aminp { width: 100%; box-sizing: border-box; border: 1px solid var(--divider-color);
      border-radius: 10px; background: var(--secondary-background-color, rgba(0,0,0,.1));
      color: var(--primary-text-color); font-size: 15px; font-family: inherit;
      padding: 11px 13px; outline: none; }
    .aminp:focus { border-color: var(--primary-color); }
    .ahint { font-size: 12.5px; color: var(--secondary-text-color); line-height: 1.5; margin: 12px 0 16px; }
    .mrow { display: flex; justify-content: flex-end; gap: 10px; }
    .msave, .mcancel { border: none; border-radius: 9px; padding: 9px 18px; font-size: 14px;
      cursor: pointer; font-family: inherit; }
    .msave { background: var(--primary-color); color: var(--text-primary-color, #fff); }
    .mcancel { background: transparent; color: var(--secondary-text-color);
      border: 1px solid var(--divider-color); }
    .mcancel:hover { color: var(--primary-text-color); }
    .empty { color: var(--secondary-text-color); text-align: center; padding: 40px 0; }
    .linkbox { border: 1px solid var(--divider-color); border-radius: 12px; padding: 16px 18px;
      margin-bottom: 20px; background: var(--card-background-color); }
    .linkbox h2 { font-size: 16px; margin: 0 0 8px; }
    .linkbox ol { margin: 0 0 10px 18px; color: var(--secondary-text-color); font-size: 14px; }
    .linkbox .row { display: flex; align-items: center; gap: 10px; margin-top: 8px; }
    .linkbox .lbl { font-size: 12px; color: var(--secondary-text-color); width: 44px; flex: none; }
    .linkbox code { flex: 1; font-size: 12px; background: var(--secondary-background-color, rgba(0,0,0,.12));
      padding: 7px 10px; border-radius: 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .gen { margin-top: 10px; border: none; border-radius: 9px; padding: 10px 18px; font-size: 14px;
      background: var(--primary-color); color: var(--text-primary-color, #fff); cursor: pointer; font-family: inherit; }
    .gen:disabled { opacity: .5; }
    .toast { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%) translateY(80px);
      background: var(--card-background-color); color: var(--primary-text-color);
      border: 1px solid var(--divider-color); border-radius: 10px; padding: 10px 18px; font-size: 14px;
      opacity: 0; transition: all .25s; pointer-events: none; z-index: 10; }
    .toast.show { transform: translateX(-50%) translateY(0); opacity: 1; }
    @media (max-width: 640px) { .searchbox { width: 100%; } .grid { grid-template-columns: 1fr 1fr; } }
  `;
}

customElements.define("hassdns-alexa-panel", HassdnsAlexaPanel);
