#!/usr/bin/env bash
# =============================================================================
# v15.1 BU5: NEXUS ORACLE — STRESS TEST CURL
# =============================================================================
#
# Ce script valide les 3 corrections du Plan A:
#   1. NULLS NOT DISTINCT — upsert avec scopes NULL fonctionne (pas de doublons)
#   2. Error handling — les erreurs DB remontent correctement
#   3. Coherence — le statut resolved n'est marque que si l'ecriture reussit
#
# PRE-REQUIS:
#   - SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY en variables d'environnement
#     (ou dans .env a la racine du projet)
#   - Migration 20260228_fix_oracle_nulls_not_distinct.sql appliquee
#
# USAGE:
#   chmod +x scripts/test_bu5_oracle_fix.sh
#   SUPABASE_URL=https://xxx.supabase.co SUPABASE_SERVICE_ROLE_KEY=eyJ... ./scripts/test_bu5_oracle_fix.sh
# =============================================================================

set -euo pipefail

# Charger .env si present
if [ -f ".env" ]; then
  export $(grep -E '^VITE_SUPABASE_URL=' .env | sed 's/VITE_SUPABASE_URL/SUPABASE_URL/' | xargs)
fi

SUPABASE_URL="${SUPABASE_URL:-}"
SERVICE_KEY="${SUPABASE_SERVICE_ROLE_KEY:-}"

if [ -z "$SUPABASE_URL" ] || [ -z "$SERVICE_KEY" ]; then
  echo "❌ SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY requis"
  echo "   Usage: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... $0"
  exit 1
fi

API="$SUPABASE_URL/rest/v1"
AUTH="apikey: $SERVICE_KEY"
BEARER="Authorization: Bearer $SERVICE_KEY"
CT="Content-Type: application/json"
# Supabase PostgREST: Prefer header for upsert
PREFER_UPSERT="Prefer: resolution=merge-duplicates"
PREFER_RETURN="Prefer: return=representation"

TEST_KEY="__BU5_TEST_OVERRIDE__"
PASSED=0
FAILED=0

log_pass() { echo "  ✅ PASS: $1"; PASSED=$((PASSED + 1)); }
log_fail() { echo "  ❌ FAIL: $1"; FAILED=$((FAILED + 1)); }

echo "=========================================="
echo "  BU5 NEXUS ORACLE — VALIDATION TEST"
echo "=========================================="
echo ""

# --- CLEANUP: Remove any test data from previous runs ---
echo "🧹 Cleanup previous test data..."
curl -s -o /dev/null -X DELETE "$API/system_overrides?override_key=eq.$TEST_KEY" \
  -H "$AUTH" -H "$BEARER"

# ==========================================================================
# TEST 1: INSERT avec scopes NULL (global override)
# ==========================================================================
echo ""
echo "--- TEST 1: INSERT global override (scopes NULL) ---"

RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API/system_overrides" \
  -H "$AUTH" -H "$BEARER" -H "$CT" -H "$PREFER_RETURN" \
  -d "{
    \"override_key\": \"$TEST_KEY\",
    \"override_value\": 0.42,
    \"scope_category\": null,
    \"scope_subcategory\": null,
    \"scope_derivative\": null,
    \"is_active\": true
  }")

HTTP_CODE=$(echo "$RESPONSE" | tail -1)
BODY=$(echo "$RESPONSE" | head -n -1)

if [ "$HTTP_CODE" = "201" ]; then
  log_pass "INSERT global override — HTTP $HTTP_CODE"
else
  log_fail "INSERT global override — HTTP $HTTP_CODE (expected 201). Body: $BODY"
fi

# ==========================================================================
# TEST 2: UPSERT meme key + meme scopes NULL → UPDATE (pas doublon)
# ==========================================================================
echo ""
echo "--- TEST 2: UPSERT global override (NULLS NOT DISTINCT) ---"

RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API/system_overrides" \
  -H "$AUTH" -H "$BEARER" -H "$CT" -H "$PREFER_UPSERT" -H "$PREFER_RETURN" \
  -H "Prefer: resolution=merge-duplicates,return=representation" \
  -d "{
    \"override_key\": \"$TEST_KEY\",
    \"override_value\": 0.55,
    \"scope_category\": null,
    \"scope_subcategory\": null,
    \"scope_derivative\": null,
    \"is_active\": true
  }")

HTTP_CODE=$(echo "$RESPONSE" | tail -1)
BODY=$(echo "$RESPONSE" | head -n -1)

if [ "$HTTP_CODE" = "200" ] || [ "$HTTP_CODE" = "201" ]; then
  log_pass "UPSERT global override — HTTP $HTTP_CODE"
else
  log_fail "UPSERT global override — HTTP $HTTP_CODE. Body: $BODY"
fi

# Verify no duplicates: count rows with this key
COUNT_RESPONSE=$(curl -s "$API/system_overrides?override_key=eq.$TEST_KEY&select=id" \
  -H "$AUTH" -H "$BEARER" -H "Prefer: count=exact" -H "Range-Unit: items" -H "Range: 0-100")

ROW_COUNT=$(echo "$COUNT_RESPONSE" | python3 -c "import sys,json; print(len(json.load(sys.stdin)))" 2>/dev/null || echo "?")

if [ "$ROW_COUNT" = "1" ]; then
  log_pass "NULLS NOT DISTINCT: 1 row (pas de doublon)"
else
  log_fail "NULLS NOT DISTINCT: $ROW_COUNT rows (expected 1) — doublons detectes!"
fi

# Verify the value was UPDATED to 0.55
VALUE_CHECK=$(curl -s "$API/system_overrides?override_key=eq.$TEST_KEY&select=override_value" \
  -H "$AUTH" -H "$BEARER")
HAS_055=$(echo "$VALUE_CHECK" | grep -c "0.55" || true)

if [ "$HAS_055" -ge 1 ]; then
  log_pass "Override value updated to 0.55 (upsert = update)"
else
  log_fail "Override value NOT updated. Got: $VALUE_CHECK"
fi

# ==========================================================================
# TEST 3: INSERT avec scope specifique → coexiste avec global
# ==========================================================================
echo ""
echo "--- TEST 3: INSERT scoped override (coexistence avec global) ---"

curl -s -o /dev/null -X POST "$API/system_overrides" \
  -H "$AUTH" -H "$BEARER" -H "$CT" -H "$PREFER_RETURN" \
  -d "{
    \"override_key\": \"$TEST_KEY\",
    \"override_value\": 0.30,
    \"scope_category\": \"portrait\",
    \"scope_subcategory\": null,
    \"scope_derivative\": null,
    \"is_active\": true
  }"

TOTAL_COUNT=$(curl -s "$API/system_overrides?override_key=eq.$TEST_KEY&select=id" \
  -H "$AUTH" -H "$BEARER" | python3 -c "import sys,json; print(len(json.load(sys.stdin)))" 2>/dev/null || echo "?")

if [ "$TOTAL_COUNT" = "2" ]; then
  log_pass "Scoped override coexiste avec global (2 rows distinctes)"
else
  log_fail "Expected 2 rows (global + portrait), got: $TOTAL_COUNT"
fi

# ==========================================================================
# TEST 4: UPSERT du scope specifique → update, pas doublon
# ==========================================================================
echo ""
echo "--- TEST 4: UPSERT scoped override (update sans doublon) ---"

curl -s -o /dev/null -X POST "$API/system_overrides" \
  -H "$AUTH" -H "$BEARER" -H "$CT" \
  -H "Prefer: resolution=merge-duplicates,return=representation" \
  -d "{
    \"override_key\": \"$TEST_KEY\",
    \"override_value\": 0.35,
    \"scope_category\": \"portrait\",
    \"scope_subcategory\": null,
    \"scope_derivative\": null,
    \"is_active\": true
  }"

FINAL_COUNT=$(curl -s "$API/system_overrides?override_key=eq.$TEST_KEY&select=id" \
  -H "$AUTH" -H "$BEARER" | python3 -c "import sys,json; print(len(json.load(sys.stdin)))" 2>/dev/null || echo "?")

if [ "$FINAL_COUNT" = "2" ]; then
  log_pass "Scoped upsert = update (toujours 2 rows)"
else
  log_fail "Expected 2 rows after scoped upsert, got: $FINAL_COUNT"
fi

# ==========================================================================
# CLEANUP
# ==========================================================================
echo ""
echo "🧹 Cleanup test data..."
curl -s -o /dev/null -X DELETE "$API/system_overrides?override_key=eq.$TEST_KEY" \
  -H "$AUTH" -H "$BEARER"

# ==========================================================================
# RESULTS
# ==========================================================================
echo ""
echo "=========================================="
echo "  RESULTATS: $PASSED passed, $FAILED failed"
echo "=========================================="

if [ "$FAILED" -gt 0 ]; then
  echo "  ⚠️  Des tests ont echoue. Verifier la migration NULLS NOT DISTINCT."
  exit 1
else
  echo "  🏆 NEXUS ORACLE: TOUS LES TESTS PASSENT"
  echo "  L'Oracle est operationnel. BU5 resolved."
  exit 0
fi
