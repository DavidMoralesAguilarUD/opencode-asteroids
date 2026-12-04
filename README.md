# Asteroids

Clon del clásico arcade **Asteroids** implementado en canvas HTML5 puro, sin dependencias ni bundler.

## Descripción

Nave espacial en un campo de asteroides con envolvimiento de bordes (el espacio es toroidal). Destruye asteroides para sumar puntos: los grandes se parten en medianos, los medianos en pequeños. Incluye power-ups especiales y tipos de asteroides únicos como la estrella fugaz.

## Tecnologías

- **HTML5 Canvas** — renderizado 2D
- **JavaScript (ES6+)** — lógica del juego en un solo archivo `game.js`
- Sin frameworks, sin bundler, sin dependencias

## Cómo correr

Abre `index.html` directamente en el navegador (doble clic), o usa un servidor local:

```bash
npx serve .
```

Luego visita `http://localhost:3000`.

## Controles

| Tecla     | Acción        |
| --------- | ------------- |
| `←` `→`   | Rotar nave    |
| `↑`       | Propulsar     |
| `Espacio` | Disparar      |
| `S`       | Cambiar skin  |

## Puntuación

| Asteroide      | Puntos |
| -------------- | ------ |
| Grande         | 20     |
| Mediano        | 50     |
| Pequeño        | 100    |
| Estrella fugaz | 150    |

## Estrella fugaz

La estrella fugaz es un asteroide especial que aparece con un **35% de probabilidad** al inicio de cada nivel. Se desplaza a **180 px/s** (mucho más rápido que los asteroides normales), brilla en dorado y deja una estela.

Desaparece sola a los **6 segundos** de aparecer, parpadeando durante el último segundo y medio. Si se destruye con disparos antes de desaparecer, otorga **150 puntos** y se parte en dos asteroides medianos.

## Power-ups

Al destruir un asteroide hay un **20% de probabilidad** de que suelte un power-up. Solo puede haber uno activo en el campo a la vez y desaparece a los 12 segundos si no se recoge. El tipo se elige al azar entre velocidad, triple disparo y escudo.

| Power-up           | Icono                | Efecto                                                                                              |
| ------------------ | -------------------- | --------------------------------------------------------------------------------------------------- |
| **Velocidad**      | Rayo cian            | Duplica la propulsión y la velocidad máxima de la nave durante 5 segundos.                          |
| **Triple disparo** | Tres flechas magenta | Dispara 3 balas paralelas en línea recta durante 5 segundos.                                        |
| **Escudo**         | Insignia verde       | Absorbe un único impacto de asteroide, que queda destruido, y concede 1 segundo de invencibilidad. |

Al recoger velocidad o triple disparo, la nave cambia al color del power-up y el HUD muestra la cuenta regresiva de cada efecto activo. Con el escudo activo, la nave queda rodeada por un anillo verde pulsante y el HUD lo indica.

## Skins

Pulsa `S` durante la partida o en la pantalla de game over para cambiar la apariencia de la nave. La elección se guarda en el navegador mediante `localStorage` y se recupera al recargar la página.

| Skin         | Apariencia                              |
| ------------ | --------------------------------------- |
| **Clásica**  | Triángulo blanco con muesca trasera      |
| **Caza**     | Silueta alada y puntiaguda en verde      |
| **Platillo** | OVNI violeta con anillo y cúpula         |
| **Neón**     | Doble contorno magenta con brillo        |

La skin solo cambia el aspecto visual: no modifica el radio de colisión, los disparos ni el efecto del power-up. Los iconos de vidas del HUD también usan la skin seleccionada.

## Características

- 3 vidas con invencibilidad temporal al reaparecer (parpadeo)
- Asteroides se parten en fragmentos más pequeños al ser destruidos por disparos
- Partículas de explosión al destruir asteroides
- Power-ups **Velocidad**, **Triple disparo** y **Escudo** con drop del 20%, tipo aleatorio y cuenta regresiva en el HUD
- El **Escudo** bloquea un impacto, destruye el asteroide y muestra un anillo verde pulsante
- **Skins** de nave con cambio mediante `S` y persistencia en `localStorage`
- **Estrella fugaz** con 35% de probabilidad por nivel, movimiento rápido y desaparición a los 6 segundos
