# Ruta's Chickens — Aplicación móvil

Aplicación móvil académica para una pollería, desarrollada con **React Native, Expo y TypeScript**. Permite registrar usuarios, consultar un catálogo de productos y gestionar pedidos, incluso cuando se pierde la conexión a internet después de haber iniciado sesión y cargado los datos necesarios.

Este proyecto fue realizado para el curso **Desarrollo de Aplicaciones Móviles** de IDAT.

## Funcionalidades

### Usuarios y autenticación

- Registro e inicio de sesión mediante **Firebase Authentication** (correo y contraseña).
- Validación de formularios y protección de pantallas según la sesión del usuario.
- Persistencia de la sesión iniciada.
- Perfil de usuario con edición de nombre y teléfono.
- Cierre de sesión.

### Catálogo de productos

- Consulta del catálogo desde un servicio REST basado en **Firebase Realtime Database**.
- Visualización de imágenes, nombres y precios de los productos.
- Indicadores de carga y manejo de errores de consulta.
- Caché local del catálogo en SQLite para consultarlo sin conexión después de una carga exitosa.
- Archivo `firebase/catalogo-inicial.json` con los datos iniciales del catálogo.

### Gestión de pedidos (CRUD)

- **Crear:** elegir productos, indicar cantidades y registrar un pedido.
- **Leer:** ver el historial, buscar, filtrar y consultar detalles de pedidos.
- **Actualizar:** editar los datos de un pedido existente.
- **Eliminar:** borrar pedidos con confirmación.
- Consultar precios, importes, estados y fechas de los pedidos.
- Mostrar únicamente los pedidos asociados al usuario autenticado.

### Persistencia y sincronización

- Almacenamiento local de pedidos mediante **SQLite**.
- Respaldo y sincronización de pedidos en **Firebase Realtime Database**.
- Registro, edición y eliminación de pedidos sin conexión, con una sesión previamente iniciada.
- Sincronización automática de cambios pendientes al recuperar conectividad.
- Tratamiento de eliminaciones pendientes y prevención de duplicados durante la sincronización.

> **Nota:** para utilizar el catálogo sin internet es necesario haberlo descargado previamente. La autenticación inicial y el registro de una cuenta requieren conexión.

### Interfaz

- Diseño visual propio de Ruta's Chickens, adaptado a Android.
- Navegación con **Expo Router** y barra inferior de pestañas.
- Pantallas de inicio de sesión, registro, inicio, menú, mis pedidos, detalle, edición y perfil.
- Componentes reutilizables, validación visible e íconos de **lucide-react-native**.
- Ícono de Android personalizado y animación del gallo en scooter al iniciar la aplicación.

## Tecnologías utilizadas

| Tecnología                            | Uso                                                        |
| ------------------------------------- | ---------------------------------------------------------- |
| React Native y Expo SDK 58            | Desarrollo y ejecución de la aplicación móvil              |
| TypeScript                            | Tipado del código                                          |
| Expo Router                           | Navegación y rutas protegidas                              |
| React Hooks, Context API y useReducer | Estado y lógica de interfaz                                |
| Expo SQLite                           | Persistencia local y soporte sin conexión                  |
| Firebase Authentication               | Registro, inicio de sesión y persistencia de autenticación |
| Firebase Realtime Database            | Catálogo REST, perfiles y sincronización de pedidos        |
| AsyncStorage                          | Soporte para persistencia de la sesión                     |
| lucide-react-native                   | Iconografía de la interfaz                                 |
| EAS Build / EAS Update                | Generación de APK y publicación de actualizaciones         |

## Organización del proyecto

```text
assets/
└── images/
    ├── branding/          # Recursos gráficos del gallo y la marca
    └── products/          # Fotografías de productos
firebase/
└── catalogo-inicial.json # Datos iniciales del catálogo
src/
├── app/                  # Rutas de Expo Router
│   ├── (tabs)/            # Inicio, menú, pedidos y perfil
│   ├── _layout.tsx        # Proveedores y rutas protegidas
│   ├── index.tsx          # Inicio de sesión
│   ├── registro.tsx
│   ├── detalle-pedido.tsx
│   └── editar-pedido.tsx
├── domain/
│   └── models/            # Modelos Pedido, Producto y Usuario
├── infrastructure/
│   ├── database/          # Inicialización de SQLite
│   ├── firebase/          # Configuración de Firebase
│   ├── repositories/      # Acceso a datos de pedidos
│   └── services/          # Autenticación, catálogo, perfil y sincronización
└── presentation/
    ├── components/        # Componentes reutilizables e intro animada
    ├── context/           # Estado compartido de usuarios y pedidos
    └── screens/           # Pantallas de la aplicación
```

La organización separa **presentación**, **modelos de dominio** e **infraestructura**, para mantener independientes la interfaz y el acceso a los datos.

## Requisitos

- Node.js y npm.
- Git.
- Una cuenta y proyecto de Firebase con **Authentication (correo/contraseña)** y **Realtime Database** configurados.
- Un dispositivo Android o entorno de desarrollo compatible.
- Para generar un APK: una cuenta de Expo y acceso a EAS Build.

## Instalación y configuración

**1. Clonar la rama del proyecto final:**

```bash
git clone --branch proyecto-final --single-branch https://github.com/amattiasmc/rutas-chickens-app-movil.git
cd rutas-chickens-app-movil
```

**2. Instalar dependencias:**

```bash
npm ci
```

**3. Configurar Firebase:**

Crear un archivo `.env` en la raíz del proyecto usando `.env.example` como referencia y completar las variables `EXPO_PUBLIC_FIREBASE_*` con los valores del proyecto Firebase correspondiente.

```bash
# En PowerShell (Windows)
Copy-Item .env.example .env
```

Las variables de entorno `EXPO_PUBLIC_` se incluyen en el código cliente; **no deben tratarse como secretos de servidor**. La protección real de los datos debe aplicarse mediante autenticación y reglas de seguridad de Firebase. El archivo `.env` local no se incluye en Git.

**4. Preparar Firebase:**

- Habilitar el proveedor **Correo electrónico/Contraseña** en Firebase Authentication.
- Crear y configurar Realtime Database y sus reglas para usuarios autenticados.
- Cargar el catálogo inicial en la ruta `productos` de Realtime Database si todavía no está disponible. Se incluye un ejemplo de datos en `firebase/catalogo-inicial.json`.
- Revisar que la aplicación tenga acceso a las rutas necesarias para perfiles y pedidos de cada usuario.

**5. Iniciar el entorno de desarrollo:**

```bash
npx expo start
```

La experiencia completa de almacenamiento local, conexión/desconexión y sincronización debe comprobarse en **Android**. La disponibilidad de Expo Go depende de la compatibilidad con la versión del SDK; para la entrega se utiliza un APK generado mediante EAS.

## Comprobación del proyecto

Verificar los tipos de TypeScript:

```bash
npx tsc --noEmit
```

### Pruebas funcionales sugeridas

1. Registrar un usuario, iniciar sesión y cerrar sesión.
2. Consultar productos, precios e imágenes con internet.
3. Crear, consultar, editar y eliminar un pedido.
4. Cerrar y reabrir la aplicación; comprobar persistencia de sesión y pedidos.
5. Con la sesión iniciada y el catálogo cargado, desactivar internet y crear o editar un pedido.
6. Recuperar internet y verificar que los cambios aparezcan en Realtime Database sin duplicados.
7. Comprobar que una cuenta no muestre los pedidos de otra.

## Generación del APK de Android

El archivo `eas.json` incluye el perfil **`preview`** para generar un APK instalable.

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview
```

Antes de compilar, configurar también las variables de entorno necesarias en el entorno **`preview` de EAS**, ya que el archivo `.env` local no forma parte del repositorio.

Se puede consultar el historial de compilaciones en:

[Compilaciones de Ruta's Chickens en Expo](https://expo.dev/accounts/atmatiasmc/projects/rutas-chickens/builds)

Una vez que EAS termine, descargar el APK desde el enlace de la compilación e instalarlo en el dispositivo Android.

### Actualizaciones de JavaScript

Para una versión instalada compatible con el canal `preview`, los cambios de JavaScript y recursos admitidos pueden publicarse mediante:

```bash
npx eas-cli@latest update --channel preview --environment preview --message "Descripcion de cambios"
```

Los cambios nativos, como el ícono de Android o la configuración nativa del splash, requieren una **nueva compilación APK**.

## Acceso de prueba

No existen cuentas predeterminadas. Para utilizar la aplicación, crear una cuenta desde **Crear cuenta** utilizando un correo electrónico y una contraseña válida.

No se incluyen contraseñas ni credenciales personales en el repositorio.

## Alcance y consideraciones

- Proyecto académico desarrollado para demostrar autenticación, CRUD, persistencia local, consumo REST y sincronización con Firebase.
- La aplicación está orientada principalmente a **Android**.
- El funcionamiento sin conexión se apoya en SQLite y requiere datos previamente disponibles en el dispositivo.
- El acceso y aislamiento de los datos en la nube dependen de la correcta configuración de las **reglas de Firebase Realtime Database**.
- Las imágenes de productos se incluyen como recursos locales; no se implementó una subida de imágenes mediante Firebase Storage.
- El proyecto no incluye procesamiento real de pagos ni integración con servicios de reparto.

## Estado del proyecto

Versión final académica con autenticación Firebase, catálogo de productos, CRUD de pedidos, persistencia SQLite, sincronización con Realtime Database, navegación protegida y APK Android con identidad visual de Ruta's Chickens.

**Repositorio:** [rutas-chickens-app-movil — rama `proyecto-final`](https://github.com/amattiasmc/rutas-chickens-app-movil/tree/proyecto-final)
