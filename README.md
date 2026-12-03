<img src="assets/icon.svg" width="64" height="64" alt="">

# Doble Trazo (nombre provisorio)

Sitio del estudio: dos dibujantes bajo un mismo sello. Hecho con [Astro](https://astro.build), se edita desde [Pages CMS](https://pagescms.org) y se publica gratis en [Cloudflare Pages](https://pages.cloudflare.com).

> Los nombres, textos e imágenes actuales son **placeholders**. Todo se cambia desde el panel (ver abajo) o editando los archivos de `src/content/`.

## Páginas

| Ruta | Qué muestra |
|---|---|
| `/` | Portada: título animado, carrusel de destacados, los dos artistas, servicios y lo último |
| `/obras` | Archivo completo con filtros por artista y tipo (`/obras?artista=bruno&tipo=comic`) |
| `/obras/<obra>` | Detalle de cada obra, con todas sus imágenes |
| `/estudio` | Presentación del estudio y de los dos integrantes |
| `/estudio/<artista>` | Perfil y portfolio individual |
| `/servicios` | Servicios con ejemplos y cómo trabajamos |
| `/contacto` | Formulario, email y redes |

## Dónde está el contenido

```
src/content/obras/*.md        una obra por archivo (título, imágenes, artistas, tipo, fecha, destacado, descripción)
src/content/artistas/*.md     un perfil por artista (nombre, rol, foto, color, redes, bio)
src/content/ajustes/estudio.yml  nombre del estudio, lema, email, redes, servicios
src/assets/obras/             imágenes de las obras (Astro las achica y convierte a WebP solo)
src/assets/artistas/          fotos de los artistas
.pages.yml                    configuración del panel
```

## Trabajar en local

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/
```

## Publicación

El sitio está en **https://fefucho.github.io/web-dibujos-michel/** (GitHub Pages, gratis).

Cada cambio que llega a la rama `main`, ya sea desde el panel o desde código, dispara la acción `.github/workflows/deploy.yml`, que arma el sitio y lo publica en uno o dos minutos. El avance se ve en la pestaña *Actions* del repositorio.

### Panel de carga (Pages CMS)

1. Entrar a [app.pagescms.org](https://app.pagescms.org) con la cuenta de GitHub dueña del repo y elegir `web-dibujos-michel`. El panel aparece en español con *Obras*, *Artistas* y *Datos del estudio*.
2. **Invitar a quien sube los dibujos**: en Pages CMS → *Collaborators* → invitar por email. No necesita cuenta de GitHub; solo puede editar contenido e imágenes.

### Formulario de contacto (opcional)

Sacar una clave gratis en [web3forms.com](https://web3forms.com) con el email del estudio y pegarla en *Datos del estudio → Clave de Web3Forms*. Sin clave, el botón "Enviar" abre el correo del visitante con el mensaje armado.

### Pasar a un dominio propio más adelante

En `.github/workflows/deploy.yml` cambiar `SITE_URL` por el dominio y `BASE_PATH` por `/`, y configurar el dominio en *Settings → Pages* del repo. También se puede mover a Cloudflare Pages (build `npm run build`, salida `dist`, con las mismas dos variables).

## Subir una obra nueva (para quien carga contenido)

1. Entrar al panel → **Obras** → **Subir obra nueva**.
2. Completar título, imágenes (la primera es la portada), de quién es, tipo de trabajo y fecha.
3. Tildar *Destacar en la portada* si querés que aparezca en el carrusel.
4. Guardar. En un minuto está en la web.

Recomendación: imágenes en JPG o PNG de 2000 a 3000 px de lado largo.

## Cambiar placeholders

- Nombre del estudio, lema, email y redes: *Datos del estudio*.
- Nombre y datos del socio: *Artistas → Tomás* (nombre provisorio).
- Las obras de ejemplo se pueden borrar desde *Obras* cuando estén las reales.
- Colores y tipografías generales: `src/styles/global.css` (`--a1`, `--a2`, `--paper`, `--ink`).
