# Ferretería Cayo

Plataforma web con Next.js para catálogo, carrito, pedidos, descuentos y gestión de usuarios. Incluye una base relacional SQLite y roles de cliente, vendedor y administrador.

## Ejecutar localmente

Requiere Node.js y npm. Desde la carpeta del proyecto:

```powershell
npm.cmd install
npm.cmd run db:init
npm.cmd run dev
```

El inicializador solicita los datos y una contraseña para crear el administrador. No existen credenciales predeterminadas. Abre http://localhost:3000/login y después /gestion. Para género puedes escribir 1 (Masculino) o 2 (Femenino); el teléfono exige +51 y nueve dígitos.

La base, sesiones y cuentas se guardan localmente en `data/ferreteria.sqlite`. Tanto `npm run dev` como `npm start` usan SQLite fuera de Vercel. Cada equipo debe inicializar su propia base. Para probar el modo de producción, ejecuta `npm run build` y luego `npm start`. Completa precios USD, peso, dimensiones y garantía del catálogo inicial desde Gestión.

## Verificación

```powershell
npm.cmd test
npm.cmd exec -- tsc --noEmit
npm.cmd run build
```

Las pruebas cubren usuarios, permisos, sesiones, pedidos, cuotas, descuentos, cancelación e inventario. test:coverage mide el módulo nuevo del servidor, no toda la aplicación.

## Documentación y alcance

- [Modelo relacional](docs/ER.md)
- [Operación, respaldo y recuperación](docs/SQLITE.md)
- [Esquema SQL](database/schema.sql)

SQLite requiere un solo proceso y almacenamiento persistente. Las instalaciones en Vercel usan Neon para autenticación, usuarios y consultas del catálogo. Configura `DATABASE_URL`, aplica `database/neon-auth.sql` y provisiona las tablas `products` y `categories` antes de usar Neon. Sin esa variable, la tienda muestra el catálogo inicial en modo de consulta. La gestión del catálogo, los pedidos y los descuentos requieren SQLite hasta completar su migración a PostgreSQL.
