"""Constants for HassDNS Alexa."""

DOMAIN = "hassdns_alexa"

CONF_CLOUD_URL = "cloud_url"
CONF_TOKEN_ID = "token_id"
CONF_LINK_TOKEN = "link_token"
CONF_LINK_USER_ID = "link_user_id"
CONF_LINK_RT_ID = "link_refresh_token_id"
CONF_HA_URL = "ha_url"
CONF_LOCALE = "locale"

DEFAULT_CLOUD_URL = "https://ha-cloud.es"
DEFAULT_LOCALE = "en-US"

STORAGE_KEY = f"{DOMAIN}.expose"
STORAGE_VERSION = 1
ENTITY_CFG_STORAGE_KEY = f"{DOMAIN}.entity_config"

PANEL_URL_PATH = "hassdns-alexa"
PANEL_TITLE = "Alexa"
# mdi:amazon-alexa no existe en MDI v7 (marca eliminada) — el sidebar salía
# vacío en HA modernos. account-voice es lo más afín disponible.
PANEL_ICON = "mdi:account-voice"

DATA_CONFIG = "config"

WS_TYPE_ENTITIES = f"{DOMAIN}/entities"
WS_TYPE_SET_EXPOSE = f"{DOMAIN}/set_expose"
WS_TYPE_LINK = f"{DOMAIN}/link"
WS_TYPE_GENERATE_TOKEN = f"{DOMAIN}/generate_token"
WS_TYPE_SET_ENTITY_CONFIG = f"{DOMAIN}/set_entity_config"
WS_TYPE_DELETE_ENTITY = f"{DOMAIN}/delete_entity"

# Domains the Alexa Smart Home API understands
SUPPORTED_DOMAINS = {
    "alert", "automation", "binary_sensor", "button", "camera", "climate",
    "cover", "fan", "group", "humidifier", "input_boolean", "input_button",
    "light", "lock", "media_player", "scene", "script", "sensor",
    "switch", "vacuum", "water_heater",
}
