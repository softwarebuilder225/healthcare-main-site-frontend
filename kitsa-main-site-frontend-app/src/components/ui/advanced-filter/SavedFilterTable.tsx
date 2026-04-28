"use client";
import React, { useState, useEffect } from "react";
import {
  EditOutlined,
  DeleteOutlined,
  PlayCircleOutlined,
} from "@ant-design/icons";

import { VolunteerQueryRecord } from "@/types/volunteer-query";
import Spin from "@/components/ui/Spin";
import DebouncedInput from "@/components/ui/DebouncedInput";
import Button from "@/components/ui/Button";
import TableFooter from "@/components/ui/table/TableFooter";

interface SavedFilterTableProps {
  loaded: boolean;
  setLoaded: (loaded: boolean) => void;
  savedQueries: VolunteerQueryRecord[];
  isDeleting: boolean;
  handleVolunteersQueriesDelete: (id: number) => void;
  handleVolunteersQueriesLoad: (
    page: number,
    pageSize: number
  ) => Promise<void>;
  handleVolunteersQueriesEdit: (query: VolunteerQueryRecord) => void;
  handleRunSavedFilter: (query: VolunteerQueryRecord) => void;
}

const SavedFilterTable: React.FC<SavedFilterTableProps> = ({
  loaded,
  setLoaded,
  savedQueries,
  isDeleting,
  handleVolunteersQueriesDelete,
  handleVolunteersQueriesLoad,
  handleVolunteersQueriesEdit,
  handleRunSavedFilter,
}) => {
  // Pagination state
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [total, setTotal] = useState(0);
  const [filteredQueries, setFilteredQueries] = useState<
    VolunteerQueryRecord[]
  >([]);
  const [searchValue, setSearchValue] = useState("");

  const fetchData = async () => {
    setLoaded(false);
    await handleVolunteersQueriesLoad(page - 1, pageSize);
    setTotal(savedQueries?.length || 0);
    setFilteredQueries(savedQueries || []);
    setLoaded(true);
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize]);

  useEffect(() => {
    setFilteredQueries(savedQueries || []);
  }, [savedQueries]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setPage(1); // Reset to first page when changing page size
  };

  const handleSearch = (searchValue: string) => {
    setSearchValue(searchValue);

    if (!searchValue) {
      setFilteredQueries(savedQueries || []);
      return;
    }

    const lowercasedValue = searchValue.toLowerCase();
    const filtered = savedQueries.filter(
      (query) =>
        query.query_title.toLowerCase().includes(lowercasedValue) ||
        query.query_display.toLowerCase().includes(lowercasedValue)
    );
    setFilteredQueries(filtered);
  };

  if (!loaded) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Saved Filters</h2>
        </div>
        <div className="flex items-center gap-4">
          <DebouncedInput
            value={searchValue}
            onChange={handleSearch}
            placeholder="Search Saved Filters"
            className="max-w-[240px]"
          />
        </div>
      </div>

      {/* Filters Grid */}
      <div className="overflow-auto max-w-full">
        {filteredQueries.length > 0 ? (
          <div className="space-y-3">
            {filteredQueries.map((query) => (
              <div
                key={query.id}
                className="p-4 rounded-lg bg-background border border-border hover:bg-muted transition-colors"
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-foreground mb-2">
                      {query.query_title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {query.query_display}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      variant="primary"
                      title="Run Filter"
                      onClick={() => handleRunSavedFilter(query)}
                      startIcon={<PlayCircleOutlined />}
                      size="small"
                    />
                    <Button
                      variant="tertiary"
                      title=""
                      onClick={() => handleVolunteersQueriesEdit(query)}
                      disabled={isDeleting}
                      endIcon={<EditOutlined />}
                      size="small"
                      className="bg-card hover:bg-background"
                      noGap={true}
                    />
                    <Button
                      variant="tertiary"
                      title=""
                      onClick={() => {
                        if (!query.id) return;
                        handleVolunteersQueriesDelete(query.id);
                      }}
                      disabled={isDeleting}
                      endIcon={<DeleteOutlined />}
                      size="small"
                      className="bg-card hover:bg-background text-red-600 hover:text-red-700"
                      noGap={true}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-[16px] rounded-lg bg-background border border-border text-center">
            <p className="text-[#212121] text-sm">
              {searchValue
                ? "No saved filters found matching your search"
                : "No saved filters found"}
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      <TableFooter
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
      />
    </div>
  );
};

export default SavedFilterTable;
