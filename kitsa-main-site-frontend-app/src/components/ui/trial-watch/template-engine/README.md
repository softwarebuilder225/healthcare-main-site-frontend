# Post Template Engine — Implementation Plan

## Overview

The Template Engine replaces hardcoded post types (Trial Announcement, KITSA Insights, etc.) with a **dynamic, template-driven system**. Post layouts are defined as JSON (ordered lists of typed UX "blocks"), stored in the backend, and both the creation form and feed card are rendered dynamically from that definition.

```
Admin defines template (ordered list of UX blocks)
  → Stored as JSON in backend

User creates post:
  → Fetch templates from API
  → Render dynamic form from template blocks
  → On submit, store template_snapshot + block_values in post_metadata

Feed renders post:
  → Read template_snapshot from post_metadata
  → Render dynamic card from block definitions + values
```

---

## Architecture

### Template → Post Lifecycle

1. **Template Definition**: Admin creates a template with ordered blocks (e.g., tag_chips → heading → stat_grid → cta_button)
2. **Post Creation**: User picks a template, fills in the dynamic form. On submit, a **frozen snapshot** of the template is stored alongside the user's values in `post_metadata`
3. **Feed Rendering**: The card reads the snapshot + values and renders each block using its display component

### Why `template_snapshot` per post?

If a template is later modified, existing posts must still render as authored. Storing just a `template_id` would mean template changes retroactively alter historical posts. The snapshot makes each post self-contained (~2-5KB overhead, acceptable for a social feed).

### V2 Post Metadata Shape

```typescript
interface StructuredPostV2 {
  __kitsa_structured__: true;
  version: 2;
  template_slug: string;           // e.g. "trial_announcement"
  template_snapshot: PostTemplate;  // frozen copy at creation time
  block_values: Record<string, PostBlockValue>;  // block.id → value
}
```

V1 posts (existing `trial_announcement` / `kitsa_announcement`) are detected and converted on-the-fly by `StructuredPostCard` — no migration needed.

---

## Block Types (13)

| Block Type | Purpose | Form Component | Display Component |
|---|---|---|---|
| `tag_chips` | Row of colored tags/badges | `CreatableAutocomplete` with presets | Colored chip row |
| `heading` | Bold title text | Text input | `<h3>` |
| `subheading` | Subtitle text | Text input | Gray `<p>` |
| `labeled_text` | "Label: Value" format | Text input with fixed label | Bold label + value |
| `rich_text` | Rich HTML paragraph | TipTap `RichTextEditor` | `dangerouslySetInnerHTML` |
| `stat_grid` | NxN grid of icon+label+value cards | Grid of text inputs | Icon stat cards |
| `chip_group` | Labeled group of chips | Toggle buttons | Icon + label + chip row |
| `metric_row` | Horizontal large metrics | Metric inputs | Large colored values |
| `data_boxes` | Grid of named boxes with key-value pairs | Dynamic box builder (add/remove) | Styled key-value boxes |
| `callout` | Highlighted callout box | Textarea | Colored callout with label |
| `cta_button` | Action button | Label + URL inputs | Full-width button |
| `divider` | Horizontal separator | Non-editable | `<hr>` |
| `author_line` | Authors + date | Text inputs | "Authors \| Date" |

Each block type has a **config interface** (what the admin configures) and a **value interface** (what the user fills in). See `src/types/post-template.ts` for all definitions.

---

## File Structure

### Core Types & Utils (✅ Complete)

```
src/types/post-template.ts          — All type definitions (PostTemplate, PostBlockDefinition, PostBlockValue, StructuredPostV2, etc.)
src/utils/icon-map.ts               — Maps icon name strings → lucide-react components
src/constants/system-templates.ts   — 4 hardcoded fallback templates (Trial, KITSA, Site Profile, Research Paper)
```

### Block Components (✅ Complete)

```
src/components/ui/trial-watch/template-engine/blocks/
  ├── TagChipsBlock.tsx
  ├── HeadingBlock.tsx
  ├── SubheadingBlock.tsx
  ├── LabeledTextBlock.tsx
  ├── RichTextBlock.tsx
  ├── StatGridBlock.tsx
  ├── ChipGroupBlock.tsx
  ├── MetricRowBlock.tsx
  ├── DataBoxesBlock.tsx
  ├── CalloutBlock.tsx
  ├── CtaButtonBlock.tsx
  ├── DividerBlock.tsx
  ├── AuthorLineBlock.tsx
  └── index.ts                      — Barrel export
```

Each file exports `{Type}Form` and `{Type}Display` components.

### Template Engine (✅ Complete)

```
src/components/ui/trial-watch/template-engine/
  ├── blockRegistry.ts               — Maps PostBlockType → {FormComponent, DisplayComponent}
  ├── DynamicPostForm.tsx            — Iterates template blocks, renders form components
  ├── DynamicPostCard.tsx            — Iterates template blocks, renders display components
  ├── TemplateTypeSelector.tsx       — Post type picker (General + template buttons)
  └── index.ts                       — Barrel export
```

### Modified Existing Files (✅ Complete)

| File | What Changed |
|---|---|
| `StructuredPostCard.tsx` | Replaced hardcoded TrialCard/KitsaCard routing with `DynamicPostCard`. Props changed from `{type, data}` to `{postMetadata}`. Still exports `parseStructuredContent` for backward compat. |
| `CreatePostModal.tsx` | Replaced `POST_TYPE_OPTIONS` with `TemplateTypeSelector`, conditional forms with `DynamicPostForm`. Props: `postType` → `initialTemplateSlug`. Submit packages `StructuredPostV2`. |
| `EditPostModal.tsx` | Same pattern as CreatePostModal. Detects template from `initialPostMetadata` on open. Removed hardcoded trial/kitsa form imports. |
| `CreatePost.tsx` | Dynamic template buttons from `SYSTEM_TEMPLATES` instead of hardcoded `POST_TYPE_ACTIONS`. |
| `GeneralPost.tsx` | Updated `StructuredPostCard` call sites to new `{postMetadata}` prop. Removed `initialPostType` from `EditPostModal`. |
| `RepostModal.tsx` | Updated `StructuredPostCard` call site to new `{postMetadata}` prop. |

### Phase 4: Template API Service (🔲 TODO)

```
src/app/api/social/templates/index.ts   — CRUD functions for backend template endpoints
```

**API endpoints needed from backend:**

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/social/post-templates` | List active templates |
| `GET` | `/social/post-templates/:slug` | Get template by slug or ID |
| `POST` | `/social/post-templates` | Create template (admin) |
| `PUT` | `/social/post-templates/:id` | Update template (admin) |
| `DELETE` | `/social/post-templates/:id` | Soft-delete template (admin) |

**Also needed:**
- Update `PostType` in `src/app/api/social/posts/write/index.ts` — relax the Yup `oneOf` validator to also accept template slug strings (or use `.string()` without `oneOf`)
- Update `post_type` in `src/types/social.ts` — expand from `"general" | "kitsa_announcement" | "trial_announcement" | "repost"` to include `(string & {})` for arbitrary template slugs

### Phase 5: Template Builder Admin UI (🔲 TODO)

```
src/app/(auth)/kitsa-admin/post-templates/
  ├── page.tsx                           — Template list page
  ├── [templateId]/page.tsx              — Template builder (3-panel layout)
  └── components/
      ├── TemplatePalette.tsx            — Left: draggable block types
      ├── TemplateCanvas.tsx             — Center: ordered blocks with @dnd-kit sortable
      ├── BlockPropertyEditor.tsx        — Right: config fields for selected block
      └── TemplatePreview.tsx            — Live preview using DynamicPostCard
```

Follow the existing Form Builder pattern in `src/` for `@dnd-kit` drag-and-drop setup. See the Site Feasibility Form Builder for reference.

**Simpler alternative**: Start with an ordered list UI (add/remove/reorder buttons) instead of full drag-and-drop to ship faster.

---

## System Templates (Hardcoded Fallbacks)

Until the backend template API is ready, these 4 templates are defined in `src/constants/system-templates.ts`:

### 1. Trial Announcement (`trial_announcement`)
- Icon: `FlaskConical`
- Blocks: tag_chips → heading → labeled_text(Indication) → rich_text → stat_grid(4 stats) → chip_group(Regions) → cta_button(Easy Apply)

### 2. KITSA Insights (`kitsa_announcement`)
- Icon: `TrendingUp`
- Blocks: tag_chips(category) → heading → subheading → rich_text → data_boxes(2 cols) → callout(Key Takeaway)

### 3. Site Profile (`site_profile`)
- Icon: `Building2`
- Blocks: heading → rich_text → metric_row(3 metrics) → chip_group(Capabilities) → chip_group(Therapeutic Focus) → cta_button(Connect with Site)

### 4. Research Paper (`research_paper`)
- Icon: `BookOpen`
- Blocks: heading → author_line → rich_text → tag_chips(Topics) → labeled_text(Journal) → cta_button(View Full Article)

---

## How to Add a New Post Type

Once the Template Builder admin UI is complete, adding a new post type is zero-code:

1. Go to Admin → Post Templates
2. Click "Create Template"
3. Give it a name, slug, and icon
4. Drag blocks from the palette to the canvas
5. Configure each block (labels, placeholders, presets, colors)
6. Save → it's immediately available in the "Create Post" modal

For now (without the admin UI), add a new template object to `SYSTEM_TEMPLATES` in `src/constants/system-templates.ts` following the existing pattern.

---

## How to Add a New Block Type

1. Add the type to `PostBlockType` union in `src/types/post-template.ts`
2. Create config interface (e.g., `NewBlockConfig`) and add to `PostBlockConfig` union
3. Add value variant to `PostBlockValue` union
4. Add empty default to `emptyBlockValue()` function
5. Create `src/components/ui/trial-watch/template-engine/blocks/NewBlock.tsx` with `NewBlockForm` and `NewBlockDisplay` exports
6. Register in `blockRegistry.ts`
7. Export from `blocks/index.ts`

---

## Key Decisions & Tradeoffs

| Decision | Rationale |
|---|---|
| Template snapshot per post | Prevents retroactive changes to existing posts when templates are edited |
| V1 → V2 on-the-fly conversion | Zero database migration needed for existing posts |
| Hardcoded system templates | Frontend works independently of backend template API availability |
| Block registry pattern | Single lookup table makes it easy to add new block types |
| `dangerouslySetInnerHTML` for rich text display | Matches existing pattern in codebase; content is user-generated within the platform |

---

## Verification Checklist

- [ ] Existing `trial_announcement` posts render identically in the feed (backward compat)
- [ ] Existing `kitsa_announcement` posts render identically in the feed
- [ ] "General Post" (plain text + media) still works unchanged
- [ ] Create a post with each system template — form renders all fields, post renders correctly
- [ ] Edit a template-based post — EditPostModal loads values correctly
- [ ] Repost preview renders structured posts correctly
- [ ] Media upload/delete works for all post types
- [ ] Build compiles without TypeScript errors
