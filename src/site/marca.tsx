// Identidade visual do projeto, tirada do logotipo: o sol com o pezinho, sobre o chão.
// Cores: creme (#FEF6DF), sol (#F2B705) e terra (#4A2312).
import { useId, type ReactNode } from 'react';
import { Sun } from 'lucide-react';
import { cx } from '../components/ui';

export const COR = { creme: '#FEF6DF', sol: '#F2B705', solClaro: '#F7C21E', terra: '#4A2312' } as const;

// desenho do logotipo (mesmas medidas do public/logo.svg)
const RAIOS = 'M139.6 241.2L106.7 222.3M232.8 148.1L213.8 115.2M360 114L360 76M487.2 148.1L506.2 115.2M580.4 241.2L613.3 222.3';
const SOLA = 'M390.8 390.3C390.6 391.5 390.4 392.6 390.3 393.8C390.2 394.9 390.1 396.1 390.0 397.3C389.9 398.5 389.8 399.6 389.8 400.9C389.7 402.1 389.7 403.3 389.6 404.6C389.6 405.9 389.6 407.2 389.6 408.6C389.6 410.0 389.6 411.4 389.6 413.0C389.7 414.6 389.7 416.1 389.8 418.0C389.9 419.8 390.0 421.6 390.3 423.8C390.5 426.0 390.8 428.4 391.2 431.2C391.5 434.0 392.1 437.1 392.5 440.6C392.9 444.1 393.5 448.1 393.5 452.1C393.6 456.0 393.6 460.4 393.1 464.4C392.5 468.4 391.6 472.5 390.3 476.1C389.0 479.7 387.2 483.2 385.1 486.0C383.0 488.9 380.5 491.3 377.8 493.1C375.2 495.0 372.1 496.3 369.1 497.1C366.1 497.9 362.8 498.1 359.7 497.9C356.5 497.6 353.3 496.9 350.3 495.6C347.3 494.3 344.2 492.4 341.5 490.0C338.9 487.7 336.3 484.6 334.2 481.4C332.1 478.1 330.3 474.2 328.8 470.5C327.3 466.8 326.2 462.8 325.1 459.4C324.0 456.0 323.2 452.9 322.3 450.2C321.4 447.5 320.6 445.3 319.7 443.2C318.8 441.1 318.0 439.3 317.1 437.6C316.3 435.8 315.5 434.3 314.7 432.7C313.9 431.1 313.1 429.7 312.3 428.2C311.5 426.8 310.8 425.4 310.0 424.1C309.3 422.7 308.5 421.4 307.8 420.0C307.1 418.6 306.5 417.3 305.8 415.9C305.2 414.6 304.6 413.2 304.0 411.9C303.4 410.5 302.8 409.1 302.3 407.7C301.7 406.4 301.2 405.0 300.7 403.6C300.2 402.1 299.7 400.7 299.3 399.3C298.9 397.8 298.6 396.3 298.2 394.8C297.9 393.3 297.6 391.8 297.3 390.3C297.0 388.7 296.7 387.2 296.5 385.6C296.2 384.0 296.0 382.3 295.8 380.7C295.6 379.0 295.5 377.3 295.4 375.6C295.3 373.8 295.2 372.1 295.2 370.2C295.1 368.4 295.1 366.5 295.2 364.6C295.2 362.6 295.3 360.7 295.4 358.6C295.6 356.6 295.8 354.5 296.1 352.3C296.4 350.2 296.8 348.0 297.2 345.8C297.7 343.5 298.2 341.2 298.9 338.9C299.6 336.6 300.4 334.2 301.3 331.9C302.2 329.6 303.3 327.2 304.6 325.0C305.8 322.8 307.2 320.6 308.8 318.5C310.4 316.5 312.2 314.4 314.1 312.7C316.0 310.9 318.1 309.4 320.3 307.9C322.5 306.4 324.8 305.1 327.1 303.8C329.5 302.5 331.9 301.1 334.4 300.0C336.9 299.0 339.5 298.0 342.1 297.3C344.8 296.7 347.5 296.3 350.3 296.2C353.0 296.0 355.8 296.0 358.5 296.3C361.2 296.6 363.9 297.1 366.6 297.8C369.2 298.6 371.8 299.5 374.3 300.7C376.7 301.9 379.1 303.3 381.3 305.0C383.5 306.7 385.5 308.7 387.3 310.8C389.1 312.9 390.7 315.4 392.1 317.9C393.4 320.3 394.6 323.1 395.4 325.8C396.3 328.5 396.9 331.4 397.4 334.2C397.8 337.0 398.0 339.8 398.0 342.5C398.0 345.3 397.8 348.0 397.6 350.6C397.3 353.2 396.9 355.6 396.5 357.9C396.1 360.2 395.6 362.4 395.2 364.3C394.8 366.3 394.4 368.1 394.1 369.9C393.7 371.6 393.4 373.2 393.1 374.7C392.8 376.2 392.5 377.6 392.3 379.0C392.1 380.4 391.9 381.7 391.7 383.0C391.5 384.3 391.4 385.5 391.2 386.7C391.1 387.9 390.9 389.1 390.8 390.3Z';
const DEDOS: [number, number, number, number][] = [[317.1, 259.7, 21.1, 23.9], [361.3, 243.2, 14.2, 15.6], [397.2, 254.2, 12.9, 14.1], [422.2, 276.4, 11.4, 12.8]];

function Pegada({ cor }: { cor: string }) {
  return <g fill={cor}><path d={SOLA} />{DEDOS.map(([x, y, rx, ry]) => <ellipse key={x} cx={x} cy={y} rx={rx} ry={ry} />)}</g>;
}

/** Pezinho do logotipo, de pé (pé direito; `espelhar` faz o esquerdo). */
export function Pe({ cor, className, espelhar }: { cor: string; className?: string; espelhar?: boolean }) {
  return (
    <svg viewBox="293 225 143 276" className={className} aria-hidden="true" focusable="false">
      <g transform={espelhar ? 'matrix(-1 0 0 1 729 0)' : undefined}><Pegada cor={cor} /></g>
    </svg>
  );
}

/** Pezinho deitado, andando para a direita (o esquerdo é o espelho do direito). */
function PeAndando({ cor, esquerdo, className }: { cor: string; esquerdo?: boolean; className?: string }) {
  return (
    <svg viewBox="226.5 291.5 276 143" className={className} aria-hidden="true" focusable="false">
      <g transform={esquerdo ? 'matrix(1 0 0 -1 0 726)' : undefined}><g transform="rotate(90 364.5 363)"><Pegada cor={cor} /></g></g>
    </svg>
  );
}

/** Trilha de pezinhos atravessando a página. */
export function FaixaPes({ className, cores = [COR.sol, COR.terra], quantos = 10 }: { className?: string; cores?: string[]; quantos?: number }) {
  return (
    <div className={cx('flex items-center justify-center gap-[clamp(8px,2.4vw,26px)] py-3', className)} aria-hidden="true">
      {Array.from({ length: quantos }, (_, i) => (
        <PeAndando key={i} cor={cores[i % cores.length]} esquerdo={i % 2 === 1}
          className={cx('h-[18px] w-auto sm:h-[22px]', i % 2 ? '-translate-y-2' : 'translate-y-2', i >= 8 && 'hidden sm:block')} />
      ))}
    </div>
  );
}

/**
 * O sol do logotipo, grande. Com `foto`, a foto aparece dentro do sol.
 * Os raios “respiram” devagar (parados para quem prefere menos movimento).
 */
export function SolGrande({ foto, alt, className }: { foto?: string; alt?: string; className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox="70 40 580 620" className={className} role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true} focusable="false">
      <path className="raios-sol" d={RAIOS} fill="none" stroke={COR.sol} strokeWidth="38" strokeLinecap="round" />
      <circle cx="360" cy="368.5" r="200.5" fill={COR.sol} />
      {foto ? (
        <>
          <clipPath id={`sol-${id}`}><circle cx="360" cy="368.5" r="184" /></clipPath>
          <circle cx="360" cy="368.5" r="184" fill={COR.creme} />
          <image href={foto} x="176" y="184.5" width="368" height="368" preserveAspectRatio="xMidYMid slice" clipPath={`url(#sol-${id})`} />
        </>
      ) : <Pegada cor={COR.creme} />}
      <path d="M220 623.5H500" stroke={COR.terra} strokeWidth="41" strokeLinecap="round" />
    </svg>
  );
}

/** Nome do projeto no jeito do logotipo: “PROJETO” pequeno em cima e “PÉ NO CHÃO” grande. */
export function Marca({ nome, claro, className }: { nome: string; claro?: boolean; className?: string }) {
  const m = /^(projeto)\s+(.+)$/i.exec(nome.trim());
  return (
    <span className={cx('flex min-w-0 flex-col', claro ? 'text-creme-100' : 'text-terra-700', className)}>
      {m && <span className="ml-[0.12em] text-[0.6rem] font-bold uppercase leading-none tracking-[0.32em]">{m[1]}</span>}
      <span className="truncate pt-0.5 font-titulo text-[1.5rem] font-extrabold uppercase leading-[1.05] md:text-[1.65rem]">{m ? m[2] : nome}</span>
    </span>
  );
}

/** Etiqueta amarela acima dos títulos. */
export function Etiqueta({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cx('mb-3 inline-flex items-center gap-1.5 rounded-full bg-sol-400 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-terra-800', className)}>
      <Sun className="h-3.5 w-3.5 shrink-0" strokeWidth={2.6} aria-hidden="true" />{children}
    </p>
  );
}
