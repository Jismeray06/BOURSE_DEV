#!/usr/bin/env bash
# Lance le backend (NestJS, port 3001) et le frontend (Next.js, port 3000) avec une seule commande.
# Usage : ./dev.sh        Arrêt : Ctrl+C (arrête les deux).

cd "$(dirname "$0")" || exit 1

BLEU=$'\033[34m'; VERT=$'\033[32m'; ROUGE=$'\033[31m'; FIN=$'\033[0m'

for dossier in backend frontend; do
  if [ ! -d "$dossier/node_modules" ]; then
    echo "${ROUGE}Les dépendances de $dossier ne sont pas installées. Lance : (cd $dossier && npm install)${FIN}"
    exit 1
  fi
done

# Les ports doivent être libres (sinon un ancien lancement tourne encore).
for port in 3000 3001; do
  if (exec 3<>/dev/tcp/127.0.0.1/$port) 2>/dev/null; then
    echo "${ROUGE}Le port $port est déjà utilisé : un backend/frontend tourne peut-être déjà dans un autre terminal.${FIN}"
    exit 1
  fi
done

# La base PostgreSQL doit répondre, sinon le backend plante.
# Le port est lu dans DATABASE_URL (backend/.env) ; à défaut, 5432.
pg_port=$(grep -E '^DATABASE_URL=' backend/.env 2>/dev/null | head -n1 | sed -E 's#^[^@]*@[^:/]+:([0-9]+)/.*#\1#')
case "$pg_port" in ''|*[!0-9]*) pg_port=5432 ;; esac
if command -v pg_isready >/dev/null 2>&1 && ! pg_isready -q -p "$pg_port"; then
  echo "${ROUGE}PostgreSQL ne répond pas sur le port $pg_port. Démarre-le d'abord, puis relance ./dev.sh.${FIN}"
  exit 1
fi

pgids=()
arreter() {
  trap - INT TERM EXIT
  echo; echo "Arrêt du backend et du frontend…"
  for pgid in "${pgids[@]}"; do kill -- "-$pgid" 2>/dev/null; done
  wait 2>/dev/null
}
trap arreter INT TERM EXIT

set -m  # chaque lancement dans son propre groupe de processus, pour pouvoir tout arrêter proprement
(cd backend && exec npm run start:dev 2>&1 | sed -u "s/^/${BLEU}[backend] ${FIN}/") &
pgids+=($!)
(cd frontend && exec npm run dev 2>&1 | sed -u "s/^/${VERT}[frontend]${FIN} /") &
pgids+=($!)

echo "Backend  : http://localhost:3001"
echo "Frontend : http://localhost:3000   (Ctrl+C pour tout arrêter)"

wait -n  # si l'un des deux s'arrête tout seul, on arrête l'autre aussi
