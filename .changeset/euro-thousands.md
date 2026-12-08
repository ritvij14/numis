---
"numis": minor
---

Euro amounts with one dot and exactly three digits after it are now read as thousands, as the README already promised: `€1.500`, `1.500 €`, `EUR 1.500` and `1.500 euros` give 1,500 (they gave 1.5). Dollars and other currencies are unchanged (`$1.500` = 1.5, `1.500 KWD` = 1.5). `parseAll("between $1,000 and $2,000")` no longer cuts the second amount at the comma or dot.
