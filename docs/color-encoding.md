# Formato de Color BGR555 y Conversión a RGB888

Este documento explica cómo se almacenan, empaquetan y convierten los colores de 16 bits (5 bits por canal) hacia el espacio estándar de 24 bits (8 bits por canal).

---

## 1. Distribución en memoria (16 bits)

El formato **BGR555** almacena un píxel completo en un entero sin signo de 16 bits, asignando 5 bits a cada canal de color (`0` a `31`) y dejando el bit más significativo sin usar:

```text
Bit:    15 | 14 13 12 11 10 | 09 08 07 06 05 | 04 03 02 01 00
Canal:  0  |   Azul (B)     |   Verde (G)    |   Rojo (R)
```

> **Nota:** Dado que solo se utilizan los primeros 15 bits (bits `0` al `14`) para representar los canales RGB y el bit `15` permanece en `0` (sin canal alfa ni transparencia), todo color codificado en este formato se interpreta siempre como un **color sólido (100% opaco)**.

---

## 2. Operaciones de empaquetado (`packBGR555` / `unpackBGR555`)

### `packBGR555(r5, g5, b5)`
Combina tres canales independientes de 5 bits en un único entero de 16 bits desplazando cada canal a su posición correspondiente:
* **Azul (`b5`):** se desplaza 10 bits a la izquierda (`b5 << 10`).
* **Verde (`g5`):** se desplaza 5 bits a la izquierda (`g5 << 5`).
* **Rojo (`r5`):** permanece en los primeros 5 bits (`bits 0–4`).

### `unpackBGR555(pixel)`
Realiza la operación inversa desplazando los bits hacia la derecha y aplicando la máscara hexadecimal `0x1F` (`0001 1111` en binario) para aislar únicamente los 5 bits relevantes de cada canal.

---

## 3. Escalado de 5 bits a 8 bits (`to8Bit`)

Para mostrar un color BGR555 en pantallas modernas (RGB888), cada canal debe escalarse del rango `0–31` al rango `0–255` mediante **replicación de bits**:

```ts
(c5 << 3) | (c5 >> 2)
```

### ¿Cómo funciona?
1. **`c5 << 3`**: Desplaza los 5 bits originales hacia las posiciones superiores (`xxxxx000`).
2. **`c5 >> 2`**: Toma los 3 bits más significativos del valor original para rellenar los 3 bits inferiores vacíos (`00000xxx`).
3. **`|`**: Combina ambos valores.

#### Ejemplo con el valor `22` (`10110` en binario)
```text
10110 << 3  =  10110000
10110 >> 2  =  00000101
               --------
OR          =  10110101  (181 en decimal)
```

Esta operación entera produce exactamente el mismo resultado que `Math.round(c5 * 255 / 31)` para todos los valores entre `0` y `31`, evitando operaciones de punto flotante.