import { useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath, type GeoPermissibleObjects } from 'd3-geo';
import { feature } from 'topojson-client';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import worldAtlas from 'world-atlas/countries-110m.json';
import type { CountryRecord } from '../shared/types';

interface GeoFeature {
  type: 'Feature';
  id?: string | number;
  properties?: { name?: string };
  geometry: GeoJSON.Geometry;
}

interface WorldMapProps {
  countries: CountryRecord[];
  selectedCountry: CountryRecord | null;
  onSelectCountry: (country: CountryRecord) => void;
}

const WIDTH = 960;
const HEIGHT = 490;

export default function WorldMap({ countries, selectedCountry, onSelectCountry }: WorldMapProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState<{ startX: number; startY: number; originX: number; originY: number } | null>(null);
  const [hovered, setHovered] = useState<{
    name: string;
    flag?: string;
    movieCount?: number;
    supported: boolean;
    x: number;
    y: number;
  } | null>(null);

  const byNumericId = useMemo(() => {
    const map = new Map<string, CountryRecord>();
    for (const c of countries) {
      map.set(c.numericId.padStart(3, '0'), c);
    }
    return map;
  }, [countries]);

  const { features, pathGen, projection } = useMemo(() => {
    const topo = worldAtlas as unknown as Parameters<typeof feature>[0] & {
      objects: { countries: Parameters<typeof feature>[1] };
    };
    const geoCollection = feature(topo, topo.objects.countries) as unknown as {
      type: 'FeatureCollection';
      features: GeoFeature[];
    };
    // Filter out Antarctica for a more balanced cinematic framing
    const filtered = geoCollection.features.filter((f) => String(f.id ?? '').padStart(3, '0') !== '010');
    const proj = geoNaturalEarth1().fitExtent(
      [
        [16, 12],
        [WIDTH - 16, HEIGHT - 12],
      ],
      { type: 'FeatureCollection', features: filtered } as GeoJSON.FeatureCollection,
    );
    return {
      features: filtered,
      pathGen: geoPath(proj),
      projection: proj,
    };
  }, []);

  const handleZoomIn = () => setZoom((z) => Math.min(2.6, Number((z + 0.35).toFixed(2))));
  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(1, Number((z - 0.35).toFixed(2)));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };
  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (zoom <= 1) return;
    setDragging({ startX: e.clientX, startY: e.clientY, originX: pan.x, originY: pan.y });
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragging) {
      const dx = e.clientX - dragging.startX;
      const dy = e.clientY - dragging.startY;
      setPan({
        x: Math.max(-280, Math.min(280, dragging.originX + dx)),
        y: Math.max(-160, Math.min(160, dragging.originY + dy)),
      });
    }
  };

  const handlePointerUp = () => setDragging(null);

  const handleMouseUpdate = (
    e: React.MouseEvent,
    name: string,
    matched: CountryRecord | undefined,
  ) => {
    const rect = e.currentTarget.closest('.world-map-stage')?.getBoundingClientRect();
    if (!rect) return;
    setHovered({
      name,
      flag: matched?.flag,
      movieCount: matched?.movieCount,
      supported: Boolean(matched),
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  // Small territory pins (e.g., Hong Kong) so they are effortlessly selectable
  const pinCountries = useMemo(() => {
    return countries
      .filter((c) => ['HK', 'DK'].includes(c.isoCode))
      .map((c) => {
        const pt = projection(c.coordinates);
        return pt ? { country: c, x: pt[0], y: pt[1] } : null;
      })
      .filter((x): x is { country: CountryRecord; x: number; y: number } => Boolean(x));
  }, [countries, projection]);

  return (
    <div className="world-map-stage relative w-full rounded-sm bg-[#061514] border border-[#D6AD55]/16 overflow-hidden select-none">
      {/* Subtle ocean latitude graticule glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 72% 58% at 50% 48%, rgba(11, 68, 60, 0.34), rgba(6, 21, 20, 0.92) 78%)',
        }}
      />

      {/* Map zoom controls */}
      <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={handleZoomIn}
          className="w-8 h-8 rounded-sm bg-[#092A27]/90 border border-[#D6AD55]/30 text-[#F5F3EC] hover:border-[#D6AD55] hover:text-[#E8C77E] flex items-center justify-center transition-colors"
          aria-label="Zoom in map"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          className="w-8 h-8 rounded-sm bg-[#092A27]/90 border border-[#D6AD55]/30 text-[#F5F3EC] hover:border-[#D6AD55] hover:text-[#E8C77E] flex items-center justify-center transition-colors"
          aria-label="Zoom out map"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="w-8 h-8 rounded-sm bg-[#092A27]/90 border border-[#D6AD55]/30 text-[#F5F3EC] hover:border-[#D6AD55] hover:text-[#E8C77E] flex items-center justify-center transition-colors"
          aria-label="Reset map view"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Interactive SVG Atlas */}
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className={`relative z-10 w-full h-auto block ${zoom > 1 ? 'cursor-grab active:cursor-grabbing' : ''}`}
        role="img"
        aria-label="Interactive world map of cinema destinations"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          handlePointerUp();
          setHovered(null);
        }}
      >
        <g
          style={{
            transform: `translate(${WIDTH / 2 + pan.x}px, ${HEIGHT / 2 + pan.y}px) scale(${zoom}) translate(${-WIDTH / 2}px, ${-HEIGHT / 2}px)`,
            transition: dragging ? 'none' : 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {features.map((feat, idx) => {
            const numId = String(feat.id ?? '').padStart(3, '0');
            const matched = byNumericId.get(numId);
            const isSelected = Boolean(matched && selectedCountry?.id === matched.id);
            const d = pathGen(feat as unknown as GeoPermissibleObjects) || '';
            const label = matched?.name || feat.properties?.name || 'Region';

            if (!matched) {
              return (
                <path
                  key={`${numId}-${idx}`}
                  d={d}
                  fill="#0A2523"
                  stroke="#133D38"
                  strokeWidth={0.55}
                  className="transition-colors duration-200 hover:fill-[#0F322F]"
                  onMouseMove={(e) => handleMouseUpdate(e, label, undefined)}
                  onMouseLeave={() => setHovered(null)}
                />
              );
            }

            return (
              <path
                key={matched.id}
                d={d}
                fill={isSelected ? '#D6AD55' : '#11544C'}
                stroke={isSelected ? '#F5F3EC' : '#D6AD55'}
                strokeWidth={isSelected ? 1.15 : 0.65}
                strokeOpacity={isSelected ? 0.95 : 0.45}
                role="button"
                tabIndex={0}
                aria-label={`${matched.name}, ${matched.movieCount ?? 0} curated films. Select to explore.`}
                aria-pressed={isSelected}
                className="cursor-pointer transition-all duration-200 hover:fill-[#C9A04A] focus:outline-none focus:fill-[#E8C77E]"
                onClick={() => onSelectCountry(matched)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectCountry(matched);
                  }
                }}
                onMouseMove={(e) => handleMouseUpdate(e, matched.name, matched)}
                onMouseLeave={() => setHovered(null)}
              />
            );
          })}

          {/* Precision pins for compact cinema capitals (e.g. Hong Kong, Denmark) */}
          {pinCountries.map(({ country, x, y }) => {
            const isSelected = selectedCountry?.id === country.id;
            return (
              <g
                key={`pin-${country.id}`}
                transform={`translate(${x}, ${y})`}
                role="button"
                tabIndex={0}
                aria-label={`${country.name}, ${country.movieCount ?? 0} curated films`}
                className="cursor-pointer focus:outline-none"
                onClick={() => onSelectCountry(country)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectCountry(country);
                  }
                }}
                onMouseMove={(e) => handleMouseUpdate(e, country.name, country)}
                onMouseLeave={() => setHovered(null)}
              >
                <circle r={isSelected ? 8 : 6} fill={isSelected ? '#D6AD55' : '#092A27'} stroke="#E8C77E" strokeWidth={1.3} />
                <circle r={isSelected ? 3 : 2.3} fill={isSelected ? '#071A19' : '#E8C77E'} />
              </g>
            );
          })}
        </g>
      </svg>

      {/* Subtle Map Legend */}
      <div className="absolute bottom-3 left-4 z-20 flex items-center gap-4 text-[11px] text-[#A7B2AE] bg-[#071A19]/80 backdrop-blur-sm px-3 py-1.5 rounded-sm border border-[#F5F3EC]/8">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#11544C] border border-[#D6AD55]/60 inline-block" />
          Curated Cinema
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#D6AD55] inline-block" />
          Selected
        </span>
      </div>

      {/* Hover Tooltip */}
      {hovered && (
        <div
          className="pointer-events-none absolute z-30 px-3 py-2 rounded-sm bg-[#071A19]/95 border border-[#D6AD55]/50 shadow-xl backdrop-blur-md text-xs whitespace-nowrap"
          style={{
            left: Math.min(Math.max(12, hovered.x + 14), 680),
            top: Math.max(12, hovered.y - 44),
          }}
        >
          <p className="font-semibold text-[#F5F3EC] flex items-center gap-1.5">
            {hovered.flag && <span aria-hidden="true">{hovered.flag}</span>}
            <span>{hovered.name}</span>
          </p>
          <p className="text-[11px] text-[#A7B2AE] mt-0.5 tabular-nums">
            {hovered.supported
              ? `${hovered.movieCount ?? 0} eligible films · Click to explore`
              : 'Expanding soon'}
          </p>
        </div>
      )}
    </div>
  );
}
