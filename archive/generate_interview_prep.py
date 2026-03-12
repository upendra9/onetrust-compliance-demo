
import re

def parse_and_generate_html(markdown_file, html_file):
    with open(markdown_file, 'r') as f:
        content = f.read()

    html = """
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>OneTrust Interview Prep</title>
        <style>
            body { font-family: sans-serif; line-height: 1.6; color: #333; max-width: 960px; margin: 20px auto; padding: 0 20px; }
            h1, h2, h3 { color: #1A1F36; }
            h1 { text-align: center; }
            .section { border-top: 2px solid #1A1F36; padding-top: 20px; margin-top: 40px; }
            .pillar { margin-bottom: 20px; }
            table { border-collapse: collapse; width: 100%; margin-bottom: 20px;}
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            pre { background-color: #f5f5f5; padding: 15px; border-radius: 5px; white-space: pre-wrap; font-family: monospace; }
        </style>
    </head>
    <body>
        <h1>OneTrust Interview Prep</h1>
    """

    # Extract Product Pillars
    pillars_match = re.search(r"## 🗂️ PRODUCT BUCKET SUMMARY — 7 Pillars, 31 Products(.+?)---", content, re.DOTALL)
    if pillars_match:
        html += '<div class="section"><h2>Product Pillars (7 Pillars, 31 Products)</h2>'
        pillars_content = pillars_match.group(1)
        
        pillar_pattern = re.compile(r"""
            ###\s(🤖|🍪|📊|🔐|⚙️|🤝|🏗️)\sPILLAR\s\d:\s(.+?)

            .*?
            \| Product \| What It Does \|

            \|---\|---\|

            (.+?)
            (?=###|---|\Z)
        """, re.VERBOSE | re.DOTALL)

        pillar_sections = pillar_pattern.findall(pillars_content)

        for pillar_icon, pillar_name, pillar_products in pillar_sections:
            html += f'<div class="pillar"><h3>{pillar_icon} {pillar_name.strip()}</h3>'
            html += '<table><tr><th>Product</th><th>What It Does</th></tr>'
            products = pillar_products.strip().split('
')
            for product in products:
                parts = product.split('|')
                if len(parts) > 2 and parts[1].strip():
                    product_name = parts[1].strip()
                    product_desc = parts[2].strip()
                    html += f'<tr><td>{product_name}</td><td>{product_desc}</td></tr>'
            html += '</table></div>'
        html += '</div>'


    # Extract Roadmap/Future Direction
    roadmap_match = re.search(r"## 📡 ONETRUST FUTURE DIRECTION \(Research: March 2026\)(.+?)---", content, re.DOTALL)
    if roadmap_match:
        html += '<div class="section"><h2>OneTrust Future Direction (Roadmap)</h2>'
        roadmap_content = roadmap_match.group(1).strip()
        roadmap_content = roadmap_content.replace('
', '<br>')
        html += f'<p>{roadmap_content}</p></div>'

    # Extract STAR-METHOD PERFORMANCE ISSUES
    star_issues_match = re.search(r"## ⭐ STAR-METHOD PERFORMANCE ISSUES(.+?)---", content, re.DOTALL)
    if star_issues_match:
        html += '<div class="section"><h2>STAR-Method Performance Issues</h2>'
        star_issues_content = star_issues_match.group(1)
        
        public_site_issues_match = re.search(r"### PUBLIC SITE — 6 Issues(.+?)### PORTAL — 6 Issues", star_issues_content, re.DOTALL)
        if public_site_issues_match:
            html += '<h3>Public Site Issues</h3>'
            html += '<table><tr><th>#</th><th>Issue</th><th>Situation</th><th>Task</th><th>Action</th><th>Result</th><th>Priority</th><th>Effort</th></tr>'
            public_issues = public_site_issues_match.group(1).strip().split('
')[1:] #skip header
            for issue in public_issues:
                 parts = issue.split('|')
                 if len(parts) > 8:
                    html += f"<tr><td>{parts[1].strip()}</td><td>{parts[2].strip()}</td><td>{parts[3].strip()}</td><td>{parts[4].strip()}</td><td>{parts[5].strip()}</td><td>{parts[6].strip()}</td><td>{parts[7].strip()}</td><td>{parts[8].strip()}</td></tr>"
            html += '</table>'

        portal_issues_match = re.search(r"### PORTAL — 6 Issues(.+)", star_issues_content, re.DOTALL)
        if portal_issues_match:
            html += '<h3>Portal Issues</h3>'
            html += '<table><tr><th>#</th><th>Issue</th><th>Situation</th><th>Task</th><th>Action</th><th>Result</th><th>Priority</th><th>Effort</th></tr>'
            portal_issues = portal_issues_match.group(1).strip().split('
')[1:] #skip header
            for issue in portal_issues:
                 parts = issue.split('|')
                 if len(parts) > 8:
                    html += f"<tr><td>{parts[1].strip()}</td><td>{parts[2].strip()}</td><td>{parts[3].strip()}</td><td>{parts[4].strip()}</td><td>{parts[5].strip()}</td><td>{parts[6].strip()}</td><td>{parts[7].strip()}</td><td>{parts[8].strip()}</td></tr>"
            html += '</table>'
        html += '</div>'

    # Extract Architecture
    architecture_match = re.search(r"## 🏗️ ARCHITECTURE DIAGRAM(.+?)---", content, re.DOTALL)
    if architecture_match:
        html += '<div class="section"><h2>Architecture Diagram</h2>'
        architecture_content = architecture_match.group(1).strip()
        html += f'<pre>{architecture_content}</pre></div>'


    html += """
    </body>
    </html>
    """

    with open(html_file, 'w') as f:
        f.write(html)

parse_and_generate_html('slides-preview.md', 'onetrust-interview-prep.html')
