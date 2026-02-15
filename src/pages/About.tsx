import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-xl mx-auto py-12 px-4 space-y-10 fade-in">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors"
      >
        <ChevronLeft size={14} />
        Zpět
      </Link>

      <h1 className="text-lg font-medium text-foreground tracking-wide">O KAIZEŇ</h1>

      <div className="space-y-4 text-sm text-foreground/70 leading-relaxed">
        <p>KAIZEŇ není nástroj výkonu.</p>
        <p>Je to nástroj rozhodování.</p>
        <p>Nejde o to udělat co nejvíce věcí.</p>
        <p>Jde o to udělat správnou věc dnes.</p>
        <p className="pt-2">Roční kompas připomíná, kým se stávám.</p>
        <p>Směr měsíce určuje, čemu věnuji pozornost.</p>
        <p>Dnešní hlavní úkol dává dni význam.</p>
        <p>Denní úkoly dávají dni tvar.</p>
        <p>Návyky udržují rytmus.</p>
        <p>Týdenní závazky připomínají odpovědnost.</p>
        <p className="pt-2">Nic se neměří pro obdiv.</p>
        <p>Nic se nesleduje pro srovnávání.</p>
        <p>Praxe je jen záznam přítomnosti.</p>
        <p className="pt-2">Každý den začíná znovu.</p>
        <p>Každý týden se vědomě uzavírá.</p>
        <p>Nic se neztrácí bez rozhodnutí.</p>
        <p className="pt-2">Méně věcí.</p>
        <p>Více pozornosti.</p>
        <p>Klidná odpovědnost.</p>
      </div>

      <footer className="pt-8 border-t border-border/20">
        <span className="text-xs text-muted-foreground/40">© 2026 KAIZEŇ</span>
      </footer>
    </div>
  );
}
