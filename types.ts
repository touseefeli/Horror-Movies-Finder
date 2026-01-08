import { Type } from "@google/genai";

export interface Movie {
  title: string;
  year: number;
  director: string;
  imdbRating: string; // Keep as string to handle ranges or "N/A" if needed, though we aim for numbers
  plot: string;
  subgenre: string;
  cast: string[];
  reason: string; // Why the AI recommended it
  posterUrl?: string; // URL to the movie poster
}

export enum HorrorSubgenre {
  ALL = "All",
  SLASHER = "Slasher",
  SUPERNATURAL = "Supernatural",
  PSYCHOLOGICAL = "Psychological",
  BODY_HORROR = "Body Horror",
  FOUND_FOOTAGE = "Found Footage",
  ZOMBIE = "Zombie",
  MONSTER = "Monster",
  COMEDY_HORROR = "Comedy Horror"
}

export interface SearchState {
  query: string;
  genre: HorrorSubgenre;
  isLoading: boolean;
  error: string | null;
  results: Movie[];
}

export interface LiveData {
  imdbRating: string;
  voteCount: string;
  consensus: string;
  streamingPlatforms: string[];
  sources: { title: string; uri: string }[];
}