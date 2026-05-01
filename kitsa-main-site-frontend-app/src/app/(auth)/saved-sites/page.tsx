"use client";
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen, MapPin, Heart, ChevronLeft, ChevronRight } from "lucide-react";

import { useAuth } from "@/components/contexts/AuthContext";
import MainCard from "@/components/ui/MainCard";
import PageHeader from "@/components/ui/PageHeader";
import { LeftDrawer } from "@/components/ui/table/Table";
import FilterChips from "@/components/ui/table/FilterChips";
import ChipItems from "@/components/ui/ChipItems";
import Spin from "@/components/ui/Spin";
import { showSuccessToast } from "@/components/ui/Toast";
import { FilterField } from "@/types";
import { getSavedSites, updateSavedSite } from "@/app/api/user/saved-sites";
import { SavedSiteRecord } from "@/types/sites/saved-site";

const PAGE_SIZE = 20;

const defaultFilters: FilterField[] = [
  {
    key: "condition",
    label: "Condition",
    chipLabel: "Condition",
    placeholder: "Search conditions",
    type: "text",
    value: "",
  },
  {
    key: "sponsor",
    label: "Sponsor",
    chipLabel: "Sponsor",
    placeholder: "Search sponsors",
    type: "text",
    value: "",
  },
  {
    key: "facility_name",
    label: "Facility Name",
    chipLabel: "Facility Name",
    placeholder: "Search facility name",
    type: "text",
    value: "",
  },
  {
    key: "nct_id",
    label: "NCT ID",
    chipLabel: "NCT ID",
    placeholder: "Search NCT ID",
    type: "text",
    value: "",
  },
];

const FILTERS_STORAGE_KEY = "saved-sites-table-filters";

export default function SavedSitesPage() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();

  const [drawerOpen, setDrawerOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  const [filters, setFilters] = useState<FilterField[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {}
      }
    }
    return defaultFilters;
  });

  const [data, setData] = useState<SavedSiteRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [loadingRowId, setLoadingRowId] = useState<number | null>(null);
  const [pagination, setPagination] = useState({ page: 1, total: 0 });
  const listRef = useRef<HTMLDivElement | null>(null);

  const totalPages = Math.ceil(pagination.total / PAGE_SIZE);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await fetchSavedSites(false, 1);
      setLoading(false);
      setIsInitialLoad(false);
    };
    init();
  }, []);

  useEffect(() => {
    if (isInitialLoad) return;
    if (loading) return;
    const fetch = async () => {
      setLoading(true);
      await fetchSavedSites(false, pagination.page);
      setLoading(false);
    };
    fetch();
  }, [pagination.page]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [pagination.page]);

  const fetchSavedSites = async (isReset: boolean, page: number) => {
    try {
      const f = isReset ? defaultFilters : filters;
      const payload = {
        conditions: f.find((x) => x.key === "condition")?.value || undefined,
        sponsors: f.find((x) => x.key === "sponsor")?.value || undefined,
        facility_name: f.find((x) => x.key === "facility_name")?.value || undefined,
        nct_id: f.find((x) => x.key === "nct_id")?.value || undefined,
      };

      const res = await getSavedSites({
        page: page - 1,
        limit: PAGE_SIZE,
        ...Object.fromEntries(
          Object.entries(payload).filter(([, v]) => v !== undefined && v !== "")
        ),
      });

      const savedSites: SavedSiteRecord[] = res.data.saved_sites;
      setData(savedSites);
      setPagination((p) => ({ ...p, total: res.data.pagination?.total_items || 0 }));

      // Update local favorites cache
      try {
        const cached = localStorage.getItem("client-favorites-cache") || "{}";
        const favorites = JSON.parse(cached);
        savedSites.forEach((item) => {
          if (item.site?.id) favorites[String(item.site.id)] = true;
        });
        localStorage.setItem("client-favorites-cache", JSON.stringify(favorites));
      } catch {}
    } catch (err: any) {
      console.error(err?.message || "Failed to fetch saved sites.");
    }
  };

  const toggleFavorite = async (record: SavedSiteRecord) => {
    if (!isAuthenticated || !user) return;
    setLoadingRowId(record.id);
    try {
      try {
        const cached = localStorage.getItem("client-favorites-cache") || "{}";
        const favorites = JSON.parse(cached);
        favorites[String(record.site.id)] = false;
        localStorage.setItem("client-favorites-cache", JSON.stringify(favorites));
      } catch {}

      await updateSavedSite({ user_id: Number(user.id), site_id: Number(record.site.id) });
      setData((prev) => prev.filter((r) => r.id !== record.id));
      setPagination((p) => ({ ...p, total: Math.max(0, p.total - 1) }));
      showSuccessToast("Site removed from saved sites");
    } catch {
      console.error("Failed to remove site from saved sites");
    } finally {
      setLoadingRowId(null);
    }
  };

  const handleFilterChange = (newFilters: FilterField[]) => {
    setFilters(newFilters);
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(newFilters));
    }
  };

  const handleApplyFilters = async () => {
    setLoading(true);
    await fetchSavedSites(false, 1);
    setPagination((p) => ({ ...p, page: 1 }));
    setLoading(false);
  };

  const handleResetFilters = async () => {
    setFilters(defaultFilters);
    if (typeof window !== "undefined") localStorage.removeItem(FILTERS_STORAGE_KEY);
    setLoading(true);
    await fetchSavedSites(true, 1);
    setPagination((p) => ({ ...p, page: 1 }));
    setLoading(false);
  };

  const handleRemoveFilter = (key: string) => {
    setFilters((prev) =>
      prev.map((f) =>
        f.key === key
          ? { ...f, value: f.type === "checkbox" || f.type === "autocomplete" ? [] : "" }
          : f
      )
    );
  };

  const activeFilterCount = filters.filter(
    (f) => f.value !== "" && f.value !== undefined && f.value !== null &&
      !(Array.isArray(f.value) && f.value.length === 0)
  ).length;

  const formatAddress = (record: SavedSiteRecord) =>
    [record.site.location.city, record.site.location.state, record.site.location.zip]
      .filter(Boolean)
      .join(", ");

  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto flex flex-col">
      <PageHeader label="My Sites" title="Saved Sites" />

      <MainCard className="relative flex-1 flex flex-col min-h-0 overflow-hidden" border>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-border/60">
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-input bg-background px-3 text-xs font-medium transition-colors hover:bg-accent"
          >
            {drawerOpen ? <PanelLeftClose className="h-3.5 w-3.5" /> : <PanelLeftOpen className="h-3.5 w-3.5" />}
            Filters
            {activeFilterCount > 0 && (
              <span className="ml-0.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                {activeFilterCount}
              </span>
            )}
          </button>

          <FilterChips
            filters={filters}
            onApply={handleApplyFilters}
            onReset={handleResetFilters}
            onRemoveFilter={handleRemoveFilter}
          />
        </div>

        {/* Drawer + content row */}
        <div className={`flex flex-1 min-h-0 ${drawerOpen ? "gap-4" : ""} p-4`}>

          {/* Filter sidebar */}
          {!isMobile && (
            <LeftDrawer
              loading={loading}
              open={drawerOpen}
              filters={filters}
              onChange={handleFilterChange}
              onApply={handleApplyFilters}
              onReset={handleResetFilters}
              filteredCount={pagination.total}
            />
          )}

          {/* Cards column */}
          <div className="flex-1 flex flex-col min-h-0 gap-3">

            {/* Showing bar */}
            <div className="flex-shrink-0 bg-card border border-border/60 rounded-xl px-4 py-3 flex items-center gap-2.5">
              <span className="text-[13px] text-muted-foreground/80 hidden sm:inline">Showing</span>
              <span className="font-display font-semibold text-foreground text-base tabular-nums tracking-tight">
                {pagination.total > 100000 ? "100,000+" : pagination.total.toLocaleString()}
              </span>
              <span className="text-[13px] text-muted-foreground/80">saved sites</span>
            </div>

            {/* Scrollable cards */}
            <div
              ref={listRef}
              className="flex-1 overflow-y-auto min-h-0"
            >
              {loading && isInitialLoad ? (
                <div className="flex items-center justify-center py-16">
                  <Spin size="medium" color="#1677ff" />
                </div>
              ) : data.length === 0 && !loading ? (
                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground text-sm gap-2">
                  <Heart className="h-8 w-8 text-muted-foreground/30" />
                  <p>No saved sites yet.</p>
                </div>
              ) : (
                <div
                  className={`space-y-2 relative transition-opacity duration-150 ${
                    loading ? "opacity-40 pointer-events-none" : "opacity-100"
                  }`}
                >
                  {loading && !isInitialLoad && (
                    <div className="absolute inset-0 flex items-center justify-center z-10">
                      <Spin size="medium" color="#1677ff" />
                    </div>
                  )}
                  {data.map((record) => {
                    const stats = record.site.statistics;
                    const activeCnt = (stats as any).active_trials_count ?? stats.total_trials_count ?? 0;
                    return (
                      <a
                        key={record.id}
                        href={`/s/${record.site.profile_id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          router.push(`/s/${record.site.profile_id}`);
                        }}
                        className="block group"
                      >
                        <div className="bg-card border border-border/60 rounded-xl px-4 py-3.5 sm:px-5 sm:py-4 hover:shadow-md hover:border-primary/40 transition-all duration-200">
                          <div className="flex items-start sm:items-center gap-3 sm:gap-5">

                            {/* Name + Location */}
                            <div className="flex-1 min-w-0">
                              <h3 className="font-display font-semibold text-[14px] text-foreground group-hover:text-primary transition-colors line-clamp-2 sm:truncate tracking-tight leading-snug">
                                {record.site.name || record.site.profile_id}
                              </h3>
                              <div className="flex items-center gap-1 text-[11px] text-muted-foreground/80 mt-1">
                                <MapPin className="h-3 w-3 flex-shrink-0 text-primary/60" />
                                <span className="truncate">{formatAddress(record)}</span>
                              </div>
                              {/* Mobile stats */}
                              <div className="flex items-center gap-3 mt-2 sm:hidden text-xs">
                                <div className="flex items-center gap-1">
                                  <span className="font-display font-semibold text-primary">{activeCnt}</span>
                                  <span className="text-muted-foreground">Active</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <span className="font-display font-semibold text-foreground">{stats.recruiting_trials_count ?? 0}</span>
                                  <span className="text-muted-foreground">Recruiting</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <span className="font-display font-semibold text-foreground">{stats.unique_sponsors_count ?? 0}</span>
                                  <span className="text-muted-foreground">Sponsors</span>
                                </div>
                              </div>
                              {/* Mobile chips */}
                              <div className="flex flex-wrap items-center gap-1 mt-1.5 sm:hidden">
                                {stats.conditions && stats.conditions.length > 0 && (
                                  <ChipItems
                                    items={stats.conditions}
                                    size="small"
                                    color="neutral"
                                    preset="conditionPill"
                                    maxVisible={2}
                                  />
                                )}
                              </div>
                            </div>

                            {/* Stats — desktop */}
                            <div className="hidden sm:flex items-center w-[260px] flex-shrink-0">
                              <div className="flex-1 text-center">
                                <p className="font-display font-semibold text-[15px] tabular-nums tracking-tight leading-none text-primary">{activeCnt}</p>
                                <p className="text-[10px] uppercase tracking-wider text-muted-foreground/70 font-medium mt-1">Active</p>
                              </div>
                              <div className="flex-1 text-center">
                                <p className="font-display font-semibold text-[15px] tabular-nums tracking-tight leading-none text-foreground">{stats.recruiting_trials_count ?? 0}</p>
                                <p className="text-[10px] uppercase tracking-wider text-muted-foreground/70 font-medium mt-1">Recruiting</p>
                              </div>
                              <div className="flex-1 text-center">
                                <p className="font-display font-semibold text-[15px] tabular-nums tracking-tight leading-none text-foreground">{stats.unique_sponsors_count ?? 0}</p>
                                <p className="text-[10px] uppercase tracking-wider text-muted-foreground/70 font-medium mt-1">Sponsors</p>
                              </div>
                            </div>

                            {/* Chips — desktop */}
                            <div className="hidden lg:flex flex-col gap-1.5 w-[320px] flex-shrink-0">
                              {stats.sponsors && stats.sponsors.length > 0 && (
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <ChipItems
                                    items={stats.sponsors}
                                    size="small"
                                    chipColor="sponsor"
                                    preset="sponsorPill"
                                    maxVisible={2}
                                  />
                                </div>
                              )}
                              {stats.conditions && stats.conditions.length > 0 && (
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <ChipItems
                                    items={stats.conditions}
                                    size="small"
                                    color="neutral"
                                    preset="conditionPill"
                                    maxVisible={2}
                                  />
                                </div>
                              )}
                            </div>

                            {/* Right icons */}
                            <div className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  e.preventDefault();
                                  toggleFavorite(record);
                                }}
                                className="p-2 hover:bg-secondary rounded-full transition-colors"
                                aria-label="Remove from saved sites"
                              >
                                {loadingRowId === record.id ? (
                                  <Spin size="small" />
                                ) : (
                                  <Heart className="h-3.5 w-3.5 fill-primary text-primary transition-all" />
                                )}
                              </button>
                              <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                            </div>

                          </div>
                        </div>
                      </a>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Pagination */}
            {pagination.total > 0 && (
              <div className="flex-shrink-0">
                <div className="bg-card border border-border/60 rounded-xl px-4 py-2 flex justify-center">
                  <nav className="flex items-center gap-1">
                    <button
                      onClick={() => setPagination((p) => ({ ...p, page: Math.max(1, p.page - 1) }))}
                      disabled={pagination.page === 1 || loading}
                      className="h-9 w-9 rounded-md flex items-center justify-center text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-40 disabled:pointer-events-none transition-colors"
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    {Array.from({ length: Math.min(5, Math.max(1, totalPages)) }, (_, i) => {
                      let pageNum: number;
                      if (totalPages <= 5) pageNum = i + 1;
                      else if (pagination.page <= 3) pageNum = i + 1;
                      else if (pagination.page >= totalPages - 2) pageNum = totalPages - 4 + i;
                      else pageNum = pagination.page - 2 + i;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setPagination((p) => ({ ...p, page: pageNum }))}
                          disabled={loading}
                          aria-current={pagination.page === pageNum ? "page" : undefined}
                          className={`h-9 w-9 rounded-md text-[13px] font-semibold tabular-nums transition-colors disabled:opacity-50 disabled:pointer-events-none ${
                            pagination.page === pageNum
                              ? "bg-primary/15 text-primary"
                              : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    <button
                      onClick={() => setPagination((p) => ({ ...p, page: Math.min(totalPages, p.page + 1) }))}
                      disabled={pagination.page >= totalPages || loading}
                      className="h-9 w-9 rounded-md flex items-center justify-center text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-40 disabled:pointer-events-none transition-colors"
                      aria-label="Next page"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </nav>
                </div>
              </div>
            )}

          </div>
        </div>

      </MainCard>
    </div>
  );
}
