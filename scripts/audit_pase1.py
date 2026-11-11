import os
import re

def analyze_pase1():
    target_file = 'main_monolith_v5.1.js'
    
    with open(target_file, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    funcs = []
    for i, line in enumerate(lines):
        m = re.match(r'^\s*(?:async\s+)?function\s+([a-zA-Z0-9_$]+)\s*\(([^)]*)\)', line)
        if m:
            fname = m.group(1)
            depth = 0
            started = False
            end_line = i + 1
            for j in range(i, len(lines)):
                l = lines[j]
                # Avoid counting braces in comments/strings roughly, or simple count
                depth += l.count('{') - l.count('}')
                if '{' in l:
                    started = True
                if started and depth <= 0:
                    end_line = j + 1
                    break
            funcs.append((fname, i + 1, end_line, end_line - i))

    print(f"Total 'function' declarations in {target_file}: {len(funcs)}")
    print("\n--- ALL FUNCTIONS ---")
    for f in funcs:
        print(f"{f[0]}: L{f[1]}-L{f[2]} ({f[3]} lines)")

    funcs_sorted = sorted(funcs, key=lambda x: x[3], reverse=True)
    print("\n--- TOP 10 LONGEST FUNCTIONS ---")
    for rank, f in enumerate(funcs_sorted[:10], 1):
        print(f"{rank}. `{f[0]}`: lines {f[1]}–{f[2]} ({f[3]} lines)")

    # 4. CHANGELOG.md inspection
    print("\n--- 4. CHANGELOG.md INSPECTION ---")
    with open('CHANGELOG.md', 'rb') as f:
        raw = f.read()
    try:
        text = raw.decode('utf-8')
        print("Encoding: UTF-8 válida y limpia.")
    except Exception as e:
        print(f"Error UTF-8: {e}")
        text = raw.decode('utf-8', errors='replace')

    control_chars = {'\\f (form feed 0x0C)': 0x0c, '\\a (bell 0x07)': 0x07, '\\b (backspace 0x08)': 0x08, '\\v (vertical tab 0x0B)': 0x0b}
    for name, code in control_chars.items():
        cnt = raw.count(bytes([code]))
        print(f"Control {name}: {cnt} ocurrencias")
        if cnt > 0:
            for lnum, line in enumerate(text.splitlines(), 1):
                if chr(code) in line:
                    print(f"  -> Encontrado en línea {lnum}: {repr(line[:60])}")

    mojibake_samples = ['Ã¡', 'Ã©', 'Ã­', 'Ã³', 'Ãº', 'Ã±', 'â€”', 'â€œ', 'â€\x9d', 'ï»¿']
    moj_found = {p: text.count(p) for p in mojibake_samples if text.count(p) > 0}
    print(f"Mojibake detectado: {moj_found if moj_found else 'Ninguno (sin caracteres corruptos)'}")

    # 5. HTML vs JS element ID comparison
    print("\n--- 5. COMPARACIÓN HTML vs JS (getElementById) ---")
    # Let's inspect both Generador CATAN V4.5.html / V5.html and main_monolith.js
    html_file = 'Generador CATAN V5.1.html'
    with open(html_file, 'r', encoding='utf-8') as f:
        html_content = f.read()

    # Find all IDs in HTML
    html_ids = set(re.findall(r'id=["\']([a-zA-Z0-9_-]+)["\']', html_content))
    print(f"Total IDs encontrados en {html_file}: {len(html_ids)}")

    # Find all getElementById in JS
    js_get_ids = set(re.findall(r'getElementById\(["\']([a-zA-Z0-9_-]+)["\']\)', "".join(lines)))
    print(f"Total getElementById encontrados en {target_file}: {len(js_get_ids)}")

    # IDs queried by JS but not present in static HTML:
    missing_in_html = js_get_ids - html_ids
    print(f"\nIDs que el JS busca pero NO están en el HTML estático ({len(missing_in_html)}):")
    for mid in sorted(missing_in_html):
        # Check if they are dynamically created by JS (via innerHTML / createElement)
        dynamic = mid in "".join(lines) and (f'id="{mid}"' in "".join(lines) or f"id='{mid}'" in "".join(lines) or f'id=\\"{mid}\\"' in "".join(lines))
        print(f"  - `{mid}` {'(creado dinámicamente en JS)' if dynamic else '⚠️ [NO ENCONTRADO EN HTML NI GENERADO]'}")

    # IDs present in HTML but never queried by JS:
    unused_in_js = html_ids - js_get_ids
    print(f"\nIDs en HTML no buscados con getElementById ({len(unused_in_js)}):")
    for uid in sorted(unused_in_js):
        # Maybe queried via querySelector?
        queried_qs = f'#{uid}' in "".join(lines)
        print(f"  - `{uid}` {'(buscado con querySelector)' if queried_qs else '(solo usado en CSS/markup o no referenciado)'}")


if __name__ == '__main__':
    analyze_pase1()
