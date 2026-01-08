import { GoogleGenAI, Type } from "@google/genai";
import { Movie, HorrorSubgenre, LiveData } from "../types";
import { MODEL_RECOMMENDATION, MODEL_LIVE_SEARCH } from "../constants";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MOVIE_SCHEMA = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      year: { type: Type.NUMBER },
      director: { type: Type.STRING },
      imdbRating: { type: Type.STRING, description: "e.g. '7.5/10'" },
      plot: { type: Type.STRING },
      subgenre: { type: Type.STRING },
      cast: { type: Type.ARRAY, items: { type: Type.STRING } },
      reason: { type: Type.STRING },
      posterUrl: { type: Type.STRING, description: "A valid HTTPS URL to the movie poster image." },
    },
    required: ["title", "year", "director", "imdbRating", "plot", "subgenre", "cast", "reason", "posterUrl"],
  },
};

/**
 * Fetches structured movie recommendations based on query and genre.
 */
export const getMovieRecommendations = async (
  query: string,
  genre: HorrorSubgenre
): Promise<Movie[]> => {
  try {
    const genreFilter = genre !== HorrorSubgenre.ALL ? `Focus specifically on the '${genre}' sub-genre.` : "";
    const userPrompt = query ? `User query: "${query}".` : "Suggest a mix of highly-rated horror classics and modern hits.";

    const prompt = `
      You are a horror movie expert and curator. 
      ${userPrompt}
      ${genreFilter}
      
      Generate a curated list of 8 horror movies that fit the criteria.
      
      CRITICAL: For each movie, you MUST find a valid, publicly accessible URL for its poster image.
      - Prefer standard sources like Wikimedia Commons, or major movie database static images.
      - Ensure the URL ends in .jpg, .png, or .webp if possible.
      
      Ensure the IMDb rating is accurate.
      Include a short, chilling plot summary.
      Explain 'reason' briefly why this movie matches the request.
    `;

    // Switch to Pro model to leverage better search/knowledge for image URLs
    const response = await ai.models.generateContent({
      model: MODEL_LIVE_SEARCH, 
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: MOVIE_SCHEMA,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as Movie[];
    }
    return [];
  } catch (error) {
    console.error("Error fetching recommendations:", error);
    throw error;
  }
};

/**
 * Fetches personalized recommendations based on liked movies.
 */
export const getPersonalizedRecommendations = async (
  likedMovies: string[],
  watchlist: string[]
): Promise<Movie[]> => {
  try {
    const prompt = `
      The user is asking for horror movie recommendations.
      They have liked the following movies: ${likedMovies.join(", ")}.
      They have these movies in their watchlist: ${watchlist.join(", ")}.

      Based on this taste profile, suggest 8 NEW horror movies they haven't seen yet.
      Analyze the subgenres and themes of their liked movies.
      
      CRITICAL: For each movie, provide a valid public URL for its poster image.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_LIVE_SEARCH,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: MOVIE_SCHEMA,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as Movie[];
    }
    return [];
  } catch (error) {
    console.error("Error fetching personalized recommendations:", error);
    throw error;
  }
};

/**
 * Fetches live data using Google Search grounding and returns structured info.
 */
export const getLiveMovieInfo = async (movieTitle: string, year: number): Promise<LiveData> => {
  try {
    const prompt = `
      Find the latest real-time information for the horror movie "${movieTitle}" released in ${year}" using Google Search.
      
      Extract and summarize the following:
      1. The current real-time IMDb rating (e.g. "6.8/10") and vote count (e.g. "45k votes").
      2. A brief critical consensus or summary of recent reviews.
      3. A list of streaming services where it is currently available to watch (e.g. Netflix, Hulu, Shudder, Amazon Prime Video, Tubi, Peacock, etc.) or rent. If not found, list "Not available on major streaming".

      Output strictly in JSON.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_LIVE_SEARCH,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            imdbRating: { type: Type.STRING },
            voteCount: { type: Type.STRING },
            consensus: { type: Type.STRING },
            streamingPlatforms: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      },
    });

    const text = response.text;
    let data: any = { imdbRating: "N/A", voteCount: "", consensus: "No info found.", streamingPlatforms: [] };
    
    if (text) {
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error("Failed to parse live data JSON", e);
        data.consensus = text; // Fallback to raw text if JSON parsing fails
      }
    }

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    // Extract sources
    const sources = chunks
      .map((chunk) => chunk.web ? { title: chunk.web.title || "Source", uri: chunk.web.uri || "#" } : null)
      .filter((s): s is { title: string; uri: string } => s !== null);

    // Dedup sources
    const uniqueSources = sources.filter((item, index, self) =>
      index === self.findIndex((t) => t.uri === item.uri)
    );

    return { 
      imdbRating: data.imdbRating || "N/A",
      voteCount: data.voteCount || "",
      consensus: data.consensus || "No details available.",
      streamingPlatforms: data.streamingPlatforms || [],
      sources: uniqueSources 
    };
  } catch (error) {
    console.error("Error fetching live info:", error);
    throw error;
  }
};