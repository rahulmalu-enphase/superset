# superset_config.py

CONTENT_SECURITY_POLICY_WARNING = False
CONTENT_SECURITY_POLICY_FRAME_ANCESTORS = "https://my-webapp.com"  # change to your domain

# Allow cross-origin requests from your webapp
ENABLE_CORS = True
CORS_OPTIONS = {
    "origins": ["https://my-webapp.com"],  # your webapp
    "supports_credentials": False
}

# Restrict allowed hostnames
SUPERSET_WEBSERVER_DOMAINS = ["superset.mycompany.com"]

# Enable embedded dashboards
FEATURE_FLAGS = {
    "EMBEDDED_SUPERSET": True,
    "DASHBOARD_FILTERS_EXPERIMENTAL": True,
    "DASHBOARD_NATIVE_FILTERS_SET": True,
    "DASHBOARD_NATIVE_FILTERS": True,
    "DASHBOARD_CROSS_FILTERS": True, # For cross-filtering between charts
    "ENABLE_TEMPLATE_PROCESSING": True
}

# Allow APIs to access data for public dashboards
PUBLIC_ROLE_LIKE_GAMMA = True
