import { useState } from 'react'
import { Maximize2, Minimize2, Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import toast from 'react-hot-toast'

function XmlViewer({ xml }: { xml: string }) {
  const [expanded, setExpanded] = useState(false)

  const escaped = xml
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  const highlighted = escaped
    .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="xml-comment">$1</span>')
    .replace(/(&lt;)(\w[\w:.-]*)(\s)/g, '<span class="xml-tag">$1$2</span>$3')
    .replace(/(&lt;\/)(\w[\w:.-]*(&gt;))/g, '<span class="xml-tag">$1$2</span>')
    .replace(/(\/&gt;)/g, '<span class="xml-tag">$1</span>')
    .replace(/(\s)([\w:-]+)(=)/g, '$1<span class="xml-attr">$2</span>$3')
    .replace(/(".*?")/g, '<span class="xml-string">$1</span>')

  const lines = highlighted.split('\n')

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(xml)
      toast.success('XML copiado para a área de transferência')
    } catch {
      toast.error('Erro ao copiar XML')
    }
  }

  return (
    <div>
      <div className="mb-3 flex gap-2">
        <Button variant="outline" size="sm" onClick={() => setExpanded((s) => !s)} className="gap-1.5">
          {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          {expanded ? 'Recolher' : 'Expandir'}
        </Button>
        <Button variant="outline" size="sm" onClick={handleCopy} className="gap-1.5">
          <Copy className="h-3.5 w-3.5" />
          Copiar
        </Button>
      </div>
      <div
        className={`overflow-auto rounded-xl border border-border/40 bg-background font-mono text-xs leading-relaxed ${expanded ? 'max-h-none' : 'max-h-[360px]'}`}
      >
        {lines.map((line, i) => (
          <div
            key={i}
            className="relative border-b border-border/10 pl-[52px] pr-4  last:border-0 hover:bg-accent/30"
          >
            <span className="absolute left-0 top-0 w-10 select-none py-px text-right text-[11px] text-muted-foreground/40">
              {i + 1}
            </span>
            <span className="block py-px" dangerouslySetInnerHTML={{ __html: line || ' ' }} />
          </div>
        ))}
      </div>
    </div>
  )
}

export default XmlViewer