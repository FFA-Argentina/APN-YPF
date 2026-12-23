# Proyecto de asociación estratégica YPF × Parques Nacionales

Tablero de proximidad territorial entre la red de estaciones de servicio YPF y las áreas
protegidas de la Administración de Parques Nacionales.

**Administración de Parques Nacionales** — Dirección Nacional de Uso Público · Dirección de Concesiones

---

## Qué hace

Para cada una de las 1.603 bocas YPF calcula la distancia ortodrómica a la dependencia APN
más cercana y la clasifica en cinco franjas, sobre un degradado que va del verde institucional
de Parques al azul de YPF: verde significa que la estación pertenece al entorno de un área
protegida, azul que es red YPF sin vínculo territorial.

- Radio de análisis regulable entre 10 y 300 km; las franjas se recalculan solas.
- Para las dependencias que quedan sin estaciones dentro del radio, informa la distancia y la
  localidad de la más próxima, y la dibuja en el mapa unida por una traza.
- Desglose por provincia y ranking de cobertura.
- Modo nocturno y diurno.
- Mapa con encuadre fijo en Argentina: es el zoom mínimo y el límite de desplazamiento
  (`ARGENTINA` y `encuadrar()` en `index.html`).
- Botón **Parques en Full**: dos diapositivas a pantalla completa sobre la venta de merchandising
  APN en la red YPF Full. Se abren directo con `#full` al final de la dirección, se pasan con las
  flechas y se cierran con Esc. La distancia de la primera es editable (10 a 300 km, arranca en 50)
  y no modifica el radio del tablero.

## Publicar en GitHub Pages

Estos comandos crean el repositorio y lo publican. Requieren
[GitHub CLI](https://cli.github.com) autenticado (`gh auth login`).

```bash
cd carpeta-del-repositorio
git init -b main
git add .
git commit -m "Tablero de proximidad YPF x Parques Nacionales"

# Crear el repositorio y subirlo (cambiar ORGANIZACION por tu cuenta u organización)
gh repo create ORGANIZACION/ypf-parques-nacionales --public --source=. --push

# Activar GitHub Pages sobre la rama main
gh api -X POST repos/ORGANIZACION/ypf-parques-nacionales/pages \
  -f "source[branch]=main" -f "source[path]=/"
```

Sin GitHub CLI, se crea el repositorio a mano desde la web y luego:

```bash
git remote add origin https://github.com/ORGANIZACION/ypf-parques-nacionales.git
git push -u origin main
```

Después, en **Settings → Pages**, elegir `Deploy from a branch`, rama `main`, carpeta `/ (root)`.

La dirección publicada queda en
`https://ORGANIZACION.github.io/ypf-parques-nacionales/`
y tarda uno o dos minutos en estar disponible la primera vez.

> El archivo `.nojekyll` evita que GitHub procese el sitio con Jekyll, que ignoraría
> algunos archivos. No borrarlo.

## Instalar en el teléfono

Una vez publicado, la dirección se instala como aplicación y queda con su ícono propio,
a pantalla completa y sin barra de navegador.

**iOS (Safari).** Abrir la dirección, tocar *Compartir* y elegir *Agregar a inicio*.
Tiene que ser Safari: en iOS los demás navegadores no pueden instalar aplicaciones web.

**Android (Chrome).** Aparece solo el aviso *Instalar aplicación*. Si no aparece, está en el
menú de tres puntos como *Instalar aplicación* o *Agregar a la pantalla principal*.

## Uso sin conexión

El tablero lleva los datos, la tipografía y los logotipos incrustados, así que una vez
instalado funciona sin señal. La cartografía de fondo es lo único que necesita red: las zonas
ya visitadas quedan guardadas y se siguen viendo, el resto aparece en gris hasta recuperar
la conexión.

## Estructura

```
index.html                 Tablero y diapositivas
manifest.webmanifest       Metadatos de instalación
sw.js                      Service worker: caché y funcionamiento sin conexión
media/                     Imágenes del encabezado y las diapositivas (renders 3D propios)
icons/                     Íconos de aplicación (192, 512, recortable, iOS, favicon)
.nojekyll                  Desactiva el procesamiento Jekyll de GitHub Pages
```

Todo está en `index.html`: no hay compilación, ni dependencias que instalar, ni claves de API.
Se abre directamente con doble clic para trabajar en local, aunque en ese caso el service
worker queda inhibido a propósito.

Al publicar una versión nueva, subir el número de `VERSION` en `sw.js` para que los
dispositivos ya instalados reciban la actualización en lugar de servir la copia guardada.

## Fuentes de datos

**Estaciones YPF.** Padrón de la Resolución 314/2016 de la Secretaría de Energía de la Nación,
depurado a una boca por estación y sin coordenadas duplicadas. La declaración más reciente
incorporada es de marzo de 2021, de modo que no refleja aperturas, cierres ni cambios de
bandera posteriores. Dos registros con la coordenada fuera de su provincia fueron corregidos:
Lules (Tucumán) por coincidencia exacta de dirección, y General Pico (La Pampa) por
eliminación entre las bocas de esa ciudad; este último conviene confirmarlo antes de un uso
operativo.

**Dependencias APN.** 42 áreas protegidas. Las delegaciones regionales y la Casa Central
quedan excluidas del cálculo por ser oficinas administrativas sin significado territorial.
Las coordenadas son aproximadas y conviene reemplazarlas por la capa oficial.

**Cartografía.** Esri Canvas, con OpenStreetMap como respaldo automático. Ninguna requiere
clave de API.

## Advertencia metodológica

Todas las distancias son **en línea recta**, no por ruta. En Patagonia y la Puna la diferencia
entre ambas supera con frecuencia el 100 %. Perito Moreno, único parque sin estaciones dentro
de los 150 km, tiene la más cercana a 153,4 km en línea recta pero bastante más por camino de
ripio. Para uso logístico corresponde reemplazar el cálculo por una matriz de distancias de
un servicio de ruteo; la función `hav()` en `index.html` es el único punto a sustituir.

## Actualizar los datos

Las estaciones están en la lista `YPF` y las áreas protegidas en la lista `APN`, ambas dentro de
`index.html`. El padrón vigente se descarga de `datos.energia.gob.ar/dataset/precios-en-surtidor`,
filtrando por `empresabandera = YPF`.

## Licencia y marcas

Los logotipos de YPF, Full, Administración de Parques Nacionales y Fundación Parques son
marcas registradas de sus titulares y se incluyen para uso institucional dentro de este
proyecto. La tipografía Lato se distribuye bajo SIL Open Font License 1.1.
