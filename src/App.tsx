import React, { useState, useEffect, useMemo } from 'react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  NavLink, 
  useNavigate, 
  useParams,
  useLocation
} from 'react-router-dom';
import { 
  Search, 
  Filter, 
  TrendingUp, 
  Globe, 
  MapPin, 
  Calendar, 
  ArrowRight, 
  ChevronRight,
  LayoutDashboard,
  Zap,
  Star,
  Clock,
  ExternalLink,
  X,
  Loader2,
  Share,
  Download,
  Plus,
  CheckCircle2,
  MoreHorizontal,
  List as ListIcon,
  Save,
  Trash2,
  ChevronDown,
  ChevronUp,
  ArrowUpDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { searchCompanies, getCompanyDeepDive, getMockCompanies, enrichCompany, type Company } from './services/geminiService';
import { cn } from './lib/utils';
import { storage, List, SavedSearch } from './lib/storage';

// --- Components ---

function AnimatedIcon({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      whileHover={{ scale: 1.2, rotate: 5 }}
      whileTap={{ scale: 0.9 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      className="flex items-center justify-center"
    >
      {children}
    </motion.div>
  );
}

function SidebarItem({ icon, label, to, count }: { icon?: React.ReactNode, label: string, to: string, count?: number }) {
  return (
    <NavLink 
      to={to}
      className={({ isActive }) => cn(
        "w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors",
        isActive ? "bg-white shadow-sm border border-[#eaeaea] border-l-2 border-l-[#D4AF37]" : "text-[#666] hover:text-[#707173]"
      )}
    >
      {({ isActive }) => (
        <>
          <div className={cn("flex items-center gap-3", isActive && "shiny-text")}>
            {icon && <AnimatedIcon>{icon}</AnimatedIcon>}
            {label}
          </div>
          {count !== undefined && count > 0 && (
            <span className="text-[10px] font-bold bg-[#707173] text-white px-1.5 py-0.5 rounded-full">
              {count}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

function StatCard({ label, value }: { label: string, value: string }) {
  return (
    <div className="p-5 bg-white border border-[#eaeaea] rounded-xl shadow-sm border-l-2 border-l-[#D4AF37]">
      <div className="text-[10px] font-bold text-[#888] uppercase tracking-widest mb-2">{label}</div>
      <div className="font-bold text-sm shiny-text">{value}</div>
    </div>
  );
}

// --- Pages ---

function CompaniesPage() {
  const [query, setQuery] = useState('');
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [sortConfig, setSortConfig] = useState<{ key: keyof Company, direction: 'asc' | 'desc' } | null>(null);
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery) return;
    setLoading(true);
    try {
      const results = await searchCompanies(searchQuery);
      setCompanies(results);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query) {
      navigate(`/companies?q=${encodeURIComponent(query)}`);
    }
  };

  const saveSearch = () => {
    if (!query) return;
    const searches = storage.getSearches();
    const newSearch: SavedSearch = {
      id: Math.random().toString(36).substr(2, 9),
      query,
      filters: {},
      createdAt: new Date().toISOString()
    };
    storage.saveSearches([newSearch, ...searches]);
    alert('Search saved!');
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q');
    if (q) {
      setQuery(q);
      handleSearch(q);
    } else {
      const init = async () => {
        setLoading(true);
        const mock = await getMockCompanies();
        setCompanies(mock);
        setLoading(false);
      };
      init();
    }
  }, [location.search]);

  const sortedCompanies = useMemo(() => {
    if (!sortConfig) return companies;
    return [...companies].sort((a, b) => {
      if (a[sortConfig.key]! < b[sortConfig.key]!) return sortConfig.direction === 'asc' ? -1 : 1;
      if (a[sortConfig.key]! > b[sortConfig.key]!) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [companies, sortConfig]);

  const paginatedCompanies = sortedCompanies.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const requestSort = (key: keyof Company) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">Companies</h1>
          <p className="text-[#666] text-sm">Search and discover breakout startups.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={saveSearch} className="vercel-button vercel-button-secondary">
            <AnimatedIcon><Save size={14} /></AnimatedIcon>
            Save Search
          </button>
        </div>
      </div>

      <div className="mb-6">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#888]" size={18} />
          <input 
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by industry, stage, or keywords..."
            className="w-full pl-12 pr-4 py-3 bg-white border border-[#eaeaea] focus:border-black rounded-lg text-sm transition-all outline-none shadow-sm"
          />
        </form>
      </div>

      <div className="bg-white border border-[#eaeaea] rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#fafafa] border-b border-[#eaeaea]">
              <th className="px-6 py-3 text-[11px] font-bold text-[#888] uppercase tracking-widest cursor-pointer hover:text-[#707173]" onClick={() => requestSort('name')}>
                <div className="flex items-center gap-2">Company <AnimatedIcon><ArrowUpDown size={12} /></AnimatedIcon></div>
              </th>
              <th className="px-6 py-3 text-[11px] font-bold text-[#888] uppercase tracking-widest cursor-pointer hover:text-[#707173]" onClick={() => requestSort('industry')}>
                <div className="flex items-center gap-2">Industry <AnimatedIcon><ArrowUpDown size={12} /></AnimatedIcon></div>
              </th>
              <th className="px-6 py-3 text-[11px] font-bold text-[#888] uppercase tracking-widest cursor-pointer hover:text-[#707173]" onClick={() => requestSort('stage')}>
                <div className="flex items-center gap-2">Stage <AnimatedIcon><ArrowUpDown size={12} /></AnimatedIcon></div>
              </th>
              <th className="px-6 py-3 text-[11px] font-bold text-[#888] uppercase tracking-widest">Location</th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-6 py-20 text-center">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                  <span className="text-sm text-[#666]">Loading companies...</span>
                </td>
              </tr>
            ) : paginatedCompanies.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-20 text-center text-[#666]">No companies found.</td>
              </tr>
            ) : paginatedCompanies.map((company) => (
              <tr 
                key={company.id} 
                onClick={() => navigate(`/companies/${company.id}`, { state: { company } })}
                className="border-b border-[#eaeaea] last:border-0 hover:bg-[#fafafa] transition-colors cursor-pointer group"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-[#707173] text-white flex items-center justify-center font-bold text-sm shadow-inner">
                      {company.name[0]}
                    </div>
                    <span className="font-semibold text-sm shiny-text">{company.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-[#444]">{company.industry}</td>
                <td className="px-6 py-4">
                  <span className="vercel-badge vercel-badge-gold">{company.stage}</span>
                </td>
                <td className="px-6 py-4 text-sm text-[#666]">{company.location}</td>
                <td className="px-6 py-4 text-right">
                  <AnimatedIcon><ChevronRight size={18} className="inline text-[#eaeaea] group-hover:text-[#707173]" /></AnimatedIcon>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        <div className="px-6 py-3 bg-[#fafafa] border-t border-[#eaeaea] flex items-center justify-between">
          <span className="text-xs text-[#666]">Showing {paginatedCompanies.length} of {companies.length}</span>
          <div className="flex items-center gap-2">
            <button 
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="vercel-button vercel-button-secondary h-8 px-3 text-xs disabled:opacity-50"
            >
              Previous
            </button>
            <button 
              disabled={page * itemsPerPage >= companies.length}
              onClick={() => setPage(p => p + 1)}
              className="vercel-button vercel-button-secondary h-8 px-3 text-xs disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CompanyDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [company, setCompany] = useState<Company | null>(location.state?.company || null);
  const [loading, setLoading] = useState(!company);
  const [enriching, setEnriching] = useState(false);
  const [deepDive, setDeepDive] = useState<string | null>(null);
  const [loadingDeepDive, setLoadingDeepDive] = useState(false);
  const [note, setNote] = useState('');
  const [lists, setLists] = useState<List[]>(storage.getLists());
  const [showListMenu, setShowListMenu] = useState(false);

  useEffect(() => {
    if (!company && id) {
      const fetch = async () => {
        const mock = await getMockCompanies();
        const found = mock.find(c => c.id === id);
        setCompany(found || null);
        setLoading(false);
      };
      fetch();
    }
  }, [id, company]);

  useEffect(() => {
    if (company) {
      const notes = storage.getNotes();
      setNote(notes[company.id] || '');
      
      const fetchDive = async () => {
        setLoadingDeepDive(true);
        const dive = await getCompanyDeepDive(company.name);
        setDeepDive(dive);
        setLoadingDeepDive(false);
      };
      fetchDive();
    }
  }, [company]);

  const handleEnrich = async () => {
    if (!company) return;
    setEnriching(true);
    const enriched = await enrichCompany(company);
    setCompany({ ...company, ...enriched });
    setEnriching(false);
  };

  const saveNote = () => {
    if (!company) return;
    const notes = storage.getNotes();
    storage.saveNotes({ ...notes, [company.id]: note });
    alert('Note saved!');
  };

  const addToList = (listId: string) => {
    const updatedLists = lists.map(l => {
      if (l.id === listId && !l.companyIds.includes(company!.id)) {
        return { ...l, companyIds: [...l.companyIds, company!.id] };
      }
      return l;
    });
    setLists(updatedLists);
    storage.saveLists(updatedLists);
    setShowListMenu(false);
    alert('Added to list!');
  };

  if (loading) return <div className="p-20 text-center"><Loader2 className="animate-spin mx-auto" /></div>;
  if (!company) return <div className="p-20 text-center">Company not found.</div>;

  return (
    <div className="max-w-5xl mx-auto pb-20">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-[#666] hover:text-[#707173] mb-8">
        <AnimatedIcon><ArrowRight size={14} className="rotate-180" /></AnimatedIcon> Back to Search
      </button>

      <div className="flex items-start justify-between mb-10">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-[#707173] text-white flex items-center justify-center text-3xl font-bold shadow-lg border border-white/20">
            {company.name[0]}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-4xl font-bold tracking-tight shiny-text">{company.name}</h1>
              <span className="vercel-badge vercel-badge-gold">{company.stage}</span>
            </div>
            <div className="flex items-center gap-4 mt-3">
              <a href={company.website} target="_blank" rel="noreferrer" className="text-sm text-[#666] hover:text-[#707173] flex items-center gap-1.5 font-medium">
                <AnimatedIcon><Globe size={14} /></AnimatedIcon> {company.website.replace(/^https?:\/\//, '')} <AnimatedIcon><ExternalLink size={12} /></AnimatedIcon>
              </a>
              <span className="text-[#eaeaea]">|</span>
              <span className="text-sm text-[#666] flex items-center gap-1.5 font-medium">
                <MapPin size={14} /> {company.location}
              </span>
            </div>
          </div>
        </div>
        <div className="relative">
          <button onClick={() => setShowListMenu(!showListMenu)} className="vercel-button vercel-button-primary">
            <AnimatedIcon><Plus size={14} /></AnimatedIcon> Save to List
          </button>
          <AnimatePresence>
            {showListMenu && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute right-0 mt-2 w-48 bg-white border border-[#eaeaea] rounded-lg shadow-xl z-10 p-2"
              >
                {lists.length === 0 ? (
                  <div className="p-2 text-xs text-[#666]">No lists created.</div>
                ) : lists.map(l => (
                  <button 
                    key={l.id} 
                    onClick={() => addToList(l.id)}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-[#fafafa] rounded transition-colors flex items-center justify-between"
                  >
                    {l.name}
                    {l.companyIds.includes(company.id) && <CheckCircle2 size={12} className="text-blue-500" />}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          <section>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-[11px] font-bold text-[#888] uppercase tracking-[0.2em]">Intelligence</h3>
              {!company.enrichedSummary && (
                <button onClick={handleEnrich} disabled={enriching} className="vercel-button vercel-button-gold">
                  {enriching ? <Loader2 size={14} className="animate-spin mr-2" /> : <Zap size={14} className="mr-2" />}
                  {enriching ? 'Enriching...' : 'Enrich Profile'}
                </button>
              )}
            </div>
            
            {company.enrichedSummary ? (
              <div className="space-y-10">
                {/* AI Scrape Summary */}
                <div className="p-8 bg-white border border-[#eaeaea] rounded-xl shadow-sm space-y-6">
                  <div>
                    <div className="text-[10px] font-bold text-[#888] uppercase tracking-widest mb-3">AI Summary</div>
                    <p className="text-sm text-[#707173] leading-relaxed font-medium">{company.enrichedSummary}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <div className="text-[10px] font-bold text-[#888] uppercase tracking-widest mb-3">What they do</div>
                      <ul className="space-y-2">
                        {company.whatTheyDo?.map((bullet, i) => (
                          <li key={i} className="text-sm text-[#444] flex items-start gap-2">
                            <span className="mt-1.5 w-1 h-1 rounded-full bg-[#707173] shrink-0" />
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-[#888] uppercase tracking-widest mb-3">Keywords</div>
                      <div className="flex flex-wrap gap-2">
                        {company.keywords?.map((keyword, i) => (
                          <span key={i} className="px-2 py-0.5 bg-[#fafafa] border border-[#eaeaea] text-[#666] rounded text-[10px] font-medium">
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] font-bold text-[#888] uppercase tracking-widest mb-4">Derived Signals</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {company.derivedSignals?.map((signal, i) => (
                        <div key={i} className="p-4 bg-[#fafafa] border border-[#eaeaea] rounded-lg border-l-4 border-l-[#D4AF37]">
                          <div className="flex items-center gap-2 mb-1">
                            <AnimatedIcon><Zap size={12} className="text-[#D4AF37]" /></AnimatedIcon>
                            <span className="text-xs font-bold text-[#707173]">{signal.signal}</span>
                          </div>
                          <p className="text-[11px] text-[#666]">{signal.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6 border-t border-[#eaeaea]">
                    <div className="text-[10px] font-bold text-[#888] uppercase tracking-widest mb-3">Intelligence Sources</div>
                    <div className="space-y-2">
                      {company.enrichmentSources?.map((source, i) => (
                        <div key={i} className="flex items-center justify-between text-[10px]">
                          <a href={source.url} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline truncate max-w-[70%]">
                            {source.url}
                          </a>
                          <span className="text-[#888] flex items-center gap-1">
                            <Clock size={10} /> {new Date(source.timestamp).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Technical Intelligence */}
                <div className="p-8 bg-white border border-[#eaeaea] rounded-xl shadow-sm space-y-8">
                  <div className="grid grid-cols-2 gap-10">
                    <div>
                      <div className="text-[10px] font-bold text-[#888] uppercase mb-3">Tech Stack</div>
                      <div className="flex flex-wrap gap-2">
                        {company.techStack?.map((tech, i) => (
                          <span key={i} className="px-2.5 py-1 bg-[#fafafa] border border-[#eaeaea] text-[#707173] rounded text-[11px] font-mono">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-[#888] uppercase mb-3">Hiring</div>
                      <p className="text-sm text-[#444] leading-relaxed">{company.hiringTrends}</p>
                    </div>
                  </div>
                  {company.timeline && (
                    <div>
                      <div className="text-[10px] font-bold text-[#888] uppercase mb-4">Signals Timeline</div>
                      <div className="space-y-4 border-l-2 border-[#eaeaea] ml-2 pl-6">
                        {company.timeline.map((item, i) => (
                          <div key={i} className="relative">
                            <div className="absolute -left-[31px] top-1 w-2 h-2 rounded-full bg-[#707173]" />
                            <div className="text-[10px] font-bold text-[#888] mb-1">{item.date}</div>
                            <div className="text-sm text-[#707173] font-medium">{item.event}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-12 border border-dashed border-[#eaeaea] rounded-xl text-center">
                <Zap size={24} className="mx-auto mb-4 text-[#888]" />
                <p className="text-sm text-[#888]">Enrich profile to unlock deep intelligence signals.</p>
              </div>
            )}
          </section>

          <section>
            <h3 className="text-[11px] font-bold text-[#888] uppercase tracking-[0.2em] mb-6">Market Deep Dive</h3>
            {loadingDeepDive ? (
              <div className="p-12 bg-[#fafafa] rounded-xl border border-dashed border-[#eaeaea] text-center">
                <Loader2 className="animate-spin mx-auto mb-2" />
                <span className="text-xs text-[#888]">Synthesizing...</span>
              </div>
            ) : deepDive && (
              <div className="bg-[#fafafa] p-8 rounded-xl border border-[#eaeaea] prose prose-sm max-w-none">
                <Markdown>{deepDive}</Markdown>
              </div>
            )}
          </section>
        </div>

        <div className="space-y-10">
          <section>
            <h3 className="text-[11px] font-bold text-[#888] uppercase tracking-[0.2em] mb-6">Notes</h3>
            <textarea 
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add internal due diligence notes..."
              className="w-full h-48 vercel-input resize-none mb-4"
            />
            <button onClick={saveNote} className="w-full vercel-button vercel-button-primary">Save Note</button>
          </section>

          <section>
            <h3 className="text-[11px] font-bold text-[#888] uppercase tracking-[0.2em] mb-6">Details</h3>
            <div className="space-y-4">
              <StatCard label="Founded" value={company.foundedYear.toString()} />
              <StatCard label="Industry" value={company.industry} />
              <StatCard label="Location" value={company.location} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function ListsPage() {
  const [lists, setLists] = useState<List[]>(storage.getLists());
  const [newListName, setNewListName] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const createList = () => {
    if (!newListName) return;
    const newList: List = {
      id: Math.random().toString(36).substr(2, 9),
      name: newListName,
      companyIds: [],
      createdAt: new Date().toISOString()
    };
    const updated = [newList, ...lists];
    setLists(updated);
    storage.saveLists(updated);
    setNewListName('');
    setShowCreate(false);
  };

  const deleteList = (id: string) => {
    if (!confirm('Delete this list?')) return;
    const updated = lists.filter(l => l.id !== id);
    setLists(updated);
    storage.saveLists(updated);
  };

  const exportList = (list: List) => {
    const data = JSON.stringify(list, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${list.name.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">Lists</h1>
          <p className="text-[#666] text-sm">Organize and manage your company pipelines.</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="vercel-button vercel-button-primary">
          <AnimatedIcon><Plus size={14} /></AnimatedIcon> Create List
        </button>
      </div>

      <AnimatePresence>
        {showCreate && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mb-10 overflow-hidden"
          >
            <div className="p-6 bg-[#fafafa] border border-[#eaeaea] rounded-xl flex items-center gap-4">
              <input 
                type="text" 
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="List name (e.g. AI Series A)"
                className="flex-1 vercel-input"
              />
              <button onClick={createList} className="vercel-button vercel-button-primary">Create</button>
              <button onClick={() => setShowCreate(false)} className="vercel-button vercel-button-ghost">Cancel</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 gap-4">
        {lists.length === 0 ? (
          <div className="p-20 text-center border border-dashed border-[#eaeaea] rounded-xl text-[#666]">
            No lists yet. Create one to start organizing.
          </div>
        ) : lists.map(list => (
          <div key={list.id} className="vercel-card p-6 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg mb-1">{list.name}</h3>
              <div className="flex items-center gap-3 text-sm text-[#666]">
                <span className="flex items-center gap-1"><ListIcon size={14} /> {list.companyIds.length} companies</span>
                <span>•</span>
                <span>Created {new Date(list.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => exportList(list)} className="vercel-button vercel-button-secondary">
                <AnimatedIcon><Download size={14} /></AnimatedIcon> Export
              </button>
              <button onClick={() => deleteList(list.id)} className="vercel-button vercel-button-ghost text-red-500 hover:text-red-600">
                <AnimatedIcon><Trash2 size={16} /></AnimatedIcon>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SavedPage() {
  const [searches, setSearches] = useState<SavedSearch[]>(storage.getSearches());
  const navigate = useNavigate();

  const deleteSearch = (id: string) => {
    const updated = searches.filter(s => s.id !== id);
    setSearches(updated);
    storage.saveSearches(updated);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold tracking-tight mb-1">Saved Searches</h1>
      <p className="text-[#666] text-sm mb-10">Quickly re-run your frequent discovery queries.</p>

      <div className="grid grid-cols-1 gap-4">
        {searches.length === 0 ? (
          <div className="p-20 text-center border border-dashed border-[#eaeaea] rounded-xl text-[#666]">
            No saved searches yet.
          </div>
        ) : searches.map(search => (
          <div key={search.id} className="vercel-card p-6 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h3 className="font-bold text-lg">"{search.query}"</h3>
                <span className="text-xs text-[#888]">{new Date(search.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="text-sm text-[#666]">Saved from global discovery</div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => navigate('/companies', { state: { query: search.query } })}
                className="vercel-button vercel-button-primary"
              >
                Run Search
              </button>
              <button onClick={() => deleteSearch(search.id)} className="vercel-button vercel-button-ghost text-red-500">
                <AnimatedIcon><Trash2 size={16} /></AnimatedIcon>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- App Shell ---

function Layout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const [lists] = useState<List[]>(storage.getLists());

  return (
    <div className="flex h-screen bg-white text-[#707173] overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 border-r border-[#eaeaea] bg-[#fafafa] flex flex-col shrink-0">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8">
            <AnimatedIcon>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-md">
                <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="url(#gold-grad)" />
                <path d="M12 2L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="rgba(0,0,0,0.1)" />
                <defs>
                  <linearGradient id="gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#BF953F" />
                    <stop offset="50%" stopColor="#FCF6BA" />
                    <stop offset="100%" stopColor="#AA771C" />
                  </linearGradient>
                </defs>
              </svg>
            </AnimatedIcon>
            <span className="font-bold text-lg tracking-tight shiny-text">Signal Discovery</span>
          </div>

          <nav className="space-y-1">
            <SidebarItem icon={<LayoutDashboard size={16} />} label="Overview" to="/" />
            <SidebarItem icon={<Search size={16} />} label="Companies" to="/companies" />
            <SidebarItem icon={<ListIcon size={16} />} label="Lists" to="/lists" count={lists.length} />
            <SidebarItem icon={<Save size={16} />} label="Saved" to="/saved" />
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-[#eaeaea]">
          <div className="text-[10px] font-medium text-[#888] uppercase tracking-widest mb-4">Workflows</div>
          <nav className="space-y-1">
            <SidebarItem label="Sourcing" to="/sourcing" />
            <SidebarItem label="Due Diligence" to="/dd" />
            <SidebarItem label="Portfolio" to="/portfolio" />
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 border-b border-[#eaeaea] bg-white flex items-center justify-between px-6 shrink-0 z-10">
          <div className="flex items-center gap-6 flex-1">
            <div className="flex items-center gap-2 text-sm text-[#888]">
              <span>Personal</span>
              <ChevronRight size={14} />
              <span className="font-medium shiny-text">Signal Discovery</span>
            </div>
            
            <div className="relative max-w-md w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#888]" size={14} />
              <input 
                type="text" 
                placeholder="Global search..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const val = (e.target as HTMLInputElement).value;
                    if (val) {
                      navigate(`/companies?q=${encodeURIComponent(val)}`);
                      (e.target as HTMLInputElement).value = '';
                    }
                  }
                }}
                className="w-full pl-9 pr-4 py-1.5 bg-[#fafafa] border border-[#eaeaea] focus:border-[#D4AF37] rounded-md text-xs outline-none transition-all"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="vercel-button vercel-button-secondary">
              <AnimatedIcon><Share size={14} /></AnimatedIcon>
              Share
            </button>
            <div className="w-8 h-8 rounded-full bg-[#707173] border border-[#eaeaea] flex items-center justify-center text-white text-xs font-bold">
              JD
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 bg-[#fafafa]">
          {children}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<CompaniesPage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/companies/:id" element={<CompanyDetailPage />} />
          <Route path="/lists" element={<ListsPage />} />
          <Route path="/saved" element={<SavedPage />} />
          <Route path="*" element={<div className="p-20 text-center">Coming Soon.</div>} />
        </Routes>
      </Layout>
    </Router>
  );
}
