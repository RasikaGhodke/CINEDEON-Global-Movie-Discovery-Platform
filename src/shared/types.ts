export type DataMode = 'live' | 'curated';

export type PosterMotif =
  | 'horizon'
  | 'lantern'
  | 'coastal'
  | 'arch'
  | 'noir'
  | 'prism'
  | 'reel'
  | 'summit';

export type AccessType = 'subscription' | 'rent' | 'buy' | 'free';

export interface StreamingOption {
  providerId: string;
  providerName: string;
  region: string;
  accessType: AccessType;
  viewingUrl: string;
  lastChecked: string;
  logoPath?: string;
}

export interface CastMember {
  name: string;
  role: string;
}

export interface CountryRecord {
  id: string;
  slug: string;
  name: string;
  isoCode: string; // ISO 3166-1 alpha-2
  numericId: string; // ISO 3166-1 numeric (3-digit string for world-atlas topojson)
  flag: string;
  region: 'Asia' | 'Europe' | 'Americas' | 'Middle East' | 'Oceania' | 'Africa';
  tagline: string;
  cinemaIntro: string;
  bannerImage: string;
  coordinates: [number, number]; // [lon, lat] for subtle map markers / focus
  featured?: boolean;
  movieCount?: number;
  availableLanguages?: string[];
  topGenres?: string[];
}

export interface MovieRecord {
  id: string;
  externalId: string;
  slug: string;
  title: string;
  originalTitle: string;
  releaseYear: number;
  synopsis: string;
  extendedSynopsis?: string;
  posterUrl?: string | null;
  backdropUrl?: string | null;
  posterMotif: PosterMotif;
  posterTone: 'emerald' | 'amber' | 'crimson' | 'slate' | 'teal' | 'bronze';
  rating: number | null;
  ratingSource: string;
  voteCount: number;
  popularity: number;
  runtimeMinutes: number | null;
  productionCountries: string[]; // ISO2 codes — distinct from originalLanguage
  originalLanguage: string; // Language name
  originalLanguageCode: string; // ISO 639-1
  spokenLanguages: string[];
  genres: string[];
  director: string;
  cast: CastMember[];
  trailerUrl?: string | null;
  availability: StreamingOption[];
  availabilityCheckedAt?: string | null;
  dataSource: DataMode;
  featured?: boolean;
}

export interface AppConfig {
  minRating: number;
  minVoteCount: number;
  defaultLanguage: string;
  dataMode: DataMode;
  hasTmdbKey: boolean;
  ratingProviderLabel: string;
  streamingNotice: string;
}

export interface MovieListResponse {
  movies: MovieRecord[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  availableLanguages: string[];
  availableGenres: string[];
  dataMode: DataMode;
  config: AppConfig;
}

export interface CountryDetailResponse {
  country: CountryRecord;
  movieCount: number;
  availableLanguages: { name: string; code: string; count: number }[];
  topGenres: string[];
  movies: MovieRecord[];
  totalMatching: number;
  dataMode: DataMode;
  config: AppConfig;
}

export interface SpinRequest {
  country?: string; // slug or isoCode or 'all'
  language?: string; // language name or 'all'
  genre?: string; // genre or 'all'
  minRating?: number;
  minVotes?: number;
  excludeIds?: string[];
}

export interface SpinResponse {
  movie: MovieRecord | null;
  poolSize: number;
  resetOccurred: boolean;
  wheelCandidates: { id: string; title: string; releaseYear: number; rating: number | null }[];
  message?: string;
  dataMode: DataMode;
}

export interface SearchResponse {
  query: string;
  movies: MovieRecord[];
  countries: CountryRecord[];
  languages: { name: string; count: number; sampleCountries: string[] }[];
  dataMode: DataMode;
}

export interface LanguageSummary {
  name: string;
  code: string;
  movieCount: number;
  countries: string[];
  topRating: number | null;
  sampleTitles: string[];
}

export interface AdminStats {
  totalCountries: number;
  totalMovies: number;
  totalLanguages: number;
  averageRating: number;
  dataMode: DataMode;
  hasTmdbKey: boolean;
  cacheEntries: number;
  contactSubmissions: number;
  config: AppConfig;
}
