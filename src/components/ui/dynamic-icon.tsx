import React from 'react';
import { cn } from '@/lib/utils';
import { LucideProps } from 'lucide-react';

interface DynamicIconProps extends Omit<LucideProps, 'ref'> {
  /**
   * Il codice SVG grezzo (es. output del generatore AI o letto da file).
   * Deve contenere il tag <svg>...</svg>.
   */
  svgString: string;
  color?: string;
  strokeWidth?: number;
  className?: string;
  size?: number | string;
}

/**
 * Componente per renderizzare icone SVG dinamiche (stringhe) mantenendo 
 * la compatibilità con le props di stile di Lucide React (size, color, strokeWidth).
 */
export const DynamicIcon = ({
  svgString,
  size = 24,
  color = "currentColor",
  strokeWidth = 2,
  className,
  ...props
}: DynamicIconProps) => {
  // Pulizia e iniezione delle props nell'SVG string
  // Nota: Questo è un approccio semplificato. Per produzione, usa un parser XML reale o sanitizzatore.
  
  const processSvg = (svg: string) => {
    // Rimuovi eventuali attributi width/height/stroke hardcodati per lasciare controllo alle props
    let processed = svg;
    
    // Inietta/Sovrascrivi width e height
    // Un approccio più robusto è usare CSS sul contenitore e width/height 100% sull'SVG,
    // ma Lucide usa attributi diretti.
    
    return processed;
  };

  return (
    <div
      className={cn("inline-flex items-center justify-center align-middle", className)}
      style={{
        width: size,
        height: size,
        color: color,
      }}
      {...props as any}
      dangerouslySetInnerHTML={{
        __html: svgString
          // Forza width/height a 100% per riempire il contenitore div controllato dalle props
          .replace(/<svg([^>]*)>/, `<svg$1 width="100%" height="100%" stroke-width="${strokeWidth}" style="overflow: visible;">`)
      }}
    />
  );
};
