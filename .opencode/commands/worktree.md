---
description: Crea un git worktree en .worktrees/<slug>
subagent: false
---

Resultado de crear el worktree:

!`slug=$(printf '%s' "$ARGUMENTS" | iconv -f UTF-8 -t ASCII//TRANSLIT 2>/dev/null | tr -d "\"'~" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+//; s/-+$//'); if [ -z "$slug" ]; then echo "Uso: /worktree <nombre o descripción>"; else git worktree add ".worktrees/$slug"; fi`

No hagas nada más. No cambies de directorio ni ejecutes comandos adicionales. Si el comando falló, limítate a mostrar el error.
