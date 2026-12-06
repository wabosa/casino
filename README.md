# Casino Demo

Casino web de demostración (dinero ficticio) con estética oscura y acento naranja "fuego".
Todo es HTML + CSS + JavaScript sin dependencias.

## Juegos

- **Ruleta Fuego** — ruleta europea con números de fuego (multiplicadores 50×–500×), historial y botón "Repetir apuesta" (tecla R).
- **3% Blackjack** — blackjack clásico; cada mano tiene un 3% de probabilidad de traer 3 habilidades (Segunda oportunidad, Visión del futuro, Apuesta del destino).
- **Derby Crash** — crash en forma de carrera de caballos en 3D: apuesta hasta a 3 caballos y retíralos antes de que caigan; el último en pie hace un sprint.

Todos los juegos mantienen ventaja para la casa.

## Cómo abrirlo

Abre `index.html` (o `casino.html`, es el mismo archivo) en el navegador. No necesita servidor.

### GitHub Pages

En el repositorio: **Settings → Pages → Deploy from a branch → `main` / root**. La web quedará en
`https://<tu-usuario>.github.io/<repo>/`.

## Estructura

```
index.html      página lista para publicar (generada)
casino.html     igual que index.html (generada)
src/
  shell.html      página principal con el menú de juegos
  ruleta.html     Ruleta Fuego
  blackjack.html  3% Blackjack
  caballos.html   Derby Crash
  build.py        une todo en index.html / casino.html
```

## Editar

Cambia los archivos de `src/` y regenera:

```bash
python3 src/build.py
```

Cada juego de `src/` también se puede abrir por separado en el navegador para probarlo.

Opción de prueba: añadir `?habilidades=100` a la URL fuerza las habilidades en todas las manos del blackjack.
