# Acceso administrativo de NESB Store

El panel y las políticas de Supabase usan `app_metadata.nesb_admin = true`
para identificar a los administradores.

## Activación

1. Prueba la migración en un proyecto de Supabase de pruebas con el esquema
   existente de la tienda. Requiere las tablas `productos`, `producto_imagenes`,
   `carousel` y `fondo`, y presupone que los buckets de imágenes ya están
   configurados para servir sus URLs públicas.
2. Antes de actualizar el panel o aplicar la migración a producción, asigna el
   permiso a cada cuenta administrativa existente. Copia su UUID desde
   **Authentication → Users** y ejecuta en el editor SQL del proyecto correcto
   esta consulta con el UUID correspondiente.

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
     || '{"nesb_admin": true}'::jsonb
   where id = '<UUID_DEL_ADMINISTRADOR>'::uuid
   returning id;
   ```

3. Comprueba que se devolvió el UUID esperado. Aplica
   [la migración](migrations/20261206000100_admin_access.sql) y despliega el panel.
   Las cuentas administrativas deben cerrar sesión y volver a entrar para
   obtener un token actualizado.

## Verificación en pruebas

| Cuenta | Catálogo e imágenes | Panel | Escrituras en tablas y buckets de la tienda |
| --- | --- | --- | --- |
| Visitante | Disponibles | Redirige al inicio de sesión | Denegadas |
| Usuario autenticado común | Disponibles | Muestra un error al iniciar sesión | Denegadas |
| Administrador | Disponibles | Acceso permitido | Permitidas |

Comprueba los permisos de escritura con sesiones reales y datos desechables.
Para actualizaciones y borrados denegados, verifica que los registros y objetos
siguen intactos. Revisa también las políticas, funciones y vistas existentes
que expongan estas tablas, porque una operación privilegiada puede saltarse RLS.

Para revocar el permiso, elimina la propiedad `nesb_admin` de
`raw_app_meta_data`. Un token ya emitido puede conservar el permiso hasta su
vencimiento. Mantén las claves privilegiadas fuera del código frontend.

## Prueba de compra y cambios de productos

Aplica también [la migración de productos](migrations/20261206000200_product_writes.sql)
antes de desplegar el panel actualizado. El hosting debe servir `index.html`
en rutas de la tienda como `/producto/:id`, manteniendo las rutas de archivos
estáticos.

En el despliegue de pruebas, abre una ficha disponible desde una pestaña nueva
y comprueba que WhatsApp muestra el nombre del producto en el mensaje. Repite
con un producto agotado y comprueba que no ofrece el botón de consulta.

Usa un producto desechable para comprobar creación, edición y borrado con fotos.
Simula un error al guardar la galería y comprueba que la transacción conserva
el registro anterior. Simula un error en el borrado de archivos y comprueba que
el registro ya no aparece y que el panel informa de la limpieza pendiente.
Si se pierde la respuesta del servidor durante un guardado, revisa la tabla
antes de reintentar. Las fotos subidas se conservan en ese caso para proteger
las referencias de un guardado que sí llegó a completarse.

## Modo preapertura

Aplica [la migración de preapertura](migrations/20261209000100_preapertura.sql)
después de la migración de acceso administrativo y antes de desplegar esta
versión del sitio. La migración activa la cuenta regresiva para el 20 de
diciembre de 2026 a las 8:00 a. m., hora de Colombia.

En **Administración → Preapertura** puedes cambiar la fecha o desactivar el
modo. El sitio consulta el reloj de Supabase y abre cuando llega la fecha,
sin tareas programadas. Las rutas directas del catálogo muestran la misma
pantalla de preapertura. El inicio de sesión y las rutas administrativas
siguen disponibles. Las políticas de las demás tablas y los buckets públicos
conservan su acceso previo.

Durante el desarrollo en Vite o al abrir el sitio en `localhost`, la sección
**Preapertura** usa una configuración independiente guardada en el navegador.
El interruptor y la fecha locales no se escriben en Supabase. La tienda
publicada conserva su propia configuración en la base de datos.

## Tallas y variantes de color

Aplica [la migración de variantes](migrations/20261209000200_product_options.sql)
después de las migraciones de acceso administrativo y escritura de productos,
y antes de publicar el formulario actualizado. Los productos existentes
conservan su foto principal. Sus tallas y colores se asignan en
**Administración → Productos → Editar**. Las fotos antiguas se conservan
en Supabase.
