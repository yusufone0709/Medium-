export function Logo({ variant = 'brown', className = 'h-10' }: { variant?: 'brown' | 'white'; className?: string }) {
  return <img src={`/brand/logo-wordmark-${variant}.png`} alt="MEDIUM Mens Wear" className={`w-auto select-none ${className}`} draggable={false} />;
}
