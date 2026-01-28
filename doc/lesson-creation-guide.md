# Lesson Creation Guide

This document describes the approach used to create interactive HTML lessons for the Finance Course LMS, using Lesson 2 (Black-Scholes) as a reference example.

## Overview

Lessons are stored as HTML content in the database (`lessons.content_html` column) and rendered in the lesson viewer. Each lesson follows a slide-based structure with consistent styling, interactive SVG diagrams, and responsive design.

## File Structure

```
src/data/lessons/
├── lesson1_content.html    # Derivatives Language Bootcamp
├── lesson2_content.html    # Black-Scholes: What It Is and What It Isn't
└── ...
```

## Lesson HTML Structure

### Container and Slides

```html
<div class="lesson-container" data-lesson-id="2" data-total-slides="10">
  
  <!-- Each slide is a separate div -->
  <div class="lesson-slide" data-slide="1">
    <!-- Slide content -->
  </div>
  
  <div class="lesson-slide" data-slide="2">
    <!-- Slide content -->
  </div>
  
</div>
```

### Slide Types

#### 1. Cover Slide
```html
<div class="lesson-slide" data-slide="1">
  <div class="slide-content cover-slide">
    <h1 class="cover-title">Lesson 02</h1>
    <h2 class="cover-subtitle">Black-Scholes: What It Is and What It Isn't</h2>
    <p class="cover-tagline">Understanding the Foundation of Option Pricing</p>
    <div class="cover-institution">
      <p class="institution-name">CityU MBA</p>
      <p class="department">Module 1: Fundamentals</p>
    </div>
  </div>
</div>
```

#### 2. Content Slide with Header
```html
<div class="lesson-slide" data-slide="2">
  <div class="slide-header">
    <h2 class="slide-number">Lesson 02</h2>
    <h3 class="slide-title">Black-Scholes Pricing Formula</h3>
    <p class="slide-module">Module 1: Fundamentals</p>
  </div>
  
  <div class="slide-content">
    <!-- Content sections go here -->
  </div>
</div>
```

#### 3. Lecture Notes Slide
```html
<div class="lesson-slide" data-slide="9">
  <div class="slide-header">
    <h3 class="slide-title">Lecture Notes: Black-Scholes Essentials</h3>
  </div>
  
  <div class="slide-content lecture-notes">
    <div class="note-item">
      <h4>Topic Title</h4>
      <p>Explanation text...</p>
    </div>
    <!-- More note items -->
  </div>
</div>
```

## Creating SVG Diagrams

### Basic SVG Structure

```html
<div class="diagram-container" style="margin-bottom: 2rem;">
  <svg viewBox="0 0 800 300" style="width: 100%; max-width: 800px; margin: 0 auto; display: block;">
    <defs>
      <!-- Gradients, filters, markers -->
    </defs>
    
    <!-- Diagram elements -->
  </svg>
</div>
```

### Color Palette

Use consistent colors throughout all diagrams:

| Purpose | Color | Hex Code |
|---------|-------|----------|
| Primary/Formula | Purple | `#667eea` |
| Positive/Success | Green | `#10b981` |
| Negative/Warning | Red | `#ef4444` |
| Secondary/Info | Blue | `#3b82f6` |
| Accent/Highlight | Orange | `#f59e0b` |
| Engine/Process | Violet | `#8b5cf6` |
| Text | Dark Gray | `#333` |
| Subtle Text | Gray | `#64748b` |

### Gradient Definitions

```html
<defs>
  <linearGradient id="formulaGrad" x1="0%" y1="0%" x2="100%" y2="0%">
    <stop offset="0%" style="stop-color:#667eea;stop-opacity:0.1" />
    <stop offset="100%" style="stop-color:#764ba2;stop-opacity:0.1" />
  </linearGradient>
</defs>
```

### Common Diagram Types

#### 1. Flow Diagram (Inputs → Process → Output)

```html
<svg viewBox="0 0 800 300">
  <!-- Box 1: Inputs -->
  <rect x="30" y="30" width="200" height="240" rx="12" fill="url(#inputBoxGrad)" stroke="#3b82f6" stroke-width="2"/>
  <text x="130" y="60" text-anchor="middle" font-size="16" font-weight="bold" fill="#1d4ed8">1. INPUTS</text>
  
  <!-- Arrow -->
  <path d="M240 150 L290 150" stroke="#64748b" stroke-width="3" fill="none" marker-end="url(#flowArrow)"/>
  
  <!-- Box 2: Engine -->
  <rect x="300" y="30" width="200" height="240" rx="12" fill="url(#engineBoxGrad)" stroke="#8b5cf6" stroke-width="2"/>
  
  <!-- Arrow marker definition -->
  <defs>
    <marker id="flowArrow" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
      <polygon points="0 0, 10 3.5, 0 7" fill="#64748b"/>
    </marker>
  </defs>
</svg>
```

#### 2. Comparison Diagram (Side-by-Side)

```html
<svg viewBox="0 0 800 280">
  <!-- Left Box: Real World -->
  <rect x="50" y="40" width="250" height="180" rx="15" fill="url(#realWorldGrad)" stroke="#f59e0b" stroke-width="3"/>
  <text x="175" y="75" text-anchor="middle" font-size="18" font-weight="bold" fill="#b45309">Real World (P)</text>
  
  <!-- Bridge Arrow -->
  <path d="M310 130 C380 130, 380 130, 490 130" stroke="url(#bridgeGrad)" stroke-width="4" fill="none"/>
  
  <!-- Right Box: Risk-Neutral -->
  <rect x="500" y="40" width="250" height="180" rx="15" fill="url(#riskNeutralGrad)" stroke="#10b981" stroke-width="3"/>
</svg>
```

#### 3. Bar Chart

```html
<svg viewBox="0 0 800 320">
  <!-- Chart Background -->
  <rect x="100" y="30" width="600" height="220" fill="#f8fafc" rx="8"/>
  
  <!-- Y-axis -->
  <line x1="130" y1="50" x2="130" y2="230" stroke="#cbd5e1" stroke-width="2"/>
  
  <!-- Grid lines (dashed) -->
  <line x1="130" y1="95" x2="680" y2="95" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="4"/>
  
  <!-- Bar -->
  <rect x="180" y="50" width="100" height="180" rx="6" fill="url(#barGrad1)" opacity="0.9"/>
  <text x="230" y="40" text-anchor="middle" font-size="13" font-weight="bold" fill="#10b981">$100</text>
</svg>
```

#### 4. Distribution Curves

```html
<svg viewBox="0 0 800 260">
  <!-- Normal Distribution (Bell Curve) -->
  <path d="M 0 160 Q 50 160, 75 120 Q 100 80, 150 40 Q 200 80, 225 120 Q 250 160, 300 160" 
        fill="url(#normalGrad)" stroke="#3b82f6" stroke-width="2"/>
  
  <!-- Log-Normal Distribution (Skewed) -->
  <path d="M 3 160 Q 30 100, 60 50 Q 90 30, 100 40 Q 130 80, 180 120 Q 230 145, 300 155" 
        fill="url(#lognormalGrad)" stroke="#10b981" stroke-width="2"/>
</svg>
```

## Inline Styling Approach

For lesson content, we use inline styles to ensure consistency across different rendering contexts:

```html
<div style="padding: 1rem; background: linear-gradient(135deg, #667eea15, #667eea05); border-radius: 8px; border-left: 4px solid #667eea;">
  <h4 style="margin: 0 0 0.5rem 0; color: #667eea;">Title</h4>
  <p style="margin: 0; font-size: 0.9rem; color: #555;">Content text...</p>
</div>
```

### Common Style Patterns

#### Key Insight Box
```html
<div style="margin-top: 1.5rem; padding: 1rem; background: #fef3c7; border-radius: 8px; display: flex; align-items: flex-start; gap: 0.75rem;">
  <i class="fas fa-lightbulb" style="color: #f59e0b; font-size: 1.25rem;"></i>
  <div><strong>Key Insight:</strong> Explanation text...</div>
</div>
```

#### Warning/Reality Check Box
```html
<div style="padding: 1rem; background: #fef2f2; border-radius: 8px; border: 1px solid #fecaca;">
  <h4 style="margin: 0 0 0.5rem 0; color: #dc2626;">
    <i class="fas fa-exclamation-circle"></i> Reality Check
  </h4>
  <p style="margin: 0; font-size: 0.9rem; color: #7f1d1d;">Warning text...</p>
</div>
```

#### Numbered List with Icons
```html
<div style="display: flex; gap: 1rem; padding: 1rem; background: #f8fafc; border-radius: 8px; border-left: 4px solid #667eea;">
  <div style="width: 40px; height: 40px; background: #667eea; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">01</div>
  <div>
    <h4 style="margin: 0 0 0.25rem 0;">Title</h4>
    <p style="margin: 0; font-size: 0.9rem; color: #555;">Description...</p>
  </div>
</div>
```

#### Grid Layout
```html
<div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem;">
  <div>Card 1</div>
  <div>Card 2</div>
</div>
```

## Loading Lessons to Database

### Manual Update Script

```javascript
const { Pool } = require('pg');
const fs = require('fs');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function updateLesson() {
  const content = fs.readFileSync('src/data/lessons/lesson2_content.html', 'utf8');
  
  await pool.query(`
    UPDATE lessons 
    SET title = 'Black-Scholes: What It Is and What It Isn''t',
        description = 'Understanding the Black-Scholes pricing formula...',
        content_html = $1,
        module = 'Module 1: Fundamentals',
        updated_at = NOW()
    WHERE lesson_number = 2
  `, [content]);
  
  await pool.end();
}

updateLesson();
```

### Using npm Script

```bash
npm run db:load-lessons
```

## Best Practices

### 1. Responsive Design
- Use `viewBox` for SVGs to ensure they scale properly
- Set `width: 100%` and `max-width` on diagram containers
- Use CSS Grid for card layouts

### 2. Accessibility
- Use `text-anchor="middle"` for centered SVG text
- Provide sufficient color contrast
- Include Font Awesome icons with appropriate context

### 3. Consistency
- Use the same color palette across all lessons
- Maintain consistent spacing (1rem, 1.5rem)
- Use the same border-radius values (8px, 12px)

### 4. Performance
- Keep SVG paths simple
- Use gradients sparingly
- Avoid complex filters on mobile

### 5. Mathematical Notation
- Use Unicode symbols: ₀, ₁, ², σ, μ, √, ∞
- Use `<sup>` and `<sub>` for superscripts/subscripts
- Use monospace font for formulas: `font-family: 'Courier New', monospace`

## Slide Checklist

When creating a new lesson, include:

- [ ] Cover slide with lesson number and title
- [ ] Main content slides with visual diagrams
- [ ] At least one comparison table
- [ ] Key insight boxes for important concepts
- [ ] Reality check/warning boxes for limitations
- [ ] Lecture notes slide summarizing key points
- [ ] Key takeaways slide with summary cards
- [ ] "Next Lesson" teaser at the end

## Example: Converting PDF/PPT to HTML

1. **Extract Structure**: Identify the main topics and flow from the source material
2. **Plan Slides**: Determine how many slides and what type each should be
3. **Identify Diagrams**: Note which concepts need visual representation
4. **Create SVGs**: Build diagrams using the patterns above
5. **Write Content**: Convert text to styled HTML sections
6. **Add Interactivity**: Include key insights, warnings, and callouts
7. **Test Rendering**: Load into database and verify in lesson viewer
8. **Iterate**: Refine styling and layout based on visual review
