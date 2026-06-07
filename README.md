# Hotel Reservations — Frontend

Aplicación Angular 21 para la gestión de tipos de habitación, habitaciones y reservas de un hotel. Consume la API REST del backend Spring Boot.

---

## Tecnologías

| Tecnología | Versión |
|---|---|
| Angular | 21 |
| Angular Material | 19 |
| TypeScript | 5.x |
| RxJS | 7.x |

---

## Requisitos previos

- Node.js 20+
- Angular CLI 19+
- Backend corriendo en `http://localhost:8080`

```bash
npm install
ng serve        # http://localhost:4200
ng build        # build de producción
```

---

## Estructura del proyecto

```
src/
├── app/
│   ├── core/
│   │   ├── interceptors/
│   │   │   └── error.interceptor.ts       # Manejo global de errores HTTP
│   │   ├── models/
│   │   │   ├── room-type.model.ts
│   │   │   ├── room.model.ts
│   │   │   └── reservation.model.ts
│   │   └── services/
│   │       ├── room-type.service.ts
│   │       ├── room.service.ts
│   │       └── reservation.service.ts
│   ├── features/
│   │   ├── room-type-manager/             # CRUD tipos de habitación
│   │   ├── room-manager/                  # CRUD habitaciones
│   │   └── reservation-manager/           # CRUD reservas
│   └── shared/
│       ├── base-field.directive.ts        # Clase base abstracta para inputs
│       ├── validators.ts                  # Validators reutilizables
│       ├── text-input/
│       ├── date-input/
│       ├── select-input/
│       ├── form-card/
│       ├── table-card/
│       ├── form-error/
│       └── data-table/
└── environments/
    ├── environment.ts                     # dev  → apiUrl: localhost:8080
    └── environment.prod.ts                # prod → reemplazado en ng build
```

---

## Entornos

La URL base del API se define en `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080',
};
```

En producción (`ng build`) Angular CLI reemplaza automáticamente el archivo por `environment.prod.ts`. Para apuntar a otro servidor solo se modifica `apiUrl` en ese archivo.

---

## Arquitectura

### Enfoque de Signals

Toda la lógica reactiva usa la API de signals de Angular 19+:

| API | Uso |
|---|---|
| `input()` / `input.required()` | Inputs de componentes |
| `computed()` | Estado derivado |
| `effect()` | Efectos secundarios reactivos |
| `viewChild.required()` | Referencia a elementos del DOM/componentes |
| `contentChildren()` | Consulta de contenido proyectado |
| `rxResource()` | Fetching reactivo de datos HTTP |
| `toSignal()` / `toObservable()` | Puente RxJS ↔ Signals |

### Patrón de feature component

Cada vista sigue la misma estructura:

```
FormCard  ←  formulario con validación reactiva
TableCard ←  tabla con estado de carga y vacío
```

El submit siempre usa `viewChild.required(FormGroupDirective)` para llamar a `resetForm()`, lo que limpia tanto los valores como el estado `submitted` de Angular Material — evita que los inputs queden marcados en rojo tras un registro exitoso.

---

## Shared Components

Todos extienden o usan `BaseFieldDirective` para manejar mensajes de error de forma reactiva.

### `BaseFieldDirective`

Clase base abstracta (`@Directive`) para los tres componentes de input. Centraliza la lógica de mensajes de error.

**Inputs:**

| Input | Tipo | Descripción |
|---|---|---|
| `control` | `FormControl` (requerido) | Control del formulario |
| `label` | `string` (requerido) | Etiqueta del campo |
| `errors` | `Record<string, string>` | Mensajes de error adicionales o sobrescritos |

**Cómo funciona la detección de errores:**

```typescript
// Escucha statusChanges Y TouchedChangeEvent para detectar
// cuando el usuario sale del campo sin escribir nada
private readonly status = toSignal(
  toObservable(this.control).pipe(
    switchMap(ctrl => merge(
      ctrl.statusChanges,
      ctrl.events.pipe(filter(e => e instanceof TouchedChangeEvent))
    ).pipe(startWith(ctrl.status)))
  )
);
```

Cada subclase define `protected abstract readonly defaultErrors` con los mensajes por defecto para sus tipos de error.

---

### `TextInputComponent` — `app-text-input`

Input de texto o número con validación integrada.

```html
<app-text-input
  [control]="form.controls.name"
  label="Nombre"
  placeholder="Ej: Suite"
  inputType="text"
  [errors]="{ maxlength: 'Máximo 20 caracteres' }" />
```

| Input | Tipo | Default |
|---|---|---|
| `placeholder` | `string` | `''` |
| `inputType` | `string` | `'text'` |

---

### `DateInputComponent` — `app-date-input`

Datepicker de Angular Material. Formato de visualización: `dd/MM/yyyy` (locale `es-PE`).

```html
<app-date-input
  [control]="form.controls.checkIn"
  label="Check-in"
  [min]="today"
  [max]="someDate" />
```

| Input | Tipo | Default |
|---|---|---|
| `min` | `Date \| null` | `null` |
| `max` | `Date \| null` | `null` |

---

### `SelectInputComponent` — `app-select-input`

Select con opciones tipadas. Recibe un array de `SelectOption` para evitar el problema de proyección de `mat-option` en componentes hijos.

```html
<app-select-input
  [control]="form.controls.roomTypeId"
  label="Tipo de habitación"
  [options]="roomTypeOptions()"
  hint="Texto de ayuda opcional" />
```

```typescript
export interface SelectOption {
  value: unknown;
  label: string;
}
```

Las opciones se generan con `computed()` en el feature component:

```typescript
protected readonly roomTypeOptions = computed<SelectOption[]>(() =>
  (this.roomTypesResource.value() ?? []).map(t => ({ value: t.id, label: t.name }))
);
```

---

### `FormCardComponent` — `app-form-card`

Envuelve un formulario en un `mat-card`.

```html
<app-form-card title="Registrar Habitación">
  <form [formGroup]="form" (ngSubmit)="onSubmit()" class="form">
    ...
  </form>
</app-form-card>
```

---

### `TableCardComponent` — `app-table-card`

`mat-card` con manejo de estado de carga y lista vacía.

```html
<app-table-card
  title="Habitaciones registradas"
  [loading]="roomsResource.isLoading()"
  [empty]="!roomsResource.value()?.length"
  emptyMessage="No hay habitaciones registradas.">
  ...
</app-table-card>
```

---

### `DataTableComponent` — `app-data-table`

Envuelve `mat-table` y registra automáticamente las definiciones de columna proyectadas vía `ng-content`.

```html
<app-data-table [dataSource]="roomsResource.value() ?? []" [columns]="displayedColumns">
  <ng-container matColumnDef="name">
    <th mat-header-cell *matHeaderCellDef>Nombre</th>
    <td mat-cell *matCellDef="let row">{{ row.name }}</td>
  </ng-container>
</app-data-table>
```

> Las definiciones de columna (`matColumnDef`, `*matHeaderCellDef`, `*matCellDef`) deben importar `MatTableModule` en el feature component, ya que Angular no hereda los imports de componentes hijos.

El registro se hace con `contentChildren(MatColumnDef)` + `effect()`:

```typescript
constructor() {
  effect(() => {
    this.columnDefs().forEach(def => this.table().addColumnDef(def));
  });
}
```

---

### `FormErrorComponent` — `app-form-error`

Muestra errores de validación a nivel de grupo (cross-field).

```html
<app-form-error
  [group]="form"
  error="checkOutBeforeCheckIn"
  message="El check-out debe ser posterior al check-in"
  [touchControl]="form.controls.checkOut" />
```

| Input | Tipo | Descripción |
|---|---|---|
| `group` | `AbstractControl` (requerido) | FormGroup a observar |
| `error` | `string` (requerido) | Clave del error |
| `message` | `string` (requerido) | Mensaje a mostrar |
| `touchControl` | `AbstractControl \| null` | Control cuyo `touched` controla la visibilidad |

---

### `validators.ts`

```typescript
// Equivalente al @NotBlank de Jakarta Validation
// Rechaza strings de solo espacios en blanco
export function notBlank(ctrl: AbstractControl): ValidationErrors | null
```

---

## Interceptor de errores

`error.interceptor.ts` captura todos los errores HTTP globalmente, muestra un `MatSnackBar` y retorna `EMPTY` para que el `subscribe` de los componentes no reciba el error.

| Status | Mensaje |
|---|---|
| `0` | No se pudo conectar con el servidor |
| `400` | Solicitud inválida |
| `404` | Recurso no encontrado |
| `409` | El recurso ya existe |
| `>= 500` | Error interno del servidor |
| Otro | Ocurrió un error inesperado |

Si el backend envía un campo `error` en el body de la respuesta, ese mensaje tiene prioridad.

---

## Rutas

| Ruta | Componente | Descripción |
|---|---|---|
| `/room-types` | `RoomTypeManagerComponent` | Gestión de tipos de habitación |
| `/rooms` | `RoomManagerComponent` | Gestión de habitaciones |
| `/reservations` | `ReservationManagerComponent` | Gestión de reservas |

La ruta raíz `/` redirige a `/room-types`.

---

## Validaciones (alineadas al backend)

### Tipo de habitación

| Campo | Validación |
|---|---|
| `name` | Requerido, no solo espacios, máx. 20 caracteres |
| `description` | Opcional, máx. 100 caracteres |

### Habitación

| Campo | Validación |
|---|---|
| `numberRoom` | Requerido, no solo espacios, máx. 20 caracteres |
| `roomTypeId` | Requerido |
| `price` | Requerido, mín. 0.01, máx. 99,999,999.99 |

### Reserva

| Campo | Validación |
|---|---|
| `customerName` | Requerido, no solo espacios, máx. 100 caracteres |
| `roomId` | Requerido |
| `checkIn` | Requerido, no anterior a hoy |
| `checkOut` | Requerido, posterior al check-in |

<img width="1903" height="923" alt="image" src="https://github.com/user-attachments/assets/1cd1cc07-6dfa-4947-b8a1-084494327cb1" />

<img width="665" height="507" alt="image" src="https://github.com/user-attachments/assets/68aeff94-3787-494d-a017-7f3758c9a053" />

<img width="1919" height="917" alt="image" src="https://github.com/user-attachments/assets/1b587ae0-26dc-42c0-a33a-25b3c30b3afa" />

<img width="1884" height="749" alt="image" src="https://github.com/user-attachments/assets/bf168616-31a9-4c8d-8f56-d0262c3c396d" />

