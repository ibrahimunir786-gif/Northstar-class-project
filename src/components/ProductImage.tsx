import { useState } from 'react';
import { Package } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  position?: string;
  zoom?: number;
  className?: string;
}

export function ProductImage({
  src,
  alt,
  position = '50% 50%',
  zoom = 1,
  className = '',
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F8FAFC] text-slate-400 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Package className="w-10 h-10 mb-2 text-teal-600/70" strokeWidth={1.5} />
        <span className="text-xs font-medium text-slate-500 text-center max-w-[180px]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#F8FAFC] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        style={{
          objectPosition: position,
          transformOrigin: position,
          transform: zoom > 1 ? `scale(${zoom})` : undefined,
        }}
        className="w-full h-full object-cover transition-transform duration-300 ease-out"
      />
    </div>
  );
}
