// Arma rutas internas respetando la carpeta base del sitio
// (en GitHub Pages el sitio vive en /web-dibujos-michel; con dominio propio, en /).
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export const url = (path: string) => `${BASE}${path}` || '/';

export const sinBase = (pathname: string) => (BASE && pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname) || '/';
