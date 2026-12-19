"""Migration assistant for users coming from the native YAML alexa integration.

When `alexa:` exists in configuration.yaml, the native SmartHomeView wins the
/api/alexa/smart_home route (whichever registers first keeps it) and this
integration's panel silently controls nothing — the exact trap the first
production user hit. The integration can't remove the YAML (no API to write
user config, by design), so the next best thing:

1. Detect the native config at setup.
2. Once HA has started (entities exist by then), resolve the YAML filter with
   the exact same entityfilter machinery the native integration uses and
   import the matching entities into the expose store — but only when the
   store is completely empty (a real migration, never overriding choices).
3. Raise a non-persistent repair issue explaining what happens and how to
   finish the migration (delete the alexa: section + restart). Non-persistent
   so it disappears by itself on the first boot without the YAML.
"""

from __future__ import annotations

import logging

import voluptuous as vol

from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entityfilter, entity_registry as er, issue_registry as ir

from .const import DATA_CONFIG, DOMAIN, SUPPORTED_DOMAINS

_LOGGER = logging.getLogger(__name__)

ALEXA_DOMAIN = "alexa"
CONF_SMART_HOME = "smart_home"
CONF_FILTER = "filter"
CONF_INCLUDE_ENTITIES = "include_entities"

ISSUE_YAML = "native_alexa_yaml"
ISSUE_YAML_IMPORTED = "native_alexa_yaml_imported"


@callback
def async_detect_native_alexa(hass: HomeAssistant, config: dict) -> bool:
    """Arm the migration assistant if native alexa smart_home exists in YAML.

    Returns True when native alexa was detected (so async_setup can log the
    collision next to the view registration).
    """
    alexa_yaml = config.get(ALEXA_DOMAIN)
    if not isinstance(alexa_yaml, dict) or CONF_SMART_HOME not in alexa_yaml:
        return False

    @callback
    def _on_started(_event) -> None:
        hass.async_create_task(_async_import_and_report(hass, alexa_yaml))

    hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STARTED, _on_started)
    return True


async def _async_import_and_report(hass: HomeAssistant, alexa_yaml: dict) -> None:
    """Import YAML-exposed entities into an empty store, then raise the issue."""
    cfg = hass.data.get(DOMAIN, {}).get(DATA_CONFIG)

    # smart_home: with no keys parses as None — same semantics as {}
    smart_home_cfg = alexa_yaml.get(CONF_SMART_HOME) or {}
    raw_filter = smart_home_cfg.get(CONF_FILTER) or {}

    # Depending on setup order the alexa domain may already have been
    # validated — in which case the filter arrives as a ready EntityFilter
    # instead of the raw YAML dict. Accept both.
    if isinstance(raw_filter, entityfilter.EntityFilter):
        ent_filter = raw_filter
    elif isinstance(raw_filter, dict):
        try:
            ent_filter = entityfilter.FILTER_SCHEMA(raw_filter)
        except vol.Invalid as err:
            _LOGGER.warning(
                "Native alexa filter could not be parsed (%s) — falling back to the raw include_entities list",
                err,
            )
            ent_filter = None
    else:
        ent_filter = None

    count = 0
    if cfg is not None and cfg.expose_store is not None and not cfg.exposed:
        # Entities must exist either in the state machine or in the registry:
        # registry covers real devices temporarily unavailable at boot, and
        # dead YAML lines (deleted scripts/devices) match neither — exactly
        # the garbage we don't want to import.
        registry_ids = {
            entry.entity_id for entry in er.async_get(hass).entities.values()
        }
        candidates = {state.entity_id for state in hass.states.async_all()} | registry_ids

        if ent_filter is not None:
            imported = sorted(eid for eid in candidates if ent_filter(eid))
        elif isinstance(raw_filter, dict):
            include = raw_filter.get(CONF_INCLUDE_ENTITIES) or []
            imported = sorted(eid for eid in include if eid in candidates)
        else:
            imported = []

        # Entities of domains Alexa can't represent would be invisible
        # exposures — the panel never lists them and they never serialize.
        before = len(imported)
        imported = [
            eid for eid in imported
            if eid.split(".", 1)[0] in SUPPORTED_DOMAINS
        ]
        if (dropped := before - len(imported)) > 0:
            _LOGGER.info(
                "Skipped %d YAML entities of domains Alexa cannot represent",
                dropped,
            )

        if imported:
            for entity_id in imported:
                cfg.exposed[entity_id] = True
            await cfg.expose_store.async_save(cfg.exposed)
            count = len(imported)
            _LOGGER.warning(
                "Native alexa YAML detected — imported %d entities into the "
                "HassDNS panel as migration starting point. The panel stays "
                "inoperative until the alexa: section is removed from "
                "configuration.yaml and Home Assistant is restarted",
                count,
            )
    elif cfg is not None and cfg.exposed:
        _LOGGER.warning(
            "Native alexa YAML detected but the panel already has its own "
            "exposure selection — nothing imported. The alexa: section in "
            "configuration.yaml shadows the panel until removed"
        )

    if count:
        ir.async_create_issue(
            hass,
            DOMAIN,
            ISSUE_YAML_IMPORTED,
            is_fixable=False,
            is_persistent=False,
            severity=ir.IssueSeverity.WARNING,
            translation_key=ISSUE_YAML_IMPORTED,
            translation_placeholders={"count": str(count)},
        )
    else:
        ir.async_create_issue(
            hass,
            DOMAIN,
            ISSUE_YAML,
            is_fixable=False,
            is_persistent=False,
            severity=ir.IssueSeverity.WARNING,
            translation_key=ISSUE_YAML,
        )
