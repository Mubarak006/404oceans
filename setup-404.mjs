// Run from the project root, after saving the component:  node setup-404.mjs
import fs from "node:fs"
import path from "node:path"

const root = fs.existsSync("src/app") ? "src" : "."
const file = path.join(root, "components/ui/liquid-glass-404-page.tsx")
const page = path.join(root, "app/not-found.tsx")

if (!fs.existsSync(file)) throw new Error(`Save the component to ${file} first.`)
if (fs.existsSync(page)) throw new Error(`${page} already exists. Move it, then run again.`)

let code = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n")

function swap(find, put) {
  const found = typeof find === "string" ? code.includes(find) : find.test(code)
  if (!found) throw new Error(`Nothing changed. Could not find: ${find}`)
  code = code.replace(find, () => put)
}

// Lucide arrow
swap('import * as React from "react"\n', 'import * as React from "react"\nimport { ArrowLeft } from "lucide-react"\n')
swap(/<svg width="16" height="16".*?<\/svg>/, '<ArrowLeft size={16} strokeWidth={2.2} aria-hidden="true" />')

// Same markup on server and client for reduced-motion users
swap("const [animateText] = React.useState(() => intro && !reducedMotion())", "const animateText = intro")

// Show the plain "404" if the WebGL context is lost
swap("    s.pool = pool\n", `    s.pool = pool
    const onLost = () => { c.style.display = "none"; setFallback(true) }
    c.addEventListener("webglcontextlost", onLost)
`)
swap("cancelAnimationFrame(s.raf); s.raf = 0; ro.disconnect()", 'c.removeEventListener("webglcontextlost", onLost); cancelAnimationFrame(s.raf); s.raf = 0; ro.disconnect()')

fs.writeFileSync(file, code)

fs.mkdirSync(path.dirname(page), { recursive: true })
fs.writeFileSync(page, `import { Liquid404 } from "@/components/ui/liquid-glass-404-page"

const glass = \`
.nf .n404-d{padding:14px 20px;border-radius:20px;background:rgba(255,255,255,.12);
  -webkit-backdrop-filter:blur(14px) saturate(1.4);backdrop-filter:blur(14px) saturate(1.4);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.28)}
\`

export default function NotFound() {
  return (
    <>
      <style>{glass}</style>
      <Liquid404
        className="nf"
        title="We couldn’t find that page"
        description="The link may be old or mistyped. Head back home, or play in the water for a bit."
        homeHref="/"
      />
    </>
  )
}
`)

console.log(`Updated ${file}\nCreated ${page}`)
