# Brainstorming: Plataforma de Inteligencia Política - Filosofía de Diseño

## Objetivo
Crear una interfaz **neutral, imparcial y confiable** para consultar información política sin sesgos visuales. El diseño debe inspirar confianza, transparencia y objetividad.

---

## Respuesta 1: Minimalismo Institucional (Probabilidad: 0.08)

### Movimiento de Diseño
**Institucionalismo Moderno**: Inspirado en sistemas de identidad de gobiernos e instituciones públicas (Suiza, Escandinavia). Énfasis en claridad, orden y accesibilidad.

### Principios Centrales
1. **Claridad Radical**: Cada elemento tiene un propósito específico; nada es decorativo.
2. **Jerarquía Tipográfica Fuerte**: Diferenciación clara entre títulos, subtítulos y contenido.
3. **Espacio Negativo Generoso**: Aire alrededor de elementos para reducir ruido visual.
4. **Neutralidad Cromática**: Grises, blancos y azul oscuro (sin calidez ni frialdad extrema).

### Filosofía de Color
- **Fondo**: Blanco puro (`#FFFFFF`) para máxima legibilidad
- **Texto Principal**: Gris muy oscuro (`#1A1A1A`)
- **Acentos**: Azul neutral (`#2C5282`) - asociado con instituciones, confianza
- **Bordes/Divisores**: Gris claro (`#E8E8E8`)
- **Intención**: Evoca profesionalismo, transparencia y ausencia de sesgo

### Paradigma de Layout
- **Estructura de Dos Columnas Asimétricas**: Filtros a la izquierda (estrecho), contenido principal a la derecha (ancho)
- **Tarjetas Planas**: Bordes sutiles, sin sombras profundas
- **Alineación Rigurosa**: Grid de 12 columnas, espaciado consistente (8px, 16px, 24px)

### Elementos Distintivos
1. **Líneas Divisoras Horizontales**: Separadores sutiles entre secciones políticas
2. **Iconografía Geométrica**: Iconos lineales, sin relleno (línea de 1.5px)
3. **Badges de Estado**: Rectángulos con esquinas ligeramente redondeadas para "Cumplida", "Parcialmente", "No cumplida"

### Filosofía de Interacción
- **Transiciones Rápidas**: 150ms ease-out (instantáneo, no distraído)
- **Hover Sutil**: Cambio de fondo a gris muy claro, sin animación
- **Focus Rings**: Anillo azul de 2px para accesibilidad
- **Feedback Inmediato**: Cambios de estado sin demora

### Animación
- Entrada de tarjetas: fade-in + slide-up (150ms)
- Transiciones de filtro: cross-fade (100ms)
- Timeline: línea que se dibuja de arriba a abajo (400ms, ease-out)
- Comparador: slide lateral suave (200ms)

### Sistema Tipográfico
- **Display**: `Poppins Bold` (700) para títulos principales
- **Cuerpo**: `Inter Regular` (400) para texto
- **Énfasis**: `Inter Medium` (500) para subtítulos y labels
- **Monoespaciado**: `Courier New` para datos numéricos (porcentajes, fechas)

---

## Respuesta 2: Diseño de Datos Visuales (Probabilidad: 0.07)

### Movimiento de Diseño
**Información Visualizada**: Inspirado en dashboards de datos públicos (Our World in Data, Gapminder). Énfasis en visualización clara y comparación.

### Principios Centrales
1. **Datos como Protagonista**: Las visualizaciones son el centro, no decoración
2. **Comparación Lado a Lado**: Facilita análisis inmediato entre candidatos
3. **Paleta Limitada**: Máximo 3-4 colores para evitar confusión
4. **Tipografía Secundaria**: El texto apoya los datos, no compite

### Filosofía de Color
- **Fondo**: Gris muy claro (`#F9F9F9`) para contraste con datos
- **Datos Positivos**: Verde neutral (`#4B7C5E`)
- **Datos Negativos**: Rojo neutral (`#A84C3A`)
- **Datos Parciales**: Amarillo neutral (`#C9A961`)
- **Acentos**: Azul oscuro (`#2C5282`)
- **Intención**: Los colores representan estados, no partidos

### Paradigma de Layout
- **Grid de Datos**: Filas y columnas para comparación
- **Gráficos Incrustados**: Barras horizontales, líneas de tiempo visual
- **Tarjetas de Resumen**: Estadísticas clave en la parte superior
- **Flujo Vertical**: Información se revela hacia abajo

### Elementos Distintivos
1. **Gráficos de Barras Horizontales**: Comparación de experiencia
2. **Línea de Tiempo Interactiva**: Eventos políticos con puntos conectados
3. **Indicadores Circulares**: Porcentaje de cumplimiento (0-100%)

### Filosofía de Interacción
- **Hover Reveala Datos**: Al pasar sobre un elemento, muestra detalles
- **Click para Expandir**: Más información sin salir de la página
- **Filtros Dinámicos**: Actualización en tiempo real

### Animación
- Gráficos: animación de barras (400ms, ease-out)
- Línea de tiempo: puntos que aparecen secuencialmente (100ms entre cada uno)
- Indicadores: animación de relleno circular (500ms)

### Sistema Tipográfico
- **Display**: `Montserrat Bold` (700) para títulos
- **Cuerpo**: `Open Sans` (400) para texto
- **Datos**: `IBM Plex Mono` (500) para números

---

## Respuesta 3: Diseño Centrado en Confianza (Probabilidad: 0.06)

### Movimiento de Diseño
**Transparencia Radical**: Inspirado en movimientos de gobierno abierto y verificación de hechos. Énfasis en fuentes, transparencia y accesibilidad.

### Principios Centrales
1. **Trazabilidad**: Cada dato muestra su fuente
2. **Accesibilidad Extrema**: Contraste WCAG AAA, tipografía legible
3. **Documentación Visible**: Metodología y definiciones accesibles
4. **Diseño Defensivo**: Evita manipulación visual

### Filosofía de Color
- **Fondo**: Blanco (`#FFFFFF`)
- **Texto**: Negro puro (`#000000`) para máximo contraste
- **Acentos**: Azul institucional (`#003D7A`)
- **Advertencias**: Naranja neutral (`#D97706`)
- **Intención**: Máxima legibilidad, sin ambigüedad

### Paradigma de Layout
- **Lectura Lineal**: De arriba a abajo, sin distracciones laterales
- **Tarjetas Separadas**: Cada candidato en su propio espacio
- **Sidebar de Fuentes**: Cita de fuentes en cada sección
- **Notas al Pie**: Explicaciones de metodología

### Elementos Distintivos
1. **Insignias de Verificación**: Indica si la información fue verificada
2. **Enlaces a Fuentes**: Cada dato vinculado a su origen
3. **Tooltips Explicativos**: Definiciones de términos políticos

### Filosofía de Interacción
- **Confirmación Explícita**: Diálogos antes de acciones importantes
- **Historial Visible**: Cambios en promesas a lo largo del tiempo
- **Acceso a Datos Brutos**: Opción para descargar datos

### Animación
- Minimal: solo fade-in (100ms)
- Transiciones suaves pero rápidas (150ms)
- Respeto a `prefers-reduced-motion`

### Sistema Tipográfico
- **Display**: `Roboto Slab Bold` (700) para títulos
- **Cuerpo**: `Roboto` (400) para texto
- **Fuentes**: `Roboto Mono` (400) para citas

---

## Decisión Final: Minimalismo Institucional

Se elige **Respuesta 1: Minimalismo Institucional** por las siguientes razones:

1. **Neutralidad Perfecta**: La paleta gris-blanco-azul no evoca ningún partido político
2. **Claridad Radical**: Cada elemento tiene propósito; no hay ruido visual
3. **Confianza Institucional**: El azul oscuro es universalmente asociado con instituciones públicas
4. **Escalabilidad**: Funciona bien con muchos candidatos sin saturación visual
5. **Accesibilidad**: Alto contraste, tipografía clara, jerarquía evidente

### Paleta de Colores Final
- **Blanco**: `#FFFFFF`
- **Gris Oscuro (Texto)**: `#1A1A1A`
- **Gris Claro (Bordes)**: `#E8E8E8`
- **Azul Institucional**: `#2C5282`
- **Verde (Cumplida)**: `#4B7C5E`
- **Rojo (No cumplida)**: `#A84C3A`
- **Amarillo (Parcialmente)**: `#C9A961`

### Tipografía
- **Display**: Poppins Bold (700)
- **Cuerpo**: Inter Regular (400)
- **Énfasis**: Inter Medium (500)

### Principios de Implementación
- Espaciado generoso (24px entre secciones)
- Bordes sutiles, sin sombras profundas
- Transiciones rápidas (150ms)
- Iconografía lineal
- Grid de 12 columnas
