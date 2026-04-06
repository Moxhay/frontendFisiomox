# FisioMox Design System

## Intent

**Who:** Fisioterapeutas gestionando citas y pacientes reservando tratamientos
**What:** Reservar citas, ver agenda, gestionar pacientes
**Feel:** Profesional y confiable - como un instrumento medico preciso

---

## Palette: Azul Medico - Frio y preciso

```css
:root {
  /* Primary - Medical Blue */
  --primary: #2563eb;
  --primary-hover: #1d4ed8;
  --primary-light: #dbeafe;

  /* Accent - Alert Red */
  --accent: #dc2626;
  --accent-hover: #b91c1c;
  --accent-light: #fee2e2;

  /* Surfaces */
  --background: #ffffff;
  --card: #ffffff;
  --muted: #f1f5f9;
  --border: #e2e8f0;

  /* Text */
  --foreground: #0f172a;
  --card-foreground: #0f172a;
  --muted-foreground: #64748b;
}
```

**Reasoning:** Blue conveys medical trust and precision. Pure white background feels clinical and clean. Red accent for urgency (pending payments, alerts).

---

## Typography

- **Font:** Geist Sans (configured), fallback Arial
- **Headings:** font-semibold
- **Body:** Regular weight
- **Muted text:** text-muted-foreground

---

## Depth & Surfaces

- **Approach:** Borders over shadows (more clinical/hygienic feel)
- **Cards:** `border border-border bg-card rounded-lg`
- **Elevation:** Minimal - flat design with subtle borders

---

## Spacing

- **Base unit:** 4px (Tailwind default)
- **Page padding:** `px-4 py-8 lg:px-8 lg:py-10`
- **Card padding:** `p-4 2xl:p-6`
- **Gap between sections:** `gap-6`

---

## Components

### Page Header

```tsx
<div className="flex items-center gap-3">
  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light">
    <Icon className="h-5 w-5 text-primary" />
  </div>
  <div>
    <h1 className="text-xl font-semibold text-foreground">Title</h1>
    <p className="text-sm text-muted-foreground">Subtitle</p>
  </div>
</div>
```

### Status Badges

| Status    | Style                               |
| --------- | ----------------------------------- |
| Confirmed | `bg-primary-light text-primary`     |
| Pending   | `bg-accent-light text-accent`       |
| Cancelled | `bg-muted text-muted-foreground`    |
| Available | `bg-emerald-100 border-emerald-300` |
| Past      | `bg-zinc-300 text-zinc-600`         |

### Buttons

- **Primary:** `bg-primary text-white hover:bg-primary-hover rounded-lg`
- **Secondary:** `bg-primary/20 text-primary hover:bg-primary/30 rounded-md`
- **Ghost:** `text-muted-foreground hover:bg-muted rounded-md`

### Cards

```tsx
<div className="rounded-lg border border-border bg-card p-4">{/* content */}</div>
```

### Navigation Controls

- Aligned to the right
- Button group with borders: `rounded-l-md border` / `rounded-r-md border`

### Legend

- Centered below content
- `flex flex-wrap items-center justify-center gap-4`

---

## Layout Patterns

### Dashboard (Physio Schedule)

```
+--------------------------------------------------+
| [Icon] Title                                     |
|        Subtitle                                  |
+--------------------------------------------------+
|                                                  |
| +---------------------------+ +----------------+ |
| |                           | |  Today Panel   | |
| |     Calendar Grid         | |                | |
| |                           | |  - 09:00 Name  | |
| |                           | |  - 10:00 Name  | |
| |                           | |                | |
| |                           | |  [Stats]       | |
| +---------------------------+ +----------------+ |
|                                                  |
|        [Legend - centered]                       |
+--------------------------------------------------+
```

Grid: `lg:grid-cols-[1fr_280px]`

### Sidebar

- **Desktop:** Fixed left, `w-16` collapsed / `w-60` expanded
- **Color:** `bg-primary` (solid, not gradient)
- **Items:** White text, `hover:bg-white/10`, active `bg-white/20`

---

## Calendar Specifics

### Slot Heights

- `min-h-12` (48px) for comfortable clicking

### Day Header

- Today: `bg-primary-light text-primary`
- Past: `bg-zinc-100 text-zinc-400`
- Future: `bg-zinc-50 text-zinc-900`

### Time Slots

| State                 | Style                                      |
| --------------------- | ------------------------------------------ |
| Available             | `bg-emerald-100 border border-emerald-300` |
| Confirmed appointment | `bg-primary-light text-primary`            |
| Pending appointment   | `bg-accent-light text-accent`              |
| Past                  | `bg-zinc-300`                              |
| Break                 | Striped orange pattern                     |
| Day off               | Striped gray pattern                       |

---

## Responsive Behavior

- **Mobile:** Sidebar hidden, top tabs navigation
- **Desktop (lg+):** Sidebar visible, TodayPanel visible
- **TodayPanel:** `hidden lg:block`

---

## Do's and Don'ts

**Do:**

- Use CSS variables for colors
- Keep surfaces flat with borders
- Use primary-light for positive states
- Use accent-light for pending/urgent states

**Don't:**

- Use gradients (except very subtle)
- Mix green with blue in the same context
- Add shadows to cards
- Use emojis in the interface
