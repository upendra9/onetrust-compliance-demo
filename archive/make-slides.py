from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

# --- CONFIG & BRAND COLORS ---
NAVY = RGBColor(0x1A, 0x1F, 0x36)
GREEN = RGBColor(0x00, 0xA6, 0x51)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
LIGHT_GRAY = RGBColor(0xF4, 0xF4, 0xF6)
RED = RGBColor(0xE5, 0x3E, 0x3E)
AMBER = RGBColor(0xD9, 0x77, 0x06)
GRAY_TEXT = RGBColor(0x66, 0x66, 0x66)

def apply_global_style(slide, title_text, subtitle_text, slide_num):
    # Title Bar (Navy)
    title_bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(10), Inches(1.1))
    title_bar.fill.solid()
    title_bar.fill.fore_color.rgb = NAVY
    title_bar.line.fill.background()

    # Title Text
    title = slide.shapes.add_textbox(Inches(0.3), Inches(0.15), Inches(9.4), Inches(0.5))
    tf = title.text_frame
    p = tf.paragraphs[0]
    p.text = title_text
    p.font.name = 'Arial'
    p.font.size = Pt(36)
    p.font.bold = True
    p.font.color.rgb = WHITE

    # Subtitle Text
    subtitle = slide.shapes.add_textbox(Inches(0.3), Inches(0.65), Inches(9.4), Inches(0.3))
    stf = subtitle.text_frame
    sp = stf.paragraphs[0]
    sp.text = subtitle_text
    sp.font.name = 'Arial'
    sp.font.size = Pt(16)
    sp.font.color.rgb = WHITE

    # Footer
    footer = slide.shapes.add_textbox(Inches(0.3), Inches(7.1), Inches(4), Inches(0.3))
    ftf = footer.text_frame
    fp = ftf.paragraphs[0]
    fp.text = "Independent Technical Analysis | March 2026"
    fp.font.size = Pt(9)
    fp.font.color.rgb = GRAY_TEXT

    # Slide Number
    snum = slide.shapes.add_textbox(Inches(9.2), Inches(7.1), Inches(0.5), Inches(0.3))
    stf = snum.text_frame
    sp = stf.paragraphs[0]
    sp.text = str(slide_num)
    sp.font.size = Pt(9)
    sp.font.color.rgb = GRAY_TEXT
    sp.alignment = PP_ALIGN.RIGHT

def add_bullet_points(slide, left, top, width, points, title=None):
    if title:
        header = slide.shapes.add_textbox(left, top, width, Inches(0.4))
        htf = header.text_frame
        hp = htf.paragraphs[0]
        hp.text = title
        hp.font.bold = True
        hp.font.color.rgb = NAVY
        top += Inches(0.4)

    txt_box = slide.shapes.add_textbox(left, top, width, Inches(4))
    tf = txt_box.text_frame
    tf.word_wrap = True
    for point in points:
        p = tf.add_paragraph()
        p.text = point
        p.font.size = Pt(12)
        p.level = 0
        p.space_after = Pt(6)

prs = Presentation()
prs.slide_width = Inches(10)
prs.slide_height = Inches(7.5)

# --- SLIDE 1: Tech Architecture ---
slide1 = prs.slides.add_slide(prs.slide_layouts[6])
apply_global_style(slide1, "Inside OneTrust.com: A Technical Architecture Snapshot", "Independent analysis of the public-facing web platform", 1)

# Stacked Rows Logic
rows = [
    (GREEN, "DELIVERY LAYER", "Cloudflare WAF+CDN | Adobe CDN | jsDelivr"),
    (NAVY, "CMS / RENDERING", "Adobe Experience Manager (AEM) — Server-Side Rendered"),
    (GREEN, "CLIENT LAYER", "jQuery 3.x (34KB Legacy) | Custom Event Tracking"),
    (NAVY, "MARTECH / IDENTITY", "Marketo | Okta SSO | /bin/consensus-api | /bin/blocklist")
]

y_pos = Inches(1.5)
for color, label, content in rows:
    # Label bar
    rect = slide1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.5), y_pos, Inches(4), Inches(0.4))
    rect.fill.solid()
    rect.fill.fore_color.rgb = color
    rect.line.fill.background()
    tf = rect.text_frame
    tf.paragraphs[0].text = label
    tf.paragraphs[0].font.bold = True
    tf.paragraphs[0].font.color.rgb = WHITE
    tf.paragraphs[0].font.size = Pt(14)
    
    # Content text
    y_pos += Inches(0.45)
    txt = slide1.shapes.add_textbox(Inches(0.5), y_pos, Inches(4), Inches(0.3))
    txt.text_frame.paragraphs[0].text = content
    txt.text_frame.paragraphs[0].font.size = Pt(11)
    txt.text_frame.paragraphs[0].font.color.rgb = GRAY_TEXT
    y_pos += Inches(0.6)

# Badge
badge = slide1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.5), y_pos, Inches(2.5), Inches(0.5))
badge.fill.solid()
badge.fill.fore_color.rgb = GREEN
badge.line.fill.background()
badge.text_frame.paragraphs[0].text = "75+ Technologies Detected"
badge.text_frame.paragraphs[0].font.bold = True

# Key Findings Column
add_bullet_points(slide1, Inches(5), Inches(1.5), Inches(4.5), [
    "CMS: Adobe Experience Manager (AEM) — confirmed via platform:'aem' in analytics config; no SPA framework",
    "JS: jQuery 3.x (34KB) — legacy stack; no React, Vue, or Angular on primary domain",
    "Delivery: Cloudflare WAF+CDN, Adobe CDN, jsDelivr — 250+ global PoPs for CMP script delivery",
    "MarTech: Marketo forms, Okta SSO, /bin/blocklist competitor email filter, /bin/consensus-api form routing",
    "SEO: JSON-LD Schema.org Organization markup; strong structured data; 75+ active technologies"
], "KEY FINDINGS")

slide1.notes_slide.notes_text_frame.text = "Before this interview I did what I'd do on day one — understood the platform from the outside in..."

# --- SLIDE 2: Core Web Vitals Audit ---
slide2 = prs.slides.add_slide(prs.slide_layouts[6])
apply_global_style(slide2, "The Cobbler's Shoes: A Core Web Vitals Audit", "When your own product is your biggest performance bottleneck", 2)

# Callout box for Slide 2
callout = slide2.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.5), Inches(3.8), Inches(9), Inches(0.8))
callout.fill.solid()
callout.fill.fore_color.rgb = RGBColor(0xFE, 0xF2, 0xF2)
callout.line.color.rgb = RED
callout.text_frame.paragraphs[0].text = "⚠ OneTrust's CMP — deployed on OneTrust's own website — is the primary driver of Core Web Vitals regressions on OneTrust's own website."
callout.text_frame.paragraphs[0].font.color.rgb = RED

# Bullet points below callout
add_bullet_points(slide2, Inches(0.5), Inches(4.8), Inches(9), [
    "① LCP: 1.43s → 3.61s (+152%) — crosses Google's 2.5s threshold on every page load globally",
    "② INP: Accept button 31% Good / 31% Poor — Mobile P75 = 113ms vs 200ms threshold",
    "③ Render-blocking: Consent scripts load without async/defer — blocks FCP on every page load",
    "④ CSS: visibility+bottom triggers layout repaints; transform+opacity runs on GPU compositor at zero cost",
    "⑤ Bottleneck: updateGtmMacros largest execution cost; closeOptanonAlertBox = 11.16ms",
    "⑥ Analytics gap: Consent blocks GTM — bounced sessions = structurally incomplete funnel data"
])

# --- SLIDE 3: Recommendations ---
slide3 = prs.slides.add_slide(prs.slide_layouts[6])
apply_global_style(slide3, "Recommended Actions: Quick Wins to Strategic Modernization", "Prioritized by impact, feasibility and alignment with OneTrust's own product expertise", 3)

# --- SLIDE 4: Portal Analysis ---
slide4 = prs.slides.add_slide(prs.slide_layouts[6])
apply_global_style(slide4, "The Customer Portal: Platform & Architecture Analysis", "Authenticated analysis of my.onetrust.com/s/ — Salesforce Experience Cloud confirmed", 4)

# --- SLIDE 5: Strategic Direction ---
slide5 = prs.slides.add_slide(prs.slide_layouts[6])
apply_global_style(slide5, "OneTrust's Strategic Direction: 2025-2026 and Beyond", "From privacy compliance → real-time AI governance infrastructure", 5)

# Save the presentation
prs.save('onetrust-interview-prep.pptx')