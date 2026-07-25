import type { ReactElement, ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { builtInDesignIconKeys, fallbackDesignIconKey, iconSpecFromKey, resolveDesignSvgIconKey } from './designIconRegistryMeta';
import type { IconSpec } from './designIconRegistryMeta';

type DesignSvgIconProps = { svgIconKey?: string | null; label: string; className?: string };
type DesignIconProps = { label: string; iconKey: string; className?: string };
type DesignIconComponent = (props: DesignIconProps) => ReactElement;

const generatedIconEntries = builtInDesignIconKeys.map((iconKey): [string, DesignIconComponent] => [iconKey, createDesignIcon(iconSpecFromKey(iconKey))]);
const designIconRegistry = Object.freeze({ [fallbackDesignIconKey]: createDesignIcon({ kind: 'generic', variant: 'garment' }), ...Object.fromEntries(generatedIconEntries) } as Record<string, DesignIconComponent>);
const warnedMissingIconKeys = new Set<string>();

export function DesignSvgIcon({ svgIconKey, label, className }: DesignSvgIconProps) {
  const requestedIconKey = svgIconKey?.trim() ?? '';
  const resolvedIconKey = resolveDesignSvgIconKey(requestedIconKey);
  const Icon = designIconRegistry[resolvedIconKey];
  if (resolvedIconKey === fallbackDesignIconKey && requestedIconKey) warnMissingIconKey(requestedIconKey);
  return <Icon iconKey={resolvedIconKey} label={label} className={className} />;
}

function createDesignIcon(spec: IconSpec): DesignIconComponent {
  return function LineArtDesignIcon({ label, iconKey, className }: DesignIconProps) {
    return <svg viewBox="0 0 96 96" role="img" aria-label={label} className={cn('h-full w-full text-brand-900', className)} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" data-icon-key={iconKey} data-icon-kind={spec.kind} data-icon-variant={spec.variant}>{renderIcon(spec)}</svg>;
  };
}

function renderIcon({ kind, variant }: IconSpec): ReactNode {
  if (kind === 'collar') return renderCollar(variant);
  if (kind === 'cuff') return renderCuff(variant);
  if (kind === 'sleeve') return renderSleeve(variant);
  if (kind === 'pocket') return renderPocket(variant);
  if (kind === 'placket') return renderPlacket(variant);
  if (kind === 'pleat') return renderPleat(variant);
  if (kind === 'yoke') return renderYoke(variant);
  if (kind === 'hem') return renderHem(variant);
  if (kind === 'fit') return renderFit(variant);
  if (kind === 'button') return renderButton(variant);
  if (kind === 'monogram') return renderMonogram(variant);
  if (kind === 'contrast') return renderContrast(variant);
  if (kind === 'detail') return renderDetail(variant);
  if (kind === 'lapel') return renderLapel(variant);
  if (kind === 'satin') return renderSatin(variant);
  if (kind === 'shoulder') return renderShoulder(variant);
  if (kind === 'buttoning') return renderButtoning(variant);
  if (kind === 'vent') return renderVent(variant);
  if (kind === 'lining') return renderLining(variant);
  if (kind === 'trouser') return renderTrouser(variant);
  if (kind === 'fly') return renderFly(variant);
  if (kind === 'crease') return renderCrease(variant);
  if (kind === 'rise') return renderRise(variant);
  if (kind === 'kurta') return renderKurta(variant);
  if (kind === 'embroidery') return renderEmbroidery(variant);
  if (kind === 'fabric') return renderFabric(variant);
  return renderGeneric(variant);
}

function warnMissingIconKey(iconKey: string) {
  if (!import.meta.env.DEV || warnedMissingIconKeys.has(iconKey)) return;
  warnedMissingIconKeys.add(iconKey);
  console.warn(`[design-icons] Missing design icon key "${iconKey}". Rendering fallback icon.`);
}

function marks(variant: string, y = 84): ReactNode {
  const hash = variant.split('').reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return <g aria-hidden="true">{[0, 1, 2].map((index) => <path key={index} d={`M${34 + index * 12} ${y}v-${4 + ((hash >> (index * 3)) % 9)}`} strokeWidth="2" opacity="0.65" />)}</g>;
}

function garment(kind: 'shirt' | 'jacket' | 'kurta' | 'trouser' = 'shirt'): ReactNode {
  if (kind === 'trouser') return <path d="M34 17h28l7 65H53L48 39l-5 43H27l7-65Z" className="fill-brand-50" strokeWidth="4" />;
  if (kind === 'jacket') return <><path d="M35 16 20 32v50h56V32L61 16H35Z" className="fill-brand-50" strokeWidth="4" /><path d="M35 16 48 36l13-20" strokeWidth="4" /></>;
  if (kind === 'kurta') return <path d="M34 15h28l15 18-8 11-7-6v43H34V38l-7 6-8-11 15-18Z" className="fill-brand-50" strokeWidth="4" />;
  return <path d="M30 17h36l12 16-9 10-6-6v43H33V37l-6 6-9-10 12-16Z" className="fill-brand-50" strokeWidth="4" />;
}

function renderCollar(variant: string): ReactNode {
  const spread = variant.includes('cutaway') ? 'M18 34h60M24 34l28 18 4-12 4 12 28-18' : variant.includes('semi') ? 'M24 33h48M31 34l16 21 9-15 9 15 16-21' : 'M22 34h52M28 34l18 24 10-17 10 17 18-24';
  return <><path d="M35 20h26l10 13H25l10-13Z" className="fill-brand-50" strokeWidth="4" />{variant.includes('mandarin') || variant.includes('band') || variant.includes('chinese') || variant.includes('stand') ? <path d="M32 29v24h32V29M34 42h28" strokeWidth="5" /> : <path d={variant.includes('club') ? 'M24 34h48M31 34q12 8 14 22 11-9 22 0 2-14 14-22' : variant.includes('wing') ? 'M26 30h44M36 31l-16 20 28-7M60 44l28 7-16-20' : variant.includes('notch') ? 'M32 28 45 48l-8 9M64 28 51 48l8 9' : spread} strokeWidth="5" />}{variant.includes('button') ? <><circle cx="35" cy="55" r="3" strokeWidth="3" /><circle cx="77" cy="55" r="3" strokeWidth="3" /></> : null}{marks(variant)}</>;
}

function renderCuff(variant: string): ReactNode {
  const angled = variant.includes('angle'); const round = variant.includes('round'); const doubled = variant.includes('double') || variant.includes('french');
  return <><path d="M16 26h40l17 8H20l-4-8Z" className="fill-brand-50" strokeWidth="4" /><path d={angled ? 'M20 34h54l-8 30H20V34Z' : round ? 'M22 34h47q10 15 0 30H22V34Z' : 'M20 34h56v30H20V34Z'} className="fill-brand-50" strokeWidth="5" />{doubled ? <path d="M47 34v30M56 36v26" strokeWidth="4" /> : null}{variant.includes('convertible') ? <path d="M36 48h0M56 48h0M68 40l-12 16" strokeWidth="7" /> : <path d="M34 49h0" strokeWidth="7" />}{marks(variant)}</>;
}

function renderSleeve(variant: string): ReactNode {
  const path = variant.includes('sleeveless') ? 'M34 18 25 35l10 10 5-8v49h16V37l5 8 10-10-9-17' : variant.includes('short') ? 'M34 18 20 35l9 15 11-5v41h16V45l11 5 9-15-14-17' : variant.includes('half') ? 'M34 18 18 34l8 24 14-5v33h16V53l14 5 8-24-16-16' : 'M34 18 16 34l10 48 14-2V38h16v42l14 2 10-48-18-16';
  return <><path d={path} className="fill-brand-50" strokeWidth="5" />{variant.includes('french') || variant.includes('cuff') ? <path d="M24 71h16M56 71h16" strokeWidth="5" /> : null}<path d="M40 20 48 34l8-14M48 36v39" strokeWidth="4" />{marks(variant)}</>;
}

function renderPocket(variant: string): ReactNode {
  const none = variant.includes('none'); const flap = variant.includes('flap'); const angled = variant.includes('angled') || variant.includes('slanted') || variant.includes('slash'); const welt = variant.includes('welt') || variant.includes('jetted'); const hidden = variant.includes('hidden');
  return <><path d="M25 17h46v62H25V17Z" className="fill-brand-50" strokeWidth="4" />{none ? <path d="M34 34 64 64M64 34 34 64" strokeWidth="5" /> : hidden ? <path d="M35 48h30M35 55h30" strokeWidth="5" strokeDasharray="4 5" /> : welt ? <path d="M34 46h30M34 56h30" strokeWidth="5" /> : <path d={angled ? 'M34 43l29-8v28H34V43Z' : 'M34 36h30v28H34V36Z'} strokeWidth="5" />}{flap ? <path d="M34 36 49 49l15-13" strokeWidth="4" /> : null}{variant.includes('button') ? <path d="M49 55h0" strokeWidth="7" /> : null}{variant.includes('ticket') ? <path d="M60 39h12" strokeWidth="5" /> : null}{marks(variant)}</>;
}

function renderPlacket(variant: string): ReactNode {
  return <>{garment(variant.includes('panjabi') ? 'kurta' : 'shirt')}<path d={variant.includes('short') ? 'M48 32v25' : variant.includes('half') ? 'M48 32v38' : 'M48 32v48'} strokeWidth="5" />{variant.includes('hidden') ? <path d="M41 32h14v46" strokeWidth="4" /> : null}{variant.includes('french') ? <path d="M42 32v46M54 32v46" strokeWidth="3" /> : null}{variant.includes('tuxedo') ? <path d="M34 36h28M34 44h28M34 52h28" strokeWidth="3" /> : null}{variant.includes('corner') ? <path d="M48 52h15v15" strokeWidth="4" /> : null}{variant.includes('polo') || variant.includes('full') ? <path d="M48 43h0M48 55h0M48 67h0" strokeWidth="7" /> : null}{marks(variant)}</>;
}

function renderPleat(variant: string): ReactNode {
  return <>{garment('shirt')}{variant.includes('no') || variant.includes('plain') ? <path d="M35 50h26" strokeWidth="5" /> : null}{variant.includes('box') ? <path d="M42 28v48M54 28v48M42 36l6 7 6-7" strokeWidth="4" /> : null}{variant.includes('double') || variant.includes('side') ? <path d="M36 31v45M60 31v45" strokeWidth="4" /> : null}{variant.includes('center') || variant.includes('yoke') ? <path d="M48 28v49M31 34h34" strokeWidth="4" /> : null}{marks(variant)}</>;
}

function renderYoke(variant: string): ReactNode {
  return <><path d="M27 20h42l9 60H18l9-60Z" className="fill-brand-50" strokeWidth="4" />{variant.includes('split') ? <path d="M28 35h40M48 20v20" strokeWidth="4" /> : variant.includes('western') ? <path d="M28 32l20 13 20-13" strokeWidth="4" /> : variant.includes('seamless') ? <path d="M35 28c8 5 18 5 26 0" strokeWidth="4" strokeDasharray="5 5" /> : <path d="M28 35h40" strokeWidth="4" />}{marks(variant)}</>;
}

function renderHem(variant: string): ReactNode {
  const hem = variant.includes('curved') || variant.includes('rounded') ? 'M30 70q18 14 36 0' : variant.includes('square') ? 'M28 68h40v10H28V68Z' : variant.includes('tail') ? 'M30 68q8 13 18 0 10 13 18 0' : variant.includes('high_low') ? 'M28 68q20 14 40 4' : variant.includes('angled') ? 'M28 72l40-8' : 'M30 72h36';
  return <><path d="M30 17h36v55H30V17Z" className="fill-brand-50" strokeWidth="4" /><path d={hem} strokeWidth="5" />{marks(variant)}</>;
}

function renderFit(variant: string): ReactNode {
  const waist = variant.includes('slim') ? 8 : variant.includes('tailored') ? 12 : variant.includes('relaxed') ? 22 : 16;
  return <><path d={`M33 18h30l12 16-8 9-7-6 ${48 + waist} 78H${48 - waist}L36 37l-7 6-8-9 12-16Z`} className="fill-brand-50" strokeWidth="4" /><path d="M40 23 48 36l8-13" strokeWidth="4" />{marks(variant)}</>;
}

function renderButton(variant: string): ReactNode {
  return <><circle cx="48" cy="48" r="24" className="fill-brand-50" strokeWidth="5" />{variant.includes('pearl') ? <path d="M33 50c11-17 25-18 30-2M37 61c10-8 20-9 27-1" strokeWidth="3" /> : null}{variant.includes('metal') ? <path d="M32 48h32M48 32v32" strokeWidth="4" /> : null}{variant.includes('horn') || variant.includes('wood') ? <path d="M32 58c9-23 24-30 32-20" strokeWidth="4" /> : null}{variant.includes('fabric') ? <path d="M32 42h32M32 50h32M32 58h32" strokeWidth="3" /> : null}<path d="M40 43h0M56 43h0M40 55h0M56 55h0" strokeWidth="6" />{marks(variant)}</>;
}

function renderMonogram(variant: string): ReactNode { return <><path d="M29 17h38v62H29V17Z" className="fill-brand-50" strokeWidth="4" />{variant.includes('none') ? <path d="M36 42 61 67M61 42 36 67" strokeWidth="5" /> : <path d="M40 63V42l8 14 8-14v21M35 68h27" strokeWidth="4" />}{variant.includes('pocket') ? <path d="M31 45h21v18H31V45Z" strokeWidth="4" /> : null}{variant.includes('cuff') ? <path d="M59 60h20v12H59V60Z" strokeWidth="4" /> : null}{marks(variant)}</>; }
function renderContrast(variant: string): ReactNode { return <>{garment('shirt')}{variant.includes('collar') ? <path d="M34 21 48 39l14-18" strokeWidth="6" /> : null}{variant.includes('cuff') ? <path d="M18 66h20M58 66h20" strokeWidth="6" /> : null}{variant.includes('placket') ? <path d="M48 31v45" strokeWidth="6" /> : null}{variant.includes('stitch') ? <path d="M30 30h36M31 42h34M32 54h32" strokeWidth="3" strokeDasharray="3 5" /> : null}{marks(variant)}</>; }
function renderDetail(variant: string): ReactNode { return <><path d="M24 23h48v50H24V23Z" className="fill-brand-50" strokeWidth="4" />{variant.includes('none') ? <path d="M35 36 61 62M61 36 35 62" strokeWidth="5" /> : null}{variant.includes('collar_stay') ? <path d="M33 34l15 24 15-24" strokeWidth="4" /> : null}{variant.includes('cuff_links') || variant.includes('button') ? <path d="M31 44h16M49 44h16M45 44h6" strokeWidth="4" /> : null}{variant.includes('interlining') || variant.includes('canvas') ? <path d="M34 31h28v34H34V31ZM40 39h16M40 51h16" strokeWidth="3" /> : null}{variant.includes('embroidery') ? <path d="M48 36l6 10 11 2-8 8 2 11-11-6-11 6 2-11-8-8 11-2 6-10Z" strokeWidth="3" /> : null}{marks(variant)}</>; }

function renderLapel(variant: string): ReactNode { const peak = variant.includes('peak'); return <>{garment('jacket')}{variant.includes('shawl') ? <path d="M39 23c-7 15-6 33 9 52 15-19 16-37 9-52" strokeWidth="5" /> : <><path d={peak ? 'M35 18 47 50 35 50' : 'M35 18 47 46 37 53'} strokeWidth="5" /><path d={peak ? 'M61 18 49 50 61 50' : 'M61 18 49 46 59 53'} strokeWidth="5" /></>}{variant.includes('wide') ? <path d="M34 54h28" strokeWidth="3" /> : null}{variant.includes('curved') ? <path d="M34 51q14 11 28 0" strokeWidth="3" /> : null}{marks(variant)}</>; }
function renderSatin(variant: string): ReactNode { return <>{garment('jacket')}{variant.includes('none') ? <path d="M34 47h28" strokeWidth="5" /> : null}{variant.includes('lapel') ? <path d="M37 22 48 55 59 22" strokeWidth="7" opacity="0.8" /> : null}{variant.includes('collar') ? <path d="M34 17h28" strokeWidth="7" /> : null}{variant.includes('pocket') ? <path d="M55 42h13" strokeWidth="7" /> : null}{marks(variant)}</>; }
function renderShoulder(variant: string): ReactNode { return <>{garment('jacket')}{variant.includes('natural') ? <path d="M23 36q25-14 50 0" strokeWidth="4" /> : null}{variant.includes('soft') ? <path d="M23 37q25 10 50 0" strokeWidth="4" /> : null}{variant.includes('structured') ? <path d="M22 35h52" strokeWidth="5" /> : null}{variant.includes('padded') ? <path d="M22 34h52M25 40h46" strokeWidth="5" /> : null}{variant.includes('roped') ? <path d="M24 35c6-8 14-8 20 0M52 35c6-8 14-8 20 0" strokeWidth="4" /> : null}{marks(variant)}</>; }
function renderButtoning(variant: string): ReactNode { const double = variant.includes('double'); const count = variant.includes('_6') ? 3 : variant.includes('_4') ? 2 : variant.includes('_3') ? 3 : variant.includes('_2') ? 2 : variant.includes('_4') ? 4 : 1; return <>{garment('jacket')}<path d={double ? 'M42 36v40M54 36v40' : 'M48 36v40'} strokeWidth="4" />{Array.from({ length: count }, (_, index) => 40 + index * 11).map((y) => double ? <path key={y} d={`M42 ${y}h0M54 ${y}h0`} strokeWidth="7" /> : <path key={y} d={`M48 ${y}h0`} strokeWidth="7" />)}{marks(variant)}</>; }
function renderVent(variant: string): ReactNode { return <><path d="M28 17h40v64H28V17Z" className="fill-brand-50" strokeWidth="4" />{variant.includes('none') ? <path d="M37 62h22" strokeWidth="5" /> : variant.includes('double') ? <path d="M38 50v31M58 50v31" strokeWidth="5" /> : <path d="M48 50v31" strokeWidth="5" />}{marks(variant)}</>; }
function renderLining(variant: string): ReactNode { return <>{garment(variant.includes('pant') ? 'trouser' : 'jacket')}{variant.includes('none') ? <path d="M35 50h26" strokeWidth="5" /> : null}{variant.includes('half') || variant.includes('partial') || variant.includes('knee') ? <path d="M34 45h28v17H34V45Z" strokeWidth="4" /> : null}{variant.includes('full') ? <path d="M32 30h32v42H32V30Z" strokeWidth="4" /> : null}{variant.includes('contrast') || variant.includes('printed') ? <path d="M34 31l28 40M62 31 34 71" strokeWidth="4" /> : null}{marks(variant)}</>; }

function renderTrouser(variant: string): ReactNode { const pleats = variant.includes('triple') ? 3 : variant.includes('double') ? 2 : variant.includes('single') ? 1 : 0; return <>{garment('trouser')}<path d="M34 27h28" strokeWidth="4" />{Array.from({ length: pleats }, (_, index) => <path key={index} d={`M${42 + index * 6} 32v33`} strokeWidth="3" />)}{variant.includes('belt') ? <path d="M36 19v14M48 19v14M60 19v14" strokeWidth="4" /> : null}{variant.includes('adjuster') || variant.includes('side') ? <path d="M25 30h16M55 30h16" strokeWidth="5" /> : null}{variant.includes('suspender') ? <path d="M39 21h0M57 21h0" strokeWidth="7" /> : null}{variant.includes('turn_up') || variant.includes('cuff') ? <path d="M27 70h16M53 70h16M27 78h16M53 78h16" strokeWidth="4" /> : null}{variant.includes('plain_hem') ? <path d="M27 78h16M53 78h16" strokeWidth="5" /> : null}{marks(variant)}</>; }
function renderFly(variant: string): ReactNode { return <>{garment('trouser')}<path d="M48 28v40" strokeWidth="4" />{variant.includes('zipper') ? <path d="M52 33h-6M52 40h-6M52 47h-6M52 54h-6" strokeWidth="3" /> : <path d="M48 36h0M48 47h0M48 58h0" strokeWidth="7" />}{marks(variant)}</>; }
function renderCrease(variant: string): ReactNode { return <>{garment('trouser')}{variant.includes('none') ? <path d="M38 44h20" strokeWidth="5" /> : variant.includes('double') ? <path d="M39 27v50M45 27v50M51 27v50M57 27v50" strokeWidth="3" /> : variant.includes('full') ? <path d="M43 27v50M53 27v50" strokeWidth="3" /> : <path d="M43 46v28M53 46v28" strokeWidth="3" />}{marks(variant)}</>; }
function renderRise(variant: string): ReactNode { const y = variant.includes('low') ? 31 : variant.includes('high') ? 18 : 25; return <>{garment('trouser')}<path d={`M33 ${y}h30`} strokeWidth="6" /><path d={`M48 ${y}v38`} strokeWidth="3" />{marks(variant)}</>; }
function renderKurta(variant: string): ReactNode { return <>{garment('kurta')}{variant.includes('slit') || variant.includes('deep') || variant.includes('short') ? <path d="M34 62v19M62 62v19" strokeWidth="5" /> : null}{variant.includes('panel') ? <path d="M37 29v48M59 29v48" strokeWidth="4" /> : null}{variant.includes('angrakha') ? <path d="M35 35l27 32" strokeWidth="5" /> : null}{variant.includes('asymmetric') ? <path d="M43 33v44M43 51h20" strokeWidth="5" /> : null}{marks(variant)}</>; }
function renderEmbroidery(variant: string): ReactNode { return <>{garment('kurta')}{variant.includes('none') ? <path d="M36 46 60 70M60 46 36 70" strokeWidth="5" /> : null}{variant.includes('zari') ? <path d="M48 39l6 12 13 2-10 9 3 13-12-7-12 7 3-13-10-9 13-2 6-12Z" strokeWidth="3" /> : <path d="M37 42c8 8 14 8 22 0M37 58c8 8 14 8 22 0" strokeWidth="3" />}{marks(variant)}</>; }
function renderFabric(variant: string): ReactNode { return <><path d="M25 22h46v52H25V22Z" className="fill-brand-50" strokeWidth="4" /><path d="M33 34h30M33 45h30M33 56h30" strokeWidth={variant.includes('heavy') ? '4' : variant.includes('medium') ? '3' : '2'} />{marks(variant)}</>; }
function renderGeneric(variant: string): ReactNode { return <>{garment('shirt')}<path d="M39 21 48 36l9-15M48 37v32M39 55h18" strokeWidth="4" />{marks(variant)}</>; }
