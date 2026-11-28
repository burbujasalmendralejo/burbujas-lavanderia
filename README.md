# BURBUJAS LAVANDERÍA — Sitio web informativo

Sitio web corporativo e informativo de **BURBUJAS LAVANDERÍA**, servicio de lavandería profesional para empresas en Almendralejo (Badajoz): hoteles, clínicas, centros sanitarios, restaurantes y otros negocios.

**Web publicada:** https://burbujasalmendralejo.github.io/burbujas-lavanderia/

---

## Arquitectura y principios de diseño

- **100 % estático y compatible con GitHub Pages:** HTML5 semántico, CSS3 con sistema de variables de diseño y JavaScript modular ligero sin dependencias externas de ejecución.
- **Dirección visual editorial y contenida:** paleta limpia inspirada en textiles recién planchados y agua serena (`#F9FBFD`, `#F1F5F8`, `#102338`, `#187594`, `#6ACCE2`), tipografía editorial `Newsreader` + geométrica `Plus Jakarta Sans` y fotografía editorial optimizada.
- **Accesibilidad WCAG 2.1 AA:** contraste verificado en todos los textos y controles interactivos, navegación por teclado con gestión de foco, regiones `aria-live`, modal `<dialog>` nativo y soporte completo de `prefers-reduced-motion`.
- **Experiencia orientada a empresas:** identificación inmediata por sectores conectada con preselección inteligente en el formulario de presupuestos, estado de horario en tiempo real (`Europe/Madrid`) y envío automático directo a `burbujasalmendralejo@gmail.com` mediante FormSubmit (con respaldo inmediato de `mailto:`, Gmail Web y copiado de resumen).

---

## Cómo añadir teléfono y WhatsApp definitivos

Abre [`app.js`](./app.js) y edita el bloque `CONFIG` al inicio del archivo:

```js
const CONFIG = {
  email: 'burbujasalmendralejo@gmail.com',
  phone: '+34 924 00 00 00',   // Dejar vacío '' para mantenerlo oculto
  whatsapp: '34600000000',     // Solo dígitos con prefijo país; dejar '' para ocultarlo
  timezone: 'Europe/Madrid'
};
```

Al rellenar `phone` y/o `whatsapp`, la sección de contacto y el botón directo de WhatsApp en la solicitud de presupuesto se activan automáticamente.

---

## Publicación en GitHub Pages

1. Sube estos archivos a un repositorio público de GitHub (el archivo `.gitignore` ya excluye documentos PDF internos y `.nojekyll` evita procesamientos innecesarios).
2. En el repositorio, entra en **Settings → Pages → Build and deployment**.
3. Selecciona **Deploy from a branch**, rama `main` y carpeta `/ (root)`, y guarda.
4. *(Opcional recomendado)* Cuando tengas tu URL pública final (`https://<usuario>.github.io/<repositorio>/`), actualiza la meta etiqueta `og:image` en [`index.html`](./index.html) con la URL HTTPS absoluta de `./assets/images/hero-linens.jpg` para que la vista previa al compartir el enlace por WhatsApp o redes muestre la fotografía principal.
