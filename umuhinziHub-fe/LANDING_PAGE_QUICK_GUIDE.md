# Landing Page Alignment - Quick Reference Guide

## What Was Fixed?

✅ **Perfect alignment** from header to footer  
✅ **Consistent spacing** between all sections  
✅ **Smooth scrolling** to anchor links  
✅ **No content hidden** behind fixed header  
✅ **Responsive** on all screen sizes  

---

## Visual Layout Structure

```
┌─────────────────────────────────────────────────────────┐
│                    NAVIGATION (Fixed)                    │
│              max-w-7xl | px-4 sm:px-6 lg:px-8           │
└─────────────────────────────────────────────────────────┘
                                                            
┌─────────────────────────────────────────────────────────┐
│                    HERO SECTION                          │
│              max-w-7xl | py-20 md:py-28                 │
│              scroll-mt-24 (hidden offset)                │
└─────────────────────────────────────────────────────────┘
                                                            
┌─────────────────────────────────────────────────────────┐
│                    ABOUT SECTION                         │
│              max-w-7xl | py-16 md:py-20                 │
│              scroll-mt-24 (hidden offset)                │
└─────────────────────────────────────────────────────────┘
                                                            
┌─────────────────────────────────────────────────────────┐
│                   SERVICES SECTION                       │
│              max-w-7xl | py-16 md:py-20                 │
│              scroll-mt-24 (hidden offset)                │
└─────────────────────────────────────────────────────────┘
                                                            
┌─────────────────────────────────────────────────────────┐
│                  HOW IT WORKS SECTION                    │
│              max-w-7xl | py-16 md:py-20                 │
│              scroll-mt-24 (hidden offset)                │
└─────────────────────────────────────────────────────────┘
                                                            
┌─────────────────────────────────────────────────────────┐
│               TESTIMONIALS SECTION (Gray BG)             │
│              max-w-7xl | py-16 md:py-20                 │
│              scroll-mt-24 (hidden offset)                │
│              bg-secondary/20                             │
└─────────────────────────────────────────────────────────┘
                                                            
┌─────────────────────────────────────────────────────────┐
│                   CONTACT SECTION                        │
│              max-w-7xl | py-16 md:py-20                 │
│              scroll-mt-24 (hidden offset)                │
└─────────────────────────────────────────────────────────┘
                                                            
┌─────────────────────────────────────────────────────────┐
│               CONTACT INFO SECTION (Gray BG)             │
│              max-w-7xl | py-16 md:py-20                 │
│              scroll-mt-24 (hidden offset)                │
│              bg-secondary/20                             │
└─────────────────────────────────────────────────────────┘
                                                            
┌─────────────────────────────────────────────────────────┐
│                   FOOTER (Gray BG)                       │
│              max-w-7xl | py-16                          │
│              bg-secondary/30                             │
└─────────────────────────────────────────────────────────┘
```

---

## Alignment Rules

### Horizontal Alignment
All sections use the **same Container** component:
- **Max-width:** `1280px` (max-w-7xl)
- **Padding:** 
  - Mobile: `16px` (px-4)
  - Tablet: `24px` (sm:px-6)
  - Desktop: `32px` (lg:px-8)

### Vertical Spacing
All sections use the **same Section** component:
- **Padding:** 
  - Mobile: `64px` top/bottom (py-16)
  - Desktop: `80px` top/bottom (md:py-20)
- **Scroll Offset:** `96px` (scroll-mt-24)

### Grid Spacing
Standardized across sections:
- **Main grids:** `gap-12` (48px)
- **Card grids:** `gap-6` or `gap-8` (24px or 32px)

---

## Responsive Behavior

### Breakpoints
```css
/* Mobile First */
default      → 0px     → px-4, py-16
sm           → 640px   → px-6
md           → 768px   → py-20
lg           → 1024px  → px-8
container max → 1280px → max-w-7xl caps width
```

### Container Width by Screen
- **< 1280px:** Full width with padding
- **≥ 1280px:** Fixed at 1280px, centered

---

## Components Reference

### Container Component
```tsx
import { Container } from "@/components/layout/Container";

<Container>
  {/* Always centers content at max-w-7xl */}
  {/* Adds responsive horizontal padding */}
</Container>
```

### Section Component
```tsx
import { Section } from "@/components/layout/Section";

// Default (transparent background)
<Section id="about">
  {/* py-16 md:py-20 + scroll-mt-24 */}
  {/* Includes Container automatically */}
</Section>

// With background
<Section id="testimonials" background="secondary">
  {/* bg-secondary/20 + all default features */}
</Section>

// With custom classes
<Section id="hero" className="min-h-screen !py-0">
  {/* Override defaults with ! prefix */}
</Section>
```

---

## Section Header Pattern

Every section follows this pattern:
```tsx
<Section id="section-name">
  {/* Header - Always centered, max-w-3xl */}
  <div className="text-center mb-12 md:mb-16 max-w-3xl mx-auto">
    <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
      Section Title
    </h2>
    <p className="text-lg text-muted-foreground">
      Section description text
    </p>
  </div>

  {/* Content Grid */}
  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
    {/* Cards or content */}
  </div>
</Section>
```

---

## Common Patterns

### Two-Column Layout
```tsx
<Section id="about">
  <div className="grid md:grid-cols-2 gap-12 items-center">
    <div>...</div>
    <div>...</div>
  </div>
</Section>
```

### Three-Column Grid
```tsx
<Section id="services">
  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
    <div>...</div>
    <div>...</div>
    <div>...</div>
  </div>
</Section>
```

### Centered Content
```tsx
<Section id="contact">
  <div className="max-w-2xl mx-auto">
    {/* Narrower content */}
  </div>
</Section>
```

---

## Smooth Scrolling

### How It Works
1. User clicks navigation link
2. JavaScript calls `scrollIntoView({ behavior: "smooth" })`
3. Page scrolls to section with `scroll-mt-24`
4. Section appears 96px below top (clears fixed nav)

### CSS
```css
/* Added to index.css */
html {
  scroll-behavior: smooth;
}
```

### React
```tsx
const scrollToSection = (id: string) => {
  const element = document.getElementById(id);
  if (element) {
    element.scrollIntoView({ behavior: "smooth" });
  }
};
```

---

## Testing Checklist

### Desktop (≥1024px)
- [ ] All sections aligned at same width
- [ ] Consistent left/right margins
- [ ] Navigation anchors scroll correctly
- [ ] No content hidden behind header

### Tablet (768px - 1023px)
- [ ] Content scales properly
- [ ] Grids collapse to 2 columns where appropriate
- [ ] Padding remains consistent

### Mobile (< 768px)
- [ ] Content stacks vertically
- [ ] Readable text width
- [ ] Touch-friendly spacing
- [ ] No horizontal scroll

---

## Quick Fixes

### Section Too Wide/Narrow?
**Issue:** Section content doesn't align with others

**Fix:** Ensure you're using `<Section>` component, not manual container

```tsx
// ❌ Don't do this
<section className="py-20">
  <div className="container mx-auto px-4">
    ...
  </div>
</section>

// ✅ Do this
<Section>
  ...
</Section>
```

### Scroll Anchor Hidden Behind Header?
**Issue:** When clicking nav link, section title hidden

**Fix:** Ensure section has `scroll-mt-24` (automatic with Section component)

```tsx
// ❌ Manual section
<section id="about" className="py-20">

// ✅ Section component
<Section id="about">
```

### Inconsistent Spacing?
**Issue:** Section has different vertical spacing

**Fix:** Remove manual padding, let Section handle it

```tsx
// ❌ Don't override
<Section className="py-32"> {/* Too much */}

// ✅ Use default
<Section> {/* py-16 md:py-20 */}

// ✅ Or customize properly
<Section className="!py-12"> {/* Use ! to override */}
```

---

## Files to Know

### Layout Components
- `src/components/layout/Container.tsx` - Width & padding
- `src/components/layout/Section.tsx` - Spacing & scroll

### Landing Page Sections
- `src/components/Navigation.tsx` - Header (uses Container)
- `src/components/Hero.tsx` - Hero (uses Section)
- `src/components/About.tsx` - About (uses Section)
- `src/components/Services.tsx` - Services (uses Section)
- `src/components/HowItWorks.tsx` - Process (uses Section)
- `src/components/Testimonials.tsx` - Reviews (uses Section)
- `src/components/ContactForm.tsx` - Contact (uses Section)
- `src/components/ContactInfo.tsx` - Info (uses Section)
- `src/components/Footer.tsx` - Footer (uses Container)

### Main Page
- `src/pages/Index.tsx` - Imports all sections

### Styles
- `src/index.css` - Global styles + smooth scroll

---

## Summary

✅ **All sections perfectly aligned**  
✅ **Consistent spacing throughout**  
✅ **Smooth scrolling to sections**  
✅ **No content hidden**  
✅ **Fully responsive**  
✅ **Easy to maintain**  

**Result:** Professional, polished landing page!

---

*Quick Reference Guide*  
*For detailed docs, see: LANDING_PAGE_ALIGNMENT_FIX.md*
