import os

files = [
    "frontend/src/app/projects/[id]/page.tsx",
    "frontend/src/app/projects/[id]/inputs/page.tsx",
    "frontend/src/app/projects/[id]/layout.tsx",
    "frontend/src/app/projects/[id]/discovery/page.tsx"
]

for filepath in files:
    if not os.path.exists(filepath):
        continue
    with open(filepath, 'r') as f:
        content = f.read()
        
    if "resolvedParams" in content:
        continue
        
    # Fix imports
    if "import { useEffect" in content and "use," not in content:
        content = content.replace("import { useEffect", "import { useEffect, use")
    elif "import { useState" in content and "use," not in content:
        content = content.replace("import { useState", "import { useState, use")
    elif "import React" not in content and "import { use }" not in content:
        content = "import { use } from 'react';\n" + content

    content = content.replace("params: { id: string }", "params: Promise<{ id: string }>")
    content = content.replace("params: any", "params: Promise<{ id: string }>")
    
    lines = content.split('\n')
    for i, line in enumerate(lines):
        if "export default function" in line and "params" in line:
            lines.insert(i+1, "  const resolvedParams = use(params as any);")
            lines.insert(i+2, "  const projectId = (resolvedParams as any).id;")
            break
            
    content = '\n'.join(lines)
    content = content.replace("params.id", "projectId")
    
    with open(filepath, 'w') as f:
        f.write(content)

print("Files fixed.")
