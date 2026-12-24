# Wrapped térmico

Una historia a pantalla completa, al estilo de Spotify Wrapped 2026, para regalarle a alguien los números de su cuatrimestre. Todo se ve como a través de una cámara térmica: cuantas más horas, más calor.

![Cuatro pantallas de la historia](docs/capturas.png)

La persona y los datos de este repositorio son inventados.

## Verlo

```bash
python3 -m http.server 8080 -d public
```

Abre `http://localhost:8080`. También funciona con `docker compose up`. No hay dependencias ni compilación.

## Hacer el tuyo

- **Contenido:** `public/story.js`. Es una lista de pantallas; cada una elige plantilla, tema y fondo.
- **Colores:** `public/themes.json`.
- **Imágenes:** pon fotos en blanco y negro sobre fondo negro en `art_src/`, asígnales tema en `build_art.py` y ejecútalo (necesita Pillow y NumPy).

Plantillas: `teaser`, `count`, `stat`, `list`, `bars`, `heat`, `weeks`, `media`, `full`, `pack`, `card`, `letter` y `recap`. La última genera una imagen para guardar o compartir. Para poner música, añade `audio: 'cancion.mp3'` a la historia.

Si vas a publicar datos de otra persona, protege la página.

## Créditos

- Ritmo y formato basados en las mediciones de [spotify-wrapped-design-language](https://github.com/Dhaiwat10/spotify-wrapped-design-language). El código es propio.
- Fotografías generadas con IA.
- Tipografías Archivo y Figtree, con licencia SIL Open Font.

Proyecto no oficial, sin relación con Spotify.
