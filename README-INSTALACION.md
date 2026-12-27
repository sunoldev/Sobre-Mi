# Instalación de Four Box AI

## Desarrollo local

Desde la raíz, abre PowerShell para ejecutar el backend. Conserva tu `backend/.env` si ya existe. Si vas a crear uno, copia `backend/.env.example` y completa `AI_BASE_URL`, `AI_API_KEY` y `AI_MODEL` con los valores del proveedor compatible con Chat Completions.

```powershell
Set-Location backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

En otra terminal, desde la raíz, prepara un directorio con los archivos públicos del sitio. La copia evita servir el código del backend, los archivos de Git y las variables de entorno.

```powershell
$siteOutput = (New-Item -ItemType Directory -Path (Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString()))).FullName
Copy-Item -LiteralPath index.html, assets, widget, robots.txt -Destination $siteOutput -Recurse
python -m http.server 5500 --bind 127.0.0.1 --directory $siteOutput
```

Abre http://127.0.0.1:5500 y pulsa «¿Hablamos?». Repite la copia en un directorio nuevo para previsualizar cambios. FastAPI expone `/health` y la documentación interactiva en http://127.0.0.1:8000/docs. Si el proveedor aún no está configurado, el endpoint de chat devuelve 503 y el widget permite reenviar el texto.

## Producción

Publica únicamente `index.html`, `robots.txt`, `assets/` y `widget/` en el hosting estático. Configura el backend como servicio Python independiente con `backend/` como directorio raíz, `pip install -r requirements.txt` para instalar y `uvicorn app.main:app --host 0.0.0.0 --port $PORT` como comando de inicio en un entorno que inyecte `PORT`. Guarda las variables del proveedor en el gestor de secretos del servicio.

El portafolio lleva `data-api-url="/"` y espera un proxy HTTPS que reenvíe `POST /api/v1/chat` a FastAPI. Si el hosting solo sirve archivos, configura `data-api-url` con la URL base HTTPS real del backend y agrega el origen exacto del portafolio a `ALLOWED_ORIGINS` en el servidor. Los orígenes se separan por comas y se escriben sin barra final. Comprueba `/health` y prueba un mensaje desde el dominio publicado.

## Usar el widget en otra web

Copia o aloja juntos `widget.js` y `widget.css`. El JavaScript carga la hoja de estilo desde su propia ubicación.

```html
<script src="/widget/widget.js" defer
  data-api-url="https://api.example.com"
  data-local-api-url="http://127.0.0.1:8000"
  data-assistant-name="Four Box AI"
  data-accent="#e8b969"
  data-violet="#6938c5"></script>
```

`data-api-url` contiene la URL base, sin `/api/v1/chat`. `data-local-api-url` se usa al abrir el sitio en loopback. Puedes definir `data-greeting` para adaptar el saludo al sitio.

## Preparar cambios para GitHub

Revisa `git status --short` y `git diff --cached --stat`. Usa `git check-ignore backend/.env` y verifica que `git ls-files -- backend/.env` no liste el archivo. El repositorio admite `backend/.env.example` como plantilla.

Verifica el destino y compara su rama `main` con el historial local antes de publicar. Si tienen historiales independientes, conserva ambos y porta los cambios revisados a una rama basada en el remoto antes de abrir un pull request.
