"""HTTPS-only Django settings for the public API behind Render's proxy."""

from django.core.exceptions import ImproperlyConfigured
from django.core.validators import URLValidator
from django.core.exceptions import ValidationError

from .base import *


def _values(name):
    return [value.strip() for value in os.getenv(name, '').split(',') if value.strip()]


DEBUG = False
if SECRET_KEY.startswith('django-insecure-') or len(SECRET_KEY) < 50 or len(set(SECRET_KEY)) < 5:
    raise ImproperlyConfigured('Set SECRET_KEY to a fresh random value of at least 50 characters.')

ALLOWED_HOSTS = _values('RENDER_EXTERNAL_HOSTNAME') + _values('ALLOWED_HOSTS')
if not ALLOWED_HOSTS or any('*' in host or '/' in host for host in ALLOWED_HOSTS):
    raise ImproperlyConfigured('Provide a Render hostname or explicit ALLOWED_HOSTS without schemes.')

SECURE_SSL_REDIRECT = True
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
# Leave preload off: the default Render hostname is a shared platform domain.
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = 'DENY'
CSRF_COOKIE_SECURE = True
SESSION_COOKIE_SECURE = True

# The first backend deploy can precede Vercel. Deny cross-origin access until configured.
CORS_ALLOW_ALL_ORIGINS = False
CORS_ALLOW_CREDENTIALS = False
CORS_URLS_REGEX = r'^/api/v1/'
CORS_ALLOWED_ORIGINS = []
_validate_url = URLValidator(schemes=['https'])
for origin in _values('FRONTEND_URL') + _values('CORS_ALLOWED_ORIGINS'):
    origin = origin.rstrip('/')
    try:
        _validate_url(origin)
    except ValidationError as exc:
        raise ImproperlyConfigured('Frontend origins must be valid HTTPS URLs.') from exc
    parsed = urlparse(origin)
    if parsed.username is not None or parsed.path or parsed.query or parsed.fragment or '*' in origin:
        raise ImproperlyConfigured('Use exact frontend origins without credentials, paths or wildcards.')
    CORS_ALLOWED_ORIGINS.append(origin)

# API requests use bearer tokens. The Django admin remains same-origin.
MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'corsheaders.middleware.CorsMiddleware',
    *MIDDLEWARE[2:],
]
STORAGES = {
    **STORAGES,
    'staticfiles': {'BACKEND': 'whitenoise.storage.CompressedManifestStaticFilesStorage'},
}

DATABASES['default'].update(CONN_MAX_AGE=60, CONN_HEALTH_CHECKS=True)
CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.db.DatabaseCache',
        'LOCATION': 'django_cache',
        'KEY_PREFIX': 'codecache',
        'OPTIONS': {'MAX_ENTRIES': 5000},
    },
}

LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'handlers': {'console': {'class': 'logging.StreamHandler'}},
    'root': {'handlers': ['console'], 'level': 'INFO'},
    'loggers': {
        'django': {'handlers': ['console'], 'level': 'WARNING', 'propagate': False},
    },
}

SIMPLE_JWT = {
    **SIMPLE_JWT,
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=30),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=1),
}
