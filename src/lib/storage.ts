import { Company } from "../services/geminiService";

export interface List {
  id: string;
  name: string;
  companyIds: string[];
  createdAt: string;
}

export interface SavedSearch {
  id: string;
  query: string;
  filters: any;
  createdAt: string;
}

const LISTS_KEY = 'signal_discovery_lists';
const SEARCHES_KEY = 'signal_discovery_searches';
const NOTES_KEY = 'signal_discovery_notes';

export const storage = {
  getLists: (): List[] => JSON.parse(localStorage.getItem(LISTS_KEY) || '[]'),
  saveLists: (lists: List[]) => localStorage.setItem(LISTS_KEY, JSON.stringify(lists)),
  
  getSearches: (): SavedSearch[] => JSON.parse(localStorage.getItem(SEARCHES_KEY) || '[]'),
  saveSearches: (searches: SavedSearch[]) => localStorage.setItem(SEARCHES_KEY, JSON.stringify(searches)),
  
  getNotes: (): Record<string, string> => JSON.parse(localStorage.getItem(NOTES_KEY) || '{}'),
  saveNotes: (notes: Record<string, string>) => localStorage.setItem(NOTES_KEY, JSON.stringify(notes)),
};
