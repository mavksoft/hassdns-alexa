"""HassDNS Alexa — exposes Home Assistant entities to Alexa via ha-cloud.es."""

from __future__ import annotations

import logging
from datetime import timedelta

import voluptuous as vol

from homeassistant.auth.const import GROUP_ID_USER
from homeassistant.auth.models import TOKEN_TYPE_SYSTEM
from homeassistant.components import frontend, websocket_api
from homeassistant.components.alexa.smart_home import SmartHomeView
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import (
    area_registry as ar,
    config_validation as cv,
    device_registry as dr,
    entity_registry as er,
    storage,
)

from .alexa_config import HassdnsAlexaConfig
from .migration import async_detect_native_alexa
from .const import (
    CONF_LINK_RT_ID,
    CONF_LINK_TOKEN,
    CONF_LINK_USER_ID,
    DATA_CONFIG,
    DOMAIN,
    ENTITY_CFG_STORAGE_KEY,
    PANEL_ICON,
    PANEL_TITLE,
    PANEL_URL_PATH,
    STORAGE_KEY,
    STORAGE_VERSION,
    SUPPORTED_DOMAINS,
    WS_TYPE_DELETE_ENTITY,
    WS_TYPE_ENTITIES,
    WS_TYPE_GENERATE_TOKEN,
    WS_TYPE_LINK,
    WS_TYPE_SET_ENTITY_CONFIG,
    WS_TYPE_SET_EXPOSE,
)

_LOGGER = logging.getLogger(__name__)

# The link token belongs to a dedicated non-admin system user, so the
# third-party cloud only ever gets entity-level access.
LINK_USER_NAME = "HassDNS Alexa"
LINK_TOKEN_DAYS = 3650


async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    """Set up the integration once (view + websocket + statics)."""
    cfg = HassdnsAlexaConfig(hass)
    await cfg.async_initialize()
    hass.data.setdefault(DOMAIN, {})[DATA_CONFIG] = cfg

    # The view is registered once: aiohttp refuses a second POST route for
    # the same path, so it cannot live in async_setup_entry. The config
    # resolves the current entry lazily. If the native alexa YAML got the
    # route first this registration may clash — never let that kill the
    # panel/websockets: voice keeps working via YAML until the user finishes
    # the migration the repair issue guides them through.
    try:
        hass.http.register_view(SmartHomeView(cfg))
    except Exception:  # noqa: BLE001 — aiohttp RuntimeError on duplicate route
        _LOGGER.warning(
            "Could not register the smart home view — another alexa "
            "integration already owns /api/alexa/smart_home; the panel stays "
            "usable for selection until the native YAML is removed"
        )

    if async_detect_native_alexa(hass, config):
        _LOGGER.warning(
            "Native alexa configuration detected in YAML — it shadows this "
            "integration's smart home endpoint until removed"
        )

    websocket_api.async_register_command(hass, ws_entities)
    websocket_api.async_register_command(hass, ws_set_expose)
    websocket_api.async_register_command(hass, ws_link)
    websocket_api.async_register_command(hass, ws_generate_token)
    websocket_api.async_register_command(hass, ws_set_entity_config)
    websocket_api.async_register_command(hass, ws_delete_entity)

    await hass.http.async_register_static_paths(
        [
            StaticPathConfig(
                f"/api/{DOMAIN}/static/hassdns-alexa-panel.js",
                hass.config.path(
                    "custom_components", DOMAIN, "frontend/hassdns-alexa-panel.js"
                ),
                cache_headers=False,
            ),
            StaticPathConfig(
                f"/api/{DOMAIN}/static/logo.png",
                hass.config.path("custom_components", DOMAIN, "frontend/logo.png"),
                cache_headers=True,
            ),
        ]
    )
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up HassDNS Alexa from a config entry."""
    expose_store = storage.Store(
        hass, STORAGE_VERSION, f"{STORAGE_KEY}.{entry.entry_id}"
    )
    exposed: dict[str, bool] = (await expose_store.async_load()) or {}
    entity_cfg_store = storage.Store(
        hass, STORAGE_VERSION, f"{ENTITY_CFG_STORAGE_KEY}.{entry.entry_id}"
    )
    entity_config: dict[str, dict] = (await entity_cfg_store.async_load()) or {}
    hass.data.setdefault(DOMAIN, {})[entry.entry_id] = {
        "exposed": exposed,
        "expose_store": expose_store,
        "entity_config": entity_config,
        "entity_config_store": entity_cfg_store,
    }

    cfg: HassdnsAlexaConfig = hass.data[DOMAIN][DATA_CONFIG]
    if cfg.should_report_state:
        await cfg.async_enable_proactive_mode()

    frontend.async_register_built_in_panel(
        hass,
        component_name="custom",
        sidebar_title=PANEL_TITLE,
        sidebar_icon=PANEL_ICON,
        frontend_url_path=PANEL_URL_PATH,
        config={
            "_panel_custom": {
                "name": "hassdns-alexa-panel",
                "module_url": f"/api/{DOMAIN}/static/hassdns-alexa-panel.js?v={_PANEL_VERSION}",
            }
        },
        require_admin=True,
    )
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload."""
    data = hass.data.get(DOMAIN, {})
    data.pop(entry.entry_id, None)
    if cfg := data.get(DATA_CONFIG):
        await cfg.async_disable_proactive_mode()
        cfg.async_deinitialize()
    frontend.async_remove_panel(hass, PANEL_URL_PATH)
    return True


async def async_remove_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Revoke the link token, remove the dedicated user and wipe storage."""
    if rt_id := entry.data.get(CONF_LINK_RT_ID):
        if rt := hass.auth.async_get_refresh_token(rt_id):
            hass.auth.async_remove_refresh_token(rt)
    if user_id := entry.data.get(CONF_LINK_USER_ID):
        if user := await hass.auth.async_get_user(user_id):
            await hass.auth.async_remove_user(user)
    await storage.Store(
        hass, STORAGE_VERSION, f"{STORAGE_KEY}.{entry.entry_id}"
    ).async_remove()
    await storage.Store(
        hass, STORAGE_VERSION, f"{ENTITY_CFG_STORAGE_KEY}.{entry.entry_id}"
    ).async_remove()


def _cfg(hass: HomeAssistant) -> HassdnsAlexaConfig | None:
    return hass.data.get(DOMAIN, {}).get(DATA_CONFIG)


def _read_panel_version() -> str:
    """Version del manifest para cache-busting del panel (los navegadores
    cachean los modulos de paneles custom agresivamente; sin esto, tras cada
    actualizacion los usuarios ven el panel viejo — paso en produccion)."""
    try:
        import json as _json
        from pathlib import Path as _Path
        return _json.loads(
            (_Path(__file__).parent / "manifest.json").read_text()
        ).get("version", "0")
    except Exception:
        return "0"


_PANEL_VERSION = _read_panel_version()


def _is_supported(entity_id: str) -> bool:
    return entity_id.split(".", 1)[0] in SUPPORTED_DOMAINS


# Cleanup classification (panel delete feature). Hard lesson from production
# data: a `restored` placeholder does NOT mean dead — offline wifi devices
# wear it too (their integration only creates the entity object when the
# device is seen at setup). The only certain death certificates are a
# platform integration no longer loaded or a config entry that no longer
# exists. Everything else not currently provided is a judgment call that
# belongs to the user, and the panel copy must say exactly that.
#   dead        — death certificate: platform integration not loaded or its
#                 config entry gone. Cannot come back while that's true.
#   dormant     — not provided right now (restored placeholder or no state)
#                 but its integration is alive: historic residue OR a device
#                 that is merely off. User judgment, honest copy.
#   disabled    — user-disabled: no state by design.
#   unavailable — integration still provides it, device offline/quiet.
#   active      — live entity: deletion blocked.
#   no_registry — state-only entity (YAML/manual): nothing to delete via API.
def _classify(hass, entry, state) -> str:
    """Classify one entity for the cleanup feature."""
    if entry is None:
        return "no_registry"
    restored = state is not None and state.attributes.get("restored")
    if state is not None and not restored:
        if state.state in ("unavailable", "unknown"):
            return "unavailable"
        return "active"
    # From here the entity is not provided right now.
    if entry.disabled_by:
        return "disabled"
    if entry.platform and entry.platform not in hass.config.components:
        return "dead"
    if entry.config_entry_id and (
        hass.config_entries.async_get_entry(entry.config_entry_id) is None
    ):
        return "dead"
    return "dormant"


def _area_of(entry, dev_reg, areas) -> str:
    """Resolve the display area of a registry entry (entity or its device)."""
    if entry is None:
        return ""
    area_id = entry.area_id
    if not area_id and entry.device_id:
        dev = dev_reg.async_get(entry.device_id)
        area_id = dev.area_id if dev else None
    return areas.get(area_id, "")


@callback
@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): WS_TYPE_ENTITIES})
def ws_entities(hass, connection, msg):
    """List entities with expose state and cleanup classification.

    Besides live states, registry entries without any state are included —
    those are exactly the dead residue the panel cleanup exists for.
    """
    cfg = _cfg(hass)
    if cfg is None or cfg.expose_store is None:
        connection.send_error(msg["id"], "not_loaded", "Integration not loaded")
        return
    ent_reg = er.async_get(hass)
    dev_reg = dr.async_get(hass)
    area_reg = ar.async_get(hass)
    areas = {a.id: a.name for a in area_reg.async_list_areas()}
    items = []
    ent_cfg = cfg.entity_config
    seen: set[str] = set()
    for state in hass.states.async_all():
        eid = state.entity_id
        if not _is_supported(eid):
            continue
        seen.add(eid)
        entry = ent_reg.async_get(eid)
        items.append({
            "entity_id": eid,
            "name": state.name,
            "domain": eid.split(".", 1)[0],
            "icon": state.attributes.get("icon", ""),
            "area": _area_of(entry, dev_reg, areas),
            "exposed": bool(cfg.exposed.get(eid)),
            "alexa_name": (ent_cfg.get(eid) or {}).get("name", ""),
            "cls": _classify(hass, entry, state),
        })
    for entry in ent_reg.entities.values():
        eid = entry.entity_id
        if eid in seen or not _is_supported(eid):
            continue
        # Registry entry without a state machine state: dead residue,
        # dormant or user-disabled. All are listed so the panel can show
        # them ghosted and offer deletion where it makes sense.
        items.append({
            "entity_id": eid,
            "name": entry.name or entry.original_name or eid,
            "domain": eid.split(".", 1)[0],
            "icon": entry.icon or entry.original_icon or "",
            "area": _area_of(entry, dev_reg, areas),
            "exposed": bool(cfg.exposed.get(eid)),
            "alexa_name": (ent_cfg.get(eid) or {}).get("name", ""),
            "cls": _classify(hass, entry, None),
        })
    items.sort(key=lambda i: (i["area"], i["domain"], i["name"]))
    connection.send_result(msg["id"], {"entities": items})


@callback
@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_TYPE_DELETE_ENTITY,
        vol.Required("entity_id"): cv.entity_id,
    }
)
def ws_delete_entity(hass, connection, msg):
    """Delete one entity's registry entry — real cleanup inside Home Assistant.

    Guardrails: only dead / dormant / disabled / unavailable entities can be deleted.
    Active entities are blocked (the integration would re-create them at once
    or at the next reload, and the user would lose customizations for nothing).
    Entities without a registry entry cannot be deleted over the API at all.
    Store hygiene: the entity is unexposed and its Alexa alias dropped.
    """
    cfg = _cfg(hass)
    if cfg is None or cfg.expose_store is None:
        connection.send_error(msg["id"], "not_loaded", "Integration not loaded")
        return
    eid = msg["entity_id"]
    ent_reg = er.async_get(hass)
    entry = ent_reg.async_get(eid)
    if entry is None:
        connection.send_error(
            msg["id"],
            "no_registry",
            "Entity has no registry entry — it is managed by YAML or its integration",
        )
        return
    state = hass.states.get(eid)
    if _classify(hass, entry, state) == "active":
        connection.send_error(
            msg["id"],
            "entity_active",
            "Entity is active — deleting it would only lose its configuration",
        )
        return

    ent_reg.async_remove(eid)
    # A restored placeholder state is ours to collect as well; live states
    # (unavailable but integration-provided) belong to their integration.
    if state is not None and state.attributes.get("restored"):
        hass.states.async_remove(eid)

    if cfg.exposed.pop(eid, None) is not None:
        hass.async_create_task(cfg.expose_store.async_save(cfg.exposed))
    ent_cfg = cfg.entity_config
    if eid in ent_cfg:
        ent_cfg.pop(eid, None)
        if store := cfg._runtime.get("entity_config_store"):
            hass.async_create_task(store.async_save(ent_cfg))
    connection.send_result(msg["id"], {"entity_id": eid, "deleted": True})


@callback
@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_TYPE_SET_EXPOSE,
        vol.Required("entity_id"): cv.entity_id,
        vol.Required("expose"): bool,
    }
)
def ws_set_expose(hass, connection, msg):
    """Toggle exposure of one entity."""
    cfg = _cfg(hass)
    if cfg is None or cfg.expose_store is None:
        connection.send_error(msg["id"], "not_loaded", "Integration not loaded")
        return
    eid = msg["entity_id"]
    if msg["expose"]:
        cfg.exposed[eid] = True
    else:
        cfg.exposed.pop(eid, None)
    hass.async_create_task(cfg.expose_store.async_save(cfg.exposed))
    connection.send_result(msg["id"], {"entity_id": eid, "exposed": bool(cfg.exposed.get(eid))})


@callback
@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): WS_TYPE_SET_ENTITY_CONFIG,
        vol.Required("entity_id"): cv.entity_id,
        vol.Optional("name", default=""): str,
    }
)
def ws_set_entity_config(hass, connection, msg):
    """Set or clear the Alexa voice name (alias) of one entity.

    Empty name removes the override. The serializer picks it up through
    HassdnsAlexaConfig.entity_config — Amazon sees it as friendlyName on
    the next discovery.
    """
    cfg = _cfg(hass)
    if cfg is None or cfg.expose_store is None:
        connection.send_error(msg["id"], "not_loaded", "Integration not loaded")
        return
    eid = msg["entity_id"]
    name = " ".join(msg["name"].split())[:128]
    ent_cfg = cfg._runtime.get("entity_config")
    store = cfg._runtime.get("entity_config_store")
    if ent_cfg is None or store is None:
        connection.send_error(msg["id"], "not_loaded", "Integration not loaded")
        return
    if name:
        ent_cfg[eid] = {**ent_cfg.get(eid, {}), "name": name}
    else:
        ent_cfg.pop(eid, None)
    hass.async_create_task(store.async_save(ent_cfg))
    connection.send_result(msg["id"], {"entity_id": eid, "alexa_name": name})


@callback
@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): WS_TYPE_LINK})
def ws_link(hass, connection, msg):
    """Return the info the user needs for the ha-cloud.es linking page."""
    cfg = _cfg(hass)
    if cfg is None or cfg._entry is None:
        connection.send_error(msg["id"], "not_loaded", "Integration not loaded")
        return
    connection.send_result(msg["id"], cfg.link_info())


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): WS_TYPE_GENERATE_TOKEN})
@websocket_api.async_response
async def ws_generate_token(hass, connection, msg):
    """Create the link token on a dedicated non-admin system user.

    Rotates cleanly: the previous refresh token is revoked and the dedicated
    user is reused (or created) so it can be wiped in async_remove_entry.
    """
    entries = hass.config_entries.async_entries(DOMAIN)
    if not entries:
        connection.send_error(msg["id"], "not_loaded", "Integration not loaded")
        return
    entry = entries[0]

    if old_rt_id := entry.data.get(CONF_LINK_RT_ID):
        if old_rt := hass.auth.async_get_refresh_token(old_rt_id):
            hass.auth.async_remove_refresh_token(old_rt)

    user = None
    if user_id := entry.data.get(CONF_LINK_USER_ID):
        user = await hass.auth.async_get_user(user_id)
    if user is None:
        user = await hass.auth.async_create_system_user(
            LINK_USER_NAME, group_ids=[GROUP_ID_USER]
        )

    rt = await hass.auth.async_create_refresh_token(
        user,
        token_type=TOKEN_TYPE_SYSTEM,
        access_token_expiration=timedelta(days=LINK_TOKEN_DAYS),
    )
    token = hass.auth.async_create_access_token(rt)

    hass.config_entries.async_update_entry(
        entry,
        data={
            **entry.data,
            CONF_LINK_TOKEN: token,
            CONF_LINK_USER_ID: user.id,
            CONF_LINK_RT_ID: rt.id,
        },
    )
    connection.send_result(msg["id"], {"token": token})
