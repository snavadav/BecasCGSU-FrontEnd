import {
  useEffect,
  useState,
} from "react";
import {
  useLocation,
  useOutletContext,
} from "react-router-dom";

import { HeroCard } from "../components/HeroCard";
import { ScholarshipsList } from "../components/ScholarshipsList";
import { SearchBar } from "../components/SearchBar";
import { ScholarshipFilters } from "../components/ScholarshipFilters";
import { ViewToggle } from "../components/ViewToggle";
import { useScholarshipFilters } from "../hooks/useScholarshipFilters";

export function ScholarshipsPage() {
  const { handleApply } =
    useOutletContext();

  const location = useLocation();

  const scholarshipFromActivity =
    location.state?.openScholarshipId || null;

  const scholarshipTitleFromActivity =
    location.state?.scholarshipTitle || "";

  const [viewType, setViewType] =
    useState("list");

  const [searchTerm, setSearchTerm] =
    useState(
      scholarshipTitleFromActivity,
    );

  const {
    scholarshipTypes,
    universityCenters,
    loading,
  } = useScholarshipFilters();

  const [tempFilterState, setTempFilterState] =
    useState({
      status: null,
      scholarship_type_id: null,
      university_center_id: null,
    });

  const [filterState, setFilterState] =
    useState({
      status: null,
      scholarship_type_id: null,
      university_center_id: null,
      search:
        scholarshipTitleFromActivity ||
        null,
      limit: 9,
    });

  /*
   * Si llegamos desde Actividad reciente,
   * ponemos automáticamente el título
   * en el buscador.
   */
  useEffect(() => {
    if (!scholarshipTitleFromActivity) {
      return;
    }

    setSearchTerm(
      scholarshipTitleFromActivity,
    );

    setFilterState((previous) => ({
      ...previous,
      search:
        scholarshipTitleFromActivity,
    }));
  }, [scholarshipTitleFromActivity]);

  const handleFilterChange = (event) => {
    const { name, value } =
      event.target;

    setTempFilterState((previous) => ({
      ...previous,
      [name]:
        value === "Todas" ||
        value === ""
          ? null
          : value,
    }));
  };

  const handleSearch = () => {
    const normalizedSearch =
      searchTerm.trim();

    setFilterState((previous) => ({
      ...previous,
      search: normalizedSearch || null,
    }));
  };

  const applyFilters = () => {
    setFilterState((previous) => ({
      ...previous,
      status:
        tempFilterState.status,
      scholarship_type_id:
        tempFilterState.scholarship_type_id,
      university_center_id:
        tempFilterState.university_center_id,
    }));
  };

  const clearFilters = () => {
    setSearchTerm("");

    const clearedFilters = {
      status: null,
      scholarship_type_id: null,
      university_center_id: null,
    };

    setTempFilterState(
      clearedFilters,
    );

    setFilterState({
      ...clearedFilters,
      search: null,
      limit: 9,
    });
  };

  return (
    <>
      <HeroCard
        title="Becas Disponibles"
        subtitle="Explora todas las oportunidades de financiamiento disponibles para tu educación."
      >
        <SearchBar
          searchTerm={searchTerm}
          onSearchChange={
            setSearchTerm
          }
          onSearch={handleSearch}
        />
      </HeroCard>

      <ScholarshipFilters
        filterState={
          tempFilterState
        }
        scholarshipTypes={
          scholarshipTypes
        }
        universityCenters={
          universityCenters
        }
        onFilterChange={
          handleFilterChange
        }
        onApply={applyFilters}
        onClear={clearFilters}
        loading={loading}
      />

      <ViewToggle
        viewType={viewType}
        onViewChange={setViewType}
      />

      <ScholarshipsList
        viewType={viewType}
        filters={filterState}
        handleApply={handleApply}
        autoOpenScholarshipId={
          scholarshipFromActivity
        }
      />
    </>
  );
}
