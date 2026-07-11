{
  "app_name": "Olan — AI Virtual Try‑On + Salon Booking",
  "brand_personality": {
    "attributes": [
      "editorial",
      "premium",
      "gender-neutral",
      "confidence-inspiring",
      "trustworthy (photo-first)",
      "modern craft (barbershop + beauty studio)"
    ],
    "visual_metaphor": "A magazine spread meets a studio lightbox: warm paper backgrounds, crisp typography, and photo frames that feel like a gallery wall.",
    "do_not": [
      "No overly feminine pink/frilly motifs",
      "No neon cyber gradients",
      "No purple for AI/chat vibes",
      "No centered-everything layouts"
    ]
  },

  "inspiration_refs": {
    "search_notes": [
      "Sephora Virtual Artist popularized split-screen before/after; we’ll implement a modern slider + purposeful loading delay patterns (trust-building).",
      "Bento grid layout patterns for modular, scan-friendly marketplace sections."
    ],
    "reference_links": [
      {
        "title": "Sephora Virtual Artist (Split Screen / AR try-on press releases)",
        "url": "https://www.prnewswire.com/news-releases/sephora-virtual-artist-expands-with-new-features-for-virtual-lash-try-on-and-live-tutorials-300294139.html"
      },
      {
        "title": "Space Grotesk type background + usage examples",
        "url": "https://fonts.google.com/specimen/Space+Grotesk"
      },
      {
        "title": "Bento grid examples (layout inspiration)",
        "url": "https://bentogrids.com/"
      }
    ]
  },

  "design_tokens": {
    "notes": [
      "Use CSS variables (shadcn tokens) as the source of truth.",
      "Keep gradients decorative and limited to hero/section backgrounds (<=20% viewport).",
      "Prefer warm neutrals + one ocean-teal accent + one clay accent for premium gender-neutral energy."
    ],
    "css_custom_properties": {
      "light": {
        "--background": "36 33% 97%",
        "--foreground": "222 22% 12%",
        "--card": "0 0% 100%",
        "--card-foreground": "222 22% 12%",
        "--popover": "0 0% 100%",
        "--popover-foreground": "222 22% 12%",

        "--primary": "222 22% 12%",
        "--primary-foreground": "36 33% 97%",

        "--secondary": "30 18% 92%",
        "--secondary-foreground": "222 22% 12%",

        "--muted": "30 18% 92%",
        "--muted-foreground": "222 10% 40%",

        "--accent": "186 45% 34%",
        "--accent-foreground": "0 0% 100%",

        "--destructive": "0 72% 52%",
        "--destructive-foreground": "0 0% 100%",

        "--border": "30 14% 86%",
        "--input": "30 14% 86%",
        "--ring": "186 45% 34%",

        "--radius": "0.9rem",

        "--olan-paper": "36 33% 97%",
        "--olan-ink": "222 22% 12%",
        "--olan-teal": "186 45% 34%",
        "--olan-clay": "18 52% 52%",
        "--olan-gold": "38 45% 55%",
        "--olan-shadow": "222 22% 12%"
      },
      "dark": {
        "--background": "222 22% 8%",
        "--foreground": "36 33% 97%",
        "--card": "222 22% 10%",
        "--card-foreground": "36 33% 97%",
        "--popover": "222 22% 10%",
        "--popover-foreground": "36 33% 97%",

        "--primary": "36 33% 97%",
        "--primary-foreground": "222 22% 10%",

        "--secondary": "222 16% 16%",
        "--secondary-foreground": "36 33% 97%",

        "--muted": "222 16% 16%",
        "--muted-foreground": "36 10% 75%",

        "--accent": "186 45% 40%",
        "--accent-foreground": "222 22% 10%",

        "--destructive": "0 62% 42%",
        "--destructive-foreground": "0 0% 100%",

        "--border": "222 16% 18%",
        "--input": "222 16% 18%",
        "--ring": "186 45% 40%",

        "--radius": "0.9rem"
      },
      "additional_tokens": {
        "spacing_scale_px": [4, 8, 12, 16, 24, 32, 40, 56, 72],
        "container": {
          "max_width": "max-w-6xl",
          "padding": "px-4 sm:px-6 lg:px-8"
        },
        "shadows": {
          "soft": "shadow-[0_10px_30px_-18px_hsl(var(--olan-shadow)/0.35)]",
          "lift": "shadow-[0_18px_50px_-28px_hsl(var(--olan-shadow)/0.45)]",
          "inset": "shadow-[inset_0_1px_0_hsl(var(--foreground)/0.06)]"
        },
        "radii": {
          "card": "rounded-2xl",
          "control": "rounded-xl",
          "pill": "rounded-full"
        }
      }
    },
    "gradients_and_textures": {
      "allowed_usage": [
        "Landing hero background only",
        "Section background accents (top/bottom fades)",
        "Large decorative overlays behind imagery"
      ],
      "gradient_recipes": [
        {
          "name": "Paper-to-Teal Mist (hero)",
          "css": "radial-gradient(900px circle at 20% 10%, hsl(186 45% 92% / 0.9), transparent 55%), radial-gradient(700px circle at 80% 0%, hsl(38 45% 90% / 0.75), transparent 50%), linear-gradient(180deg, hsl(36 33% 97%), hsl(36 33% 97%))",
          "note": "Very light; keep it behind hero only."
        },
        {
          "name": "Dark Ink Fade (dark mode header)",
          "css": "linear-gradient(180deg, hsl(222 22% 8%), hsl(222 22% 10%))",
          "note": "Solid-like; no saturated colors."
        }
      ],
      "noise_overlay": {
        "implementation": "Add a pseudo-element on body or main wrapper with a tiny noise PNG/SVG or CSS noise.",
        "tailwind_example": "relative before:pointer-events-none before:absolute before:inset-0 before:bg-[url('/noise.png')] before:opacity-[0.06] before:mix-blend-multiply",
        "note": "Keep subtle; ensure readability."
      }
    }
  },

  "typography": {
    "font_pairing": {
      "display": {
        "name": "Brockmann (fallback: Space Grotesk)",
        "source": "If Brockmann not available, use Space Grotesk from Google Fonts.",
        "usage": "Hero headlines, section titles, big numbers"
      },
      "body": {
        "name": "Figtree (fallback: Inter)",
        "usage": "Body, UI labels, forms"
      }
    },
    "implementation_notes": [
      "Use Google Fonts import in index.html or CSS (Space Grotesk + Figtree).",
      "Set body font to Figtree; headings to Space Grotesk.",
      "Use tighter tracking for headings (tracking-[-0.02em]) and comfortable leading for body (leading-6)."
    ],
    "type_scale_tailwind": {
      "h1": "text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.02em]",
      "h2": "text-base md:text-lg text-muted-foreground",
      "section_title": "text-xl sm:text-2xl font-semibold tracking-[-0.01em]",
      "card_title": "text-base font-semibold",
      "body": "text-sm sm:text-base leading-6",
      "small": "text-xs text-muted-foreground"
    }
  },

  "iconography": {
    "library": "lucide-react",
    "stroke": "stroke-[1.75]",
    "common_icons": {
      "upload": "Upload",
      "camera": "Camera",
      "sparkles": "Sparkles",
      "compare": "SlidersHorizontal",
      "save": "Bookmark",
      "download": "Download",
      "book": "CalendarCheck",
      "location": "MapPin",
      "filter": "ListFilter",
      "time": "Clock",
      "rating": "Star"
    }
  },

  "component_path": {
    "shadcn_ui": [
      "/app/frontend/src/components/ui/button.jsx",
      "/app/frontend/src/components/ui/card.jsx",
      "/app/frontend/src/components/ui/tabs.jsx",
      "/app/frontend/src/components/ui/dialog.jsx",
      "/app/frontend/src/components/ui/drawer.jsx",
      "/app/frontend/src/components/ui/scroll-area.jsx",
      "/app/frontend/src/components/ui/skeleton.jsx",
      "/app/frontend/src/components/ui/progress.jsx",
      "/app/frontend/src/components/ui/slider.jsx",
      "/app/frontend/src/components/ui/badge.jsx",
      "/app/frontend/src/components/ui/input.jsx",
      "/app/frontend/src/components/ui/textarea.jsx",
      "/app/frontend/src/components/ui/select.jsx",
      "/app/frontend/src/components/ui/checkbox.jsx",
      "/app/frontend/src/components/ui/separator.jsx",
      "/app/frontend/src/components/ui/tooltip.jsx",
      "/app/frontend/src/components/ui/sonner.jsx",
      "/app/frontend/src/components/ui/calendar.jsx",
      "/app/frontend/src/components/ui/carousel.jsx"
    ],
    "custom_components_to_create_js": [
      {
        "name": "TopNav",
        "purpose": "Sticky nav with subtle blur + session badge + quick links",
        "notes": "Use NavigationMenu + Sheet for mobile."
      },
      {
        "name": "PhotoUploader",
        "purpose": "Drag/drop + click upload + camera-friendly preview",
        "notes": "Use Card + AspectRatio + Button; show privacy note."
      },
      {
        "name": "PresetTile",
        "purpose": "Selectable style preset with thumbnail + label + intensity badge",
        "notes": "Use Card; selected state uses ring + slight lift."
      },
      {
        "name": "BeforeAfterSlider",
        "purpose": "Compare original vs generated",
        "notes": "Implement with two stacked images + shadcn Slider controlling clip-path width."
      },
      {
        "name": "GenerationLoader",
        "purpose": "Elegant 10–25s wait state with progress + tips",
        "notes": "Use Skeleton + Progress + rotating editorial tips; show 'This can take ~20s'."
      },
      {
        "name": "LookActions",
        "purpose": "Save / Download / Book CTA cluster",
        "notes": "Primary CTA is Book; Save is secondary; Download is ghost."
      },
      {
        "name": "SalonCard",
        "purpose": "Directory card with photo, rating, services chips, distance",
        "notes": "Use Card + Badge + Button; hover reveals quick actions."
      },
      {
        "name": "BookingForm",
        "purpose": "Service selection + date/time + notes + look reference",
        "notes": "Use shadcn Form + Calendar + Select + Textarea."
      }
    ]
  },

  "component_patterns": {
    "buttons": {
      "shape": "Luxury/Elegant: rounded-xl, tall",
      "sizes": {
        "sm": "h-9 px-3 text-sm",
        "md": "h-11 px-4 text-sm",
        "lg": "h-12 px-5 text-base"
      },
      "variants": {
        "primary": {
          "use": "Main CTAs: Generate, Book this look",
          "tailwind": "bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          "micro_interaction": "hover: translateY(-1px) + shadow lift; active: scale-[0.98]"
        },
        "secondary": {
          "use": "Save look, Apply preset",
          "tailwind": "bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border",
          "micro_interaction": "hover: subtle highlight + inset line"
        },
        "ghost": {
          "use": "Download, Share, Back",
          "tailwind": "hover:bg-accent/10 text-foreground",
          "micro_interaction": "hover underline for text-only links"
        },
        "accent": {
          "use": "Small emphasis actions (e.g., 'Use camera')",
          "tailwind": "bg-[hsl(var(--olan-teal))] text-white hover:bg-[hsl(var(--olan-teal))]/90",
          "note": "Use sparingly; teal is the only strong accent."
        }
      },
      "data_testid_examples": [
        "data-testid=\"tryon-generate-button\"",
        "data-testid=\"look-save-button\"",
        "data-testid=\"look-book-button\""
      ]
    },

    "cards": {
      "base": "bg-card text-card-foreground rounded-2xl border border-border",
      "hover": "hover:shadow-[0_18px_50px_-28px_hsl(var(--olan-shadow)/0.45)] hover:-translate-y-[1px] transition-[box-shadow,transform]",
      "note": "Never use transition-all."
    },

    "tabs_category": {
      "use": "Hair Color / Hairstyle / Nail / Beard / Makeup",
      "component": "shadcn Tabs",
      "style": "TabsList as pill container; TabsTrigger as rounded-full with active teal underline dot",
      "mobile": "Horizontal scroll with ScrollArea; keep triggers min-w-max",
      "data_testid": "data-testid=\"tryon-category-tabs\""
    },

    "preset_grid": {
      "layout": "2 columns on mobile, 3 on sm, 4 on lg",
      "tailwind": "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3",
      "tile": {
        "selected_state": "ring-2 ring-ring ring-offset-2 ring-offset-background",
        "hover_state": "hover:shadow soft + hover:-translate-y-[1px]",
        "badges": "Use Badge for 'Trending', 'New', 'Pro'"
      },
      "data_testid": {
        "tile": "data-testid=\"preset-tile\"",
        "grid": "data-testid=\"preset-grid\""
      }
    },

    "photo_uploader": {
      "states": ["empty", "drag-over", "preview", "error"],
      "empty_ui": "Large dashed border card with camera hint + privacy note",
      "preview_ui": "AspectRatio 4/5 portrait; show retake/replace buttons",
      "tailwind": {
        "dropzone": "rounded-2xl border border-dashed border-border bg-card/60 p-4",
        "drag_over": "border-[hsl(var(--olan-teal))] bg-[hsl(var(--olan-teal))]/5"
      },
      "data_testid": {
        "dropzone": "data-testid=\"photo-uploader-dropzone\"",
        "file_input": "data-testid=\"photo-uploader-input\"",
        "replace": "data-testid=\"photo-uploader-replace-button\""
      }
    },

    "before_after_slider": {
      "implementation": {
        "approach": "Two images stacked; top image clipped by clip-path inset(0 calc(100%-value%) 0 0). Slider controls value.",
        "use_shadcn": "Slider",
        "accessibility": "Slider must have aria-label and keyboard support; show percentage label"
      },
      "ui": {
        "handle": "Circular handle with subtle shadow + vertical divider line",
        "labels": "Before/After chips in corners (Badge variant secondary)"
      },
      "data_testid": {
        "wrapper": "data-testid=\"before-after-slider\"",
        "slider": "data-testid=\"before-after-range\""
      }
    },

    "generation_loader": {
      "principle": "Purposeful delay: show steps so users trust the process.",
      "layout": "Left: skeleton image frame; Right: step list + progress",
      "steps": [
        "Analyzing lighting & face geometry",
        "Applying selected style",
        "Refining edges & texture",
        "Final color grading"
      ],
      "components": ["Skeleton", "Progress", "Badge"],
      "micro_interactions": [
        "Progress bar pulses gently (opacity) every 1.6s",
        "Step highlight moves every ~3s",
        "On completion: fade loader out, fade result in + subtle scale"
      ],
      "data_testid": {
        "wrapper": "data-testid=\"generation-loader\"",
        "progress": "data-testid=\"generation-progress\"",
        "status": "data-testid=\"generation-status-text\""
      }
    },

    "salon_directory": {
      "filters": {
        "components": ["Input", "Select", "Checkbox", "Drawer"],
        "mobile": "Filters open in Drawer from bottom; apply button sticky",
        "desktop": "Left filter rail (w-72) + results grid"
      },
      "salon_card": {
        "image": "Use AspectRatio 16/10; grayscale overlay on hover",
        "meta": "Name, rating, city, top services chips",
        "cta": "Book button + View details link"
      },
      "data_testid": {
        "search": "data-testid=\"salon-search-input\"",
        "filters_button": "data-testid=\"salon-filters-button\"",
        "card": "data-testid=\"salon-card\""
      }
    },

    "booking_form": {
      "components": ["Form", "Input", "Select", "Calendar", "Textarea", "Button"],
      "layout": "Single column on mobile; two-column on md (details left, summary right)",
      "summary_card": "Sticky on desktop; shows salon + selected service + look thumbnail",
      "data_testid": {
        "service": "data-testid=\"booking-service-select\"",
        "date": "data-testid=\"booking-date-picker\"",
        "time": "data-testid=\"booking-time-select\"",
        "submit": "data-testid=\"booking-submit-button\""
      }
    }
  },

  "layouts_by_page": {
    "global": {
      "grid": {
        "mobile": "Single column; sticky bottom CTA where relevant",
        "desktop": "12-col grid; content max-w-6xl"
      },
      "top_nav": {
        "style": "sticky top-0 z-50 backdrop-blur bg-background/70 border-b",
        "left": "Logo + primary nav",
        "right": "Gallery count badge + Bookings link",
        "mobile": "Hamburger opens Sheet"
      }
    },

    "landing": {
      "hero": {
        "layout": "Split: copy + upload CTA (left) and editorial collage (right). On mobile: stack with upload first.",
        "elements": [
          "H1: 'Try the look. Book the chair.'",
          "Subhead: trust + speed note",
          "Primary CTA: 'Upload a photo'",
          "Secondary: 'Explore salons'",
          "Trust row: 'No login • Photos stay in your session • Delete anytime'"
        ],
        "bento": "Featured looks as bento grid (2x2 on mobile, asym on desktop)."
      },
      "how_it_works": {
        "pattern": "3-step cards with icons + microcopy",
        "steps": ["Upload", "Pick a style", "Generate + Book"]
      },
      "salon_preview": {
        "pattern": "Carousel of SalonCards; CTA to /salons"
      }
    },

    "try_on": {
      "layout": {
        "mobile": "Top: uploader/result frame; below: category tabs + preset grid; bottom sticky action bar",
        "desktop": "Left column (uploader + result + actions), right column (tabs + presets + custom prompt)"
      },
      "sticky_action_bar_mobile": "Contains Generate + Save + Book; keep thumb-friendly.",
      "custom_prompt": "Collapsible advanced panel (Collapsible component)"
    },

    "gallery": {
      "layout": "Masonry-like grid using CSS columns on md+; simple grid on mobile",
      "card_actions": ["Open", "Download", "Book this look", "Remove"],
      "empty_state": "Editorial empty: 'Your looks live here' + CTA back to Try-On"
    },

    "salons": {
      "layout": {
        "mobile": "Search bar + filter button; results list cards",
        "desktop": "Left filter rail + results grid (2–3 cols)"
      }
    },

    "salon_detail": {
      "layout": {
        "mobile": "Hero image carousel; sticky 'Book' button",
        "desktop": "Two-column: gallery + details; booking CTA card on right"
      },
      "sections": ["About", "Services", "Hours", "Reviews"],
      "services": "Use Table or Card list with price + duration"
    },

    "book": {
      "layout": "Form + summary card; include look reference thumbnail if provided",
      "confirmation": "Use Sonner toast + inline success panel"
    },

    "bookings": {
      "layout": "Table on desktop; cards on mobile",
      "empty_state": "CTA to explore salons"
    }
  },

  "motion_and_microinteractions": {
    "library": "framer-motion (recommended)",
    "install": {
      "command": "npm i framer-motion",
      "note": "Use for page transitions, preset selection, loader stepper."
    },
    "principles": [
      "Motion communicates state changes (selected, loading, completed).",
      "Use short durations: 160–220ms for hover; 240–360ms for enter/exit.",
      "Respect prefers-reduced-motion: disable parallax and heavy transitions."
    ],
    "patterns": {
      "preset_select": "On click: tile scales to 0.98 then springs to 1; ring appears.",
      "generation_complete": "Result image fades in + slight scale from 1.01 to 1.",
      "sticky_cta": "Slide-up on scroll into view; hide when keyboard open on mobile."
    },
    "avoid": ["transition-all", "infinite flashy animations"]
  },

  "states": {
    "loading": {
      "global": "Use Skeleton for cards and image frames; keep layout stable.",
      "tryon_generation": "GenerationLoader with steps + progress + time estimate.",
      "salon_list": "Skeleton cards (image + 3 lines + chips)."
    },
    "empty": {
      "gallery": "Show a framed placeholder with CTA to /try-on",
      "salons": "No results: suggest clearing filters + show popular cities chips",
      "bookings": "No bookings yet: explain flow + CTA"
    },
    "error": {
      "photo_upload": "Inline Alert with retry + supported formats",
      "generation": "Alert + 'Try again' + 'Change preset' suggestions",
      "booking": "Inline field errors + toast summary"
    }
  },

  "accessibility": {
    "wcag": "AA",
    "requirements": [
      "All inputs have Label components and aria-describedby for help/errors",
      "Focus visible ring must be obvious (ring uses --ring teal)",
      "Keyboard navigation for Tabs, Slider, Dialog/Drawer",
      "Provide alt text for all images; generated images: 'Generated look: {presetName}'",
      "Color contrast: avoid muted text on muted backgrounds for body copy"
    ]
  },

  "image_urls": {
    "salon_interiors": [
      {
        "url": "https://images.unsplash.com/photo-1560066984-138dadb4c035?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzF8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBzYWxvbiUyMGludGVyaW9yJTIwZWRpdG9yaWFsfGVufDB8fHxibGFja19hbmRfd2hpdGV8MTc4Mzc5ODgxM3ww&ixlib=rb-4.1.0&q=85",
        "category": "salon_detail_hero",
        "description": "Modern salon interior (grayscale) for salon detail hero / directory cards"
      },
      {
        "url": "https://images.unsplash.com/photo-1662039352486-aeca40b40c39?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzF8MHwxfHNlYXJjaHwzfHxtb2Rlcm4lMjBzYWxvbiUyMGludGVyaW9yJTIwZWRpdG9yaWFsfGVufDB8fHxibGFja19hbmRfd2hpdGV8MTc4Mzc5ODgxM3ww&ixlib=rb-4.1.0&q=85",
        "category": "landing_salon_preview",
        "description": "Minimal salon space for landing partner preview"
      },
      {
        "url": "https://images.unsplash.com/photo-1637777269308-6a072f24e8a4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzF8MHwxfHNlYXJjaHwyfHxtb2Rlcm4lMjBzYWxvbiUyMGludGVyaW9yJTIwZWRpdG9yaWFsfGVufDB8fHxibGFja19hbmRfd2hpdGV8MTc4Mzc5ODgxM3ww&ixlib=rb-4.1.0&q=85",
        "category": "salon_gallery",
        "description": "Salon chairs row for gallery/secondary imagery"
      }
    ],
    "notes": [
      "Image selector tool failed for portraits/flatlays in this run; use Unsplash portraits with neutral backgrounds when implementing featured looks tiles.",
      "Keep imagery diverse and gender-inclusive; avoid stereotypical gender cues."
    ]
  },

  "libraries_and_scaffolds": {
    "framer_motion": {
      "install": "npm i framer-motion",
      "usage": "Use motion.div for preset tiles and page transitions; AnimatePresence for dialogs and loader transitions."
    },
    "react_dropzone_optional": {
      "install": "npm i react-dropzone",
      "usage": "Improves drag/drop UX for PhotoUploader; ensure input still accessible."
    }
  },

  "instructions_to_main_agent": [
    "Update /app/frontend/src/App.css: remove CRA demo styles; do not center app container.",
    "Update /app/frontend/src/index.css tokens to match the palette above (light + dark).",
    "Use shadcn components from /app/frontend/src/components/ui only for primitives (Button, Tabs, Card, Drawer, Dialog, Calendar, etc.).",
    "Implement all new components in .js (not .tsx).",
    "Every interactive element and key info must include data-testid in kebab-case.",
    "Implement BeforeAfterSlider using shadcn Slider + clip-path; ensure keyboard accessible.",
    "Generation wait states must feel premium: stable layout, stepper copy, progress, and a clear cancel/retry path.",
    "Keep gradients minimal and only in hero/section backgrounds (<=20% viewport)."
  ]
}

---

<General UI UX Design Guidelines>  
    - You must **not** apply universal transition. Eg: `transition: all`. This results in breaking transforms. Always add transitions for specific interactive elements like button, input excluding transforms
    - You must **not** center align the app container, ie do not add `.App { text-align: center; }` in the css file. This disrupts the human natural reading flow of text
   - NEVER: use AI assistant Emoji characters like`🤖🧠💭💡🔮🎯📚🎭🎬🎪🎉🎊🎁🎀🎂🍰🎈🎨🎰💰💵💳🏦💎🪙💸🤑📊📈📉💹🔢🏆🥇 etc for icons. Always use **FontAwesome cdn** or **lucid-react** library already installed in the package.json

 **GRADIENT RESTRICTION RULE**
NEVER use dark/saturated gradient combos (e.g., purple/pink) on any UI element.  Prohibited gradients: blue-500 to purple 600, purple 500 to pink-500, green-500 to blue-500, red to pink etc
NEVER use dark gradients for logo, testimonial, footer etc
NEVER let gradients cover more than 20% of the viewport.
NEVER apply gradients to text-heavy content or reading areas.
NEVER use gradients on small UI elements (<100px width).
NEVER stack multiple gradient layers in the same viewport.

**ENFORCEMENT RULE:**
    • Id gradient area exceeds 20% of viewport OR affects readability, **THEN** use solid colors

**How and where to use:**
   • Section backgrounds (not content backgrounds)
   • Hero section header content. Eg: dark to light to dark color
   • Decorative overlays and accent elements only
   • Hero section with 2-3 mild color
   • Gradients creation can be done for any angle say horizontal, vertical or diagonal

- For AI chat, voice application, **do not use purple color. Use color like light green, ocean blue, peach orange etc**

</Font Guidelines>

- Every interaction needs micro-animations - hover states, transitions, parallax effects, and entrance animations. Static = dead. 
   
- Use 2-3x more spacing than feels comfortable. Cramped designs look cheap.

- Subtle grain textures, noise overlays, custom cursors, selection states, and loading animations: separates good from extraordinary.
   
- Before generating UI, infer the visual style from the problem statement (palette, contrast, mood, motion) and immediately instantiate it by setting global design tokens (primary, secondary/accent, background, foreground, ring, state colors), rather than relying on any library defaults. Don't make the background dark as a default step, always understand problem first and define colors accordingly
    Eg: - if it implies playful/energetic, choose a colorful scheme
           - if it implies monochrome/minimal, choose a black–white/neutral scheme

**Component Reuse:**
	- Prioritize using pre-existing components from src/components/ui when applicable
	- Create new components that match the style and conventions of existing components when needed
	- Examine existing components to understand the project's component patterns before creating new ones

**IMPORTANT**: Do not use HTML based component like dropdown, calendar, toast etc. You **MUST** always use `/app/frontend/src/components/ui/ ` only as a primary components as these are modern and stylish component

**Best Practices:**
	- Use Shadcn/UI as the primary component library for consistency and accessibility
	- Import path: ./components/[component-name]

**Export Conventions:**
	- Components MUST use named exports (export const ComponentName = ...)
	- Pages MUST use default exports (export default function PageName() {...})

**Toasts:**
  - Use `sonner` for toasts"
  - Sonner component are located in `/app/src/components/ui/sonner.tsx`

Use 2–4 color gradients, subtle textures/noise overlays, or CSS-based noise to avoid flat visuals.
</General UI UX Design Guidelines>
