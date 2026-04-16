# Design System

A semantic and accessible design system for the AI-Powered Expense Tracker built natively for shadcn-ui and Tailwind CSS.

## 1. Atoms: Foundations

### Typography
- Primary Font: Inter / Poppins (sans-serif)
- Headings context: Bold (700) for H1, Medium (500) for Subheadings (~H2).
- Body context: Regular (400) for Paragraphs (14px/16px)

### Colors

#### Primitive Colors & Brand
- Background: #F8FAFC (slate-50)
- Foreground/Text-Primary: #0F172A (slate-900)
- Primary Green (Brand): #22C55E (green-500)
- Foreground on Primary: #FFFFFF
- Card Background: #FFFFFF
- Card Border: #E2E8F0 (slate-200)

#### Semantic States
- Success: #22C55E
- Warning: #F59E0B (amber-500)
- Danger: #EF4444 (red-500)

### Border Radius & Spacing
- Base Radius: 16px (xl or 2xl)
- Base Unit scaling: Tailwind default (8px = p-2, etc)
- Card paddings: 16px (p-4), 24px (p-6)

## 2. Molecules: Components

### Buttons
- **Primary**: Green background with white text, hover state slightly darker (e.g. green-600). Used for primary actions like "Add Transaction".
- **Secondary**: Outline variants or subdued backgrounds (slate-100) for secondary actions like "Cancel" or category items.
- **Icon Buttons**: Rounded, using floating layouts.

### Cards
- Rounded corners (`rounded-2xl` mapped to 16px).
- Soft elevation/shadows (`shadow-sm` or `shadow`).

### Forms
- Inputs should be large and accessible, suitable for easy data entry. Focus rings should use Primary Green.

## 3. Organisms: Layouts

### Dashboard
- Prominently feature the total balance. Features a flexible sidebar on Desktop and a bottom navigation tab bar on Mobile.

### Add Transaction View
- Streamlined layout focused on single-handed mobile usage. Focuses immediately on numeric entry.

## 4. Dark Mode Directives
- **Background**: #0F172A (slate-900)
- **Foreground**: #F8FAFC (slate-50)
- Ensure all cards feature slightly lighter backgrounds (slate-800) and readable softer borders in Dark Mode.
