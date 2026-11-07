# Ruta's Chickens - Aplicación Móvil

## Descripción

Ruta's Chickens es una aplicación móvil desarrollada para una pollería, que permite a los clientes registrarse, iniciar sesión y gestionar sus pedidos de manera sencilla.

El proyecto fue desarrollado como parte del curso de Desarrollo de Aplicaciones Móviles, aplicando conceptos de React Native, TypeScript, navegación entre pantallas, componentes reutilizables, React Hooks y gestión de estados mediante Context API y useReducer.

## Funcionalidades

### Autenticación de usuarios

- Registro de usuarios con nombre, teléfono, correo electrónico y contraseña.
- Inicio de sesión mediante correo electrónico y contraseña.
- Validación de campos obligatorios y formatos.
- Cierre de sesión.
- Bienvenida personalizada con el nombre del usuario.

### Gestión de pedidos

- Registro de nuevos pedidos.
- Selección de modalidad: entrega a domicilio o recojo en tienda.
- Validación de los datos del pedido.
- Listado de pedidos registrados.
- Búsqueda de pedidos por cliente, teléfono, descripción o identificador.
- Filtros por estado: Pendiente, En proceso y Finalizado.
- Visualización del detalle de cada pedido.
- Edición de pedidos existentes.
- Eliminación de pedidos con confirmación.
- Visualización de pedidos recientes en la pantalla principal.

### Interfaz de usuario

- Diseño personalizado para Ruta's Chickens.
- Navegación entre las diferentes pantallas.
- Componentes reutilizables mediante Props.
- Formularios con mensajes de validación.
- Tarjetas y etiquetas visuales para identificar los estados de los pedidos.
- Interfaz adaptable para dispositivos móviles y pruebas en navegador.

## Tecnologías utilizadas

- React Native
- Expo SDK 58
- TypeScript
- Expo Router
- React Hooks: useState y useEffect
- Context API
- useReducer
- StyleSheet
- FlatList
- Lucide React Native

## Estructura principal del proyecto

```text
src/
├── app/
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── registro.tsx
│   ├── home.tsx
│   ├── pedido.tsx
│   ├── mis-pedidos.tsx
│   ├── detalle-pedido.tsx
│   └── editar-pedido.tsx
├── components/
│   └── CampoFormulario.tsx
├── constants/
│   └── colores.ts
└── context/
    ├── PedidosContext.tsx
    └── UsuariosContext.tsx
```

## Requisitos

- Node.js y npm
- Visual Studio Code u otro editor de código
- Expo Go compatible con el proyecto, un emulador Android o un navegador web

## Instalación y ejecución

**1. Clonar el repositorio:**

```bash
git clone https://github.com/amattiasmc/rutas-chickens-app-movil.git
```

**2. Ingresar a la carpeta del proyecto:**

```bash
cd rutas-chickens-app-movil
```

**3. Instalar las dependencias:**

```bash
npm install
```

**4. Iniciar la aplicación:**

```bash
npx expo start
```

**5. Abrir la aplicación:**

Utilizar un emulador Android, Expo Go compatible o la opción web disponible en Expo.

## Acceso de prueba

Para utilizar la aplicación, primero se debe crear una cuenta desde la opción **Crear cuenta**.

El registro solicita:

- Nombre completo
- Número de teléfono
- Correo electrónico
- Contraseña de al menos 8 caracteres

Después del registro, el usuario puede iniciar sesión utilizando el correo electrónico y la contraseña registrados.

No existen credenciales predeterminadas.

## Funcionamiento del CRUD

La aplicación implementa las operaciones principales de gestión de pedidos:

| Operación | Funcionalidad                                       |
| --------- | --------------------------------------------------- |
| CREATE    | Registrar un nuevo pedido.                          |
| READ      | Consultar el listado y los detalles de los pedidos. |
| UPDATE    | Editar la información de un pedido existente.       |
| DELETE    | Eliminar un pedido previa confirmación.             |

Los pedidos se administran mediante Context API y useReducer, permitiendo compartir y actualizar los datos entre diferentes pantallas sin utilizar una base de datos.

## Consideraciones

- La aplicación es un proyecto académico de demostración.
- Los usuarios y pedidos se almacenan temporalmente en memoria.
- Al reiniciar completamente la aplicación, los registros y las cuentas creadas pueden perderse.
- No se utiliza una base de datos ni un servidor de autenticación.
- El almacenamiento de contraseñas en memoria es demostrativo y no debe utilizarse como mecanismo de seguridad en producción.
- La gestión de pedidos todavía no está aislada por usuario, por lo que se requiere implementar control de acceso antes de utilizar la aplicación con clientes reales.
- Los estados de los pedidos son Pendiente, En proceso y Finalizado.

## Estado del proyecto

Versión correspondiente al desarrollo definitivo del curso de Desarrollo de Aplicaciones Móviles.

Se han implementado las funcionalidades principales de autenticación, navegación, validación de formularios y CRUD de pedidos utilizando React Native, TypeScript, Context API y useReducer.
