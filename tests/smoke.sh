#!/usr/bin/env bash
# Prueba de humo de punta a punta contra una API en ejecución (local, CI o desplegada).
# Uso: BASE_URL=http://localhost:3000 ADMIN_EMAIL=... ADMIN_PASSWORD=... bash tests/smoke.sh
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:3000}"
API="$BASE_URL/api/v1"
: "${ADMIN_EMAIL:?Falta ADMIN_EMAIL}"
: "${ADMIN_PASSWORD:?Falta ADMIN_PASSWORD}"
STAMP="$(date +%s)$RANDOM"
PASS=0

# req MÉTODO RUTA ESTADO_ESPERADO [TOKEN] [CUERPO]  → deja la respuesta en $BODY
req() {
  local method="$1" path="$2" expected="$3" token="${4:-}" data="${5:-}"
  local args=(-s -o /tmp/smoke_body -w '%{http_code}' -X "$method" "$API$path" -H 'Content-Type: application/json')
  [[ -n "$token" ]] && args+=(-H "Authorization: Bearer $token")
  [[ -n "$data" ]] && args+=(-d "$data")
  local status; status="$(curl "${args[@]}")"
  BODY="$(cat /tmp/smoke_body)"
  if [[ "$status" != "$expected" ]]; then
    echo "FALLÓ: $method $path → $status (esperado $expected)"; echo "$BODY"; exit 1
  fi
  PASS=$((PASS + 1)); echo "ok  $method $path → $status"
}

curl -sf "$BASE_URL/api/health" | grep -q '"UP"' && echo "ok  GET /api/health"

# Autenticación
req POST /auth/login 401 "" '{"email":"'"$ADMIN_EMAIL"'","password":"incorrecta1"}'
req POST /auth/login 200 "" '{"email":"'"$ADMIN_EMAIL"'","password":"'"$ADMIN_PASSWORD"'"}'
ADMIN_TOKEN="$(jq -r .accessToken <<<"$BODY")"
req GET /carreras-taxi 401
req GET /auth/me 200 "$ADMIN_TOKEN"

# CRUD de usuarios (ADMIN)
MEMBER_EMAIL="member.$STAMP@carrerataxi.co"
req POST /users 400 "$ADMIN_TOKEN" '{"nombre":"Mi","email":"malo","password":"corta","rol":"MEMBER"}'
req POST /users 201 "$ADMIN_TOKEN" '{"nombre":"María Pérez Julio","email":"'"$MEMBER_EMAIL"'","password":"Maria2026","rol":"MEMBER"}'
MEMBER_ID="$(jq -r .id <<<"$BODY")"
jq -e 'has("password") or has("passwordHash") | not' <<<"$BODY" >/dev/null
req POST /users 409 "$ADMIN_TOKEN" '{"nombre":"Otra María","email":"'"$MEMBER_EMAIL"'","password":"Maria2026","rol":"MEMBER"}'
req GET /users 200 "$ADMIN_TOKEN"
req GET "/users/$MEMBER_ID" 200 "$ADMIN_TOKEN"
req PATCH "/users/$MEMBER_ID" 200 "$ADMIN_TOKEN" '{"nombre":"María Fernanda Pérez"}'

REVIEWER_EMAIL="reviewer.$STAMP@carrerataxi.co"
req POST /users 201 "$ADMIN_TOKEN" '{"nombre":"Rafael Revisor","email":"'"$REVIEWER_EMAIL"'","password":"Revisor2026","rol":"REVIEWER"}'
REVIEWER_ID="$(jq -r .id <<<"$BODY")"
PENDING_EMAIL="pending.$STAMP@carrerataxi.co"
req POST /users 201 "$ADMIN_TOKEN" '{"nombre":"Paula Pendiente","email":"'"$PENDING_EMAIL"'","password":"Pendiente2026","rol":"MEMBER","estado":"PENDING"}'
PENDING_ID="$(jq -r .id <<<"$BODY")"
req POST /auth/login 403 "" '{"email":"'"$PENDING_EMAIL"'","password":"Pendiente2026"}'

req POST /auth/login 200 "" '{"email":"'"$MEMBER_EMAIL"'","password":"Maria2026"}'
MEMBER_TOKEN="$(jq -r .accessToken <<<"$BODY")"
req POST /auth/login 200 "" '{"email":"'"$REVIEWER_EMAIL"'","password":"Revisor2026"}'
REVIEWER_TOKEN="$(jq -r .accessToken <<<"$BODY")"

# Permisos sobre usuarios
req GET /users 403 "$MEMBER_TOKEN"
req GET "/users/$MEMBER_ID" 200 "$MEMBER_TOKEN"
req GET "/users/$REVIEWER_ID" 403 "$MEMBER_TOKEN"
req PATCH "/users/$MEMBER_ID" 403 "$MEMBER_TOKEN" '{"rol":"ADMIN"}'

# CRUD de carreras
CARRERA='{"cliente":"Pedro Pérez Julio","taxi":"xmb-274","kilometros":7.5,"barrioInicio":"El Recreo","barrioLlegada":"Getsemaní","cantidadPasajeros":2,"taxista":"Juan Carlos Gómez","precio":15000,"duracionMinutos":30}'
req POST /carreras-taxi 201 "$MEMBER_TOKEN" "$CARRERA"
CARRERA_ID="$(jq -r .id <<<"$BODY")"
jq -e '.taxi == "XMB274" and .precioPorKilometro == 2000 and .velocidadPromedioKmH == 15' <<<"$BODY" >/dev/null
req GET /carreras-taxi 200 "$REVIEWER_TOKEN"
req GET "/carreras-taxi/$CARRERA_ID" 200 "$REVIEWER_TOKEN"
req PATCH "/carreras-taxi/$CARRERA_ID" 200 "$MEMBER_TOKEN" '{"precio":18000}'
jq -e '.precioPorKilometro == 2400' <<<"$BODY" >/dev/null
req POST /carreras-taxi 403 "$REVIEWER_TOKEN" "$CARRERA"
req POST /carreras-taxi 400 "$MEMBER_TOKEN" "${CARRERA/\"cantidadPasajeros\":2/\"cantidadPasajeros\":5}"
req POST /carreras-taxi 400 "$MEMBER_TOKEN" "${CARRERA/\"duracionMinutos\":30/\"duracionMinutos\":1}"
req DELETE "/carreras-taxi/$CARRERA_ID" 403 "$MEMBER_TOKEN"

# Un MEMBER no edita carreras ajenas (las de ejemplo son del ADMIN)
OTRA_ID="$(curl -s "$API/carreras-taxi" -H "Authorization: Bearer $ADMIN_TOKEN" | jq -r --arg me "$MEMBER_ID" '[.[] | select(.registradaPor != $me)][0].id')"
req PATCH "/carreras-taxi/$OTRA_ID" 403 "$MEMBER_TOKEN" '{"precio":1}'

# Relación usuario → carreras: no se borra a quien tiene carreras
req DELETE "/users/$MEMBER_ID" 409 "$ADMIN_TOKEN"
req DELETE "/carreras-taxi/$CARRERA_ID" 204 "$ADMIN_TOKEN"
req GET "/carreras-taxi/$CARRERA_ID" 404 "$ADMIN_TOKEN"

# Limpieza
req DELETE "/users/$MEMBER_ID" 204 "$ADMIN_TOKEN"
req DELETE "/users/$REVIEWER_ID" 204 "$ADMIN_TOKEN"
req DELETE "/users/$PENDING_ID" 204 "$ADMIN_TOKEN"
req GET /carreras-taxi 401 "$MEMBER_TOKEN"

echo "Prueba de humo completa: $PASS verificaciones correctas."
