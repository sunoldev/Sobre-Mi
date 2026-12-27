# SunolDev — Portafolio profesional

[![CI](https://github.com/sunoldev/Sobre-Mi/actions/workflows/ci.yml/badge.svg)](https://github.com/sunoldev/Sobre-Mi/actions/workflows/ci.yml)

Portafolio de **Christian Suñol**, desarrollador de software y fundador de **Four Box**.

SunolDev representa mi trabajo y experiencia como desarrollador. Four Box es la empresa desde la que impulsamos productos y soluciones tecnológicas para negocios. Ambas marcas se complementan: una presenta al profesional y la otra a la compañía.

## Proyectos destacados

| Proyecto | Descripción | Código |
|---|---|---|
| Blue Havana Real Estate | Plataforma inmobiliaria con Angular, FastAPI y Supabase. | [Repositorio](https://github.com/sunoldev/Blue-Havana-RE) |
| FlowStock | Aplicación Flutter para inventario, cierres y reportes de ventas. | [Repositorio](https://github.com/sunoldev/Control-Inventario) |
| Barber Check-In | Sistema de registro y recepción de clientes para barberías. | [Repositorio](https://github.com/sunoldev/barberia) |
| IA para agricultura | Proyecto académico de ML, lógica difusa y selección genética de variables. | [Repositorio](https://github.com/sunoldev/TC_IA_Agricultura) |

## Tecnologías

Angular · TypeScript · Python · FastAPI · Flutter · Dart · Supabase · SQL · SQLite · APIs REST · Machine Learning

Las tecnologías corresponden a las herramientas presentes en los proyectos publicados. Consulta cada repositorio para conocer requisitos y estado.

## Ejecutar el sitio localmente

Sitio estático, sin dependencias npm ni compilación:

```bash
python -m http.server 8000
```

Abre http://localhost:8000. También puedes abrir `index.html` directamente.

## Validación

```bash
python scripts/check_site.py
```

Comprueba archivos y enlaces internos locales; no verifica la disponibilidad de servicios externos. La validación se ejecuta automáticamente mediante GitHub Actions en cada push a `main` y en cada pull request.

## Publicación

Compatible con GitHub Pages, Cloudflare Pages y otros hostings estáticos. Usa la raíz del repositorio como directorio de publicación.

## Four Box AI

El asistente utiliza FastAPI en `backend/`, un widget reutilizable en `widget/`
y una base de conocimiento Markdown en `backend/app/knowledge/`. Sigue la
[guía de instalación](README-INSTALACION.md) para probarlo y publicar el backend.

## Marcas

- **SunolDev:** marca personal, perfil profesional y portafolio.
- **Four Box:** empresa y marca comercial de productos y servicios tecnológicos.

## Contacto

- **GitHub:** [@sunoldev](https://github.com/sunoldev)
- **Instagram:** [@sunoldev](https://www.instagram.com/sunoldev/)
- **WhatsApp:** [Contactar](https://wa.me/13466819764)
- **Email:** [csunol73@icloud.com](mailto:csunol73@icloud.com)

© SunolDev.
