export interface Company {
  id: string;
  name: string;
  description: string;
  industry: string;
  stage: string;
  location: string;
  foundedYear: number;
  website: string;
  signals: string[];
  lastFunding?: string;
  // Enriched fields
  techStack?: string[];
  hiringTrends?: string;
  founderInsights?: string;
  competitors?: string[];
  vercelSignal?: string;
  timeline?: { date: string; event: string }[];
  // New spec fields
  enrichedSummary?: string;
  whatTheyDo?: string[];
  keywords?: string[];
  derivedSignals?: { signal: string; description: string }[];
  enrichmentSources?: { url: string; timestamp: string }[];
}

export async function searchCompanies(query: string): Promise<Company[]> {
  const response = await fetch("/api/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  if (!response.ok) throw new Error("Search failed");
  return response.json();
}

export async function getMockCompanies(): Promise<Company[]> {
  const mockData = await import('../data/mockCompanies.json');
  return mockData.default as Company[];
}

export async function enrichCompany(company: Company): Promise<Partial<Company>> {
  const response = await fetch("/api/enrich", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ company }),
  });
  if (!response.ok) throw new Error("Enrichment failed");
  return response.json();
}

export async function getCompanyDeepDive(companyName: string): Promise<string> {
  const response = await fetch("/api/deep-dive", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ companyName }),
  });
  if (!response.ok) throw new Error("Deep dive failed");
  const data = await response.json();
  return data.text;
}

