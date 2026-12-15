import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpDown,
  Bookmark,
  Building2,
  Check,
  ChevronDown,
  Filter,
  MapPin,
  Search,
  Star,
  Clock3,
} from "lucide-react";
import { api, dateLabel, errorMessage, packageLabel } from "../api.js";
import OpportunityDetailView from "../components/OpportunityDetailView.jsx";
import { Empty, ErrorState, Loading } from "../components/States.jsx";
import { useLoad } from "../hooks/useLoad.js";

function Opportunities({ flash }) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [tab, setTab] = useState("all");
  const [jobType, setJobType] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [minPackage, setMinPackage] = useState("");
  const [maxPackage, setMaxPackage] = useState("");
  const [page, setPage] = useState(1);
  const [sortOpen, setSortOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [draft, setDraft] = useState({
    jobType: "",
    location: "",
    min: "",
    max: "",
  });
  const params = new URLSearchParams({
    search,
    sort,
    page: String(page),
    pageSize: "12",
  });
  if (tab === "saved") params.set("saved", "true");
  if (jobType) params.set("job_type", jobType);
  if (locationFilter) params.set("location", locationFilter);
  if (minPackage) params.set("min_package", minPackage);
  if (maxPackage) params.set("max_package", maxPackage);
  const { data, loading, error, refresh } = useLoad(
    `/candidate/opportunities?${params.toString()}`,
    [tab, jobType, locationFilter, minPackage, maxPackage, page],
  );
  const { data: savedData } = useLoad(
    "/candidate/opportunities?saved=true&page=1&pageSize=1",
  );
  const { data: allData } = useLoad(
    "/candidate/opportunities?page=1&pageSize=1",
  );
  const [busy, setBusy] = useState("");
  useEffect(
    () => setPage(1),
    [search, sort, tab, jobType, locationFilter, minPackage, maxPackage],
  );
  async function toggleSaved(item) {
    setBusy(item.id);
    try {
      if (item.saved)
        await api.delete(`/candidate/opportunities/${item.id}/save`);
      else await api.post(`/candidate/opportunities/${item.id}/save`);
      flash(
        item.saved ? "Removed from saved opportunities" : "Opportunity saved",
      );
      refresh();
    } catch (err) {
      flash(errorMessage(err));
    } finally {
      setBusy("");
    }
  }
  const sorts = [
    ["newest", "Newest first"],
    ["deadline", "Deadline soonest"],
    ["package", "Compensation: High to Low"],
    ["company", "Company Name (A–Z)"],
  ];
  return (
    <div className="ksp-explore-page">
      <div className="ksp-explore-toolbar">
        <div className="ksp-explore-tabs">
          <button
            className={tab === "all" ? "ksp-active" : ""}
            onClick={() => setTab("all")}
          >
            Opportunities ({allData?.total ?? 0})
          </button>
          <button
            className={tab === "saved" ? "ksp-active" : ""}
            onClick={() => setTab("saved")}
          >
            Saved ({savedData?.total ?? 0})
          </button>
        </div>
        <div className="ksp-explore-controls">
          <label className="ksp-explore-search">
            <Search size={14} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by activity name or Company..."
            />
          </label>
          <div className="ksp-explore-menu-wrap">
            <button
              className={`ksp-explore-menu-trigger ${sortOpen ? "ksp-open" : ""}`}
              onClick={() => {
                setSortOpen(!sortOpen);
                setFilterOpen(false);
              }}
            >
              <ArrowUpDown size={13} /> Sort <ChevronDown size={12} />
            </button>
            {sortOpen && (
              <div className="ksp-explore-popover ksp-explore-sort-popover">
                <strong>SORT OPPORTUNITIES</strong>
                <div className="ksp-explore-divider" />
                {sorts.map(([key, label]) => (
                  <button
                    key={key}
                    className={sort === key ? "ksp-selected" : ""}
                    onClick={() => {
                      setSort(key);
                      setSortOpen(false);
                    }}
                  >
                    {label}
                    {sort === key && <Check size={14} />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="ksp-explore-menu-wrap">
            <button
              className={`ksp-explore-menu-trigger ${filterOpen ? "ksp-open" : ""}`}
              onClick={() => {
                setDraft({
                  jobType,
                  location: locationFilter,
                  min: minPackage,
                  max: maxPackage,
                });
                setFilterOpen(!filterOpen);
                setSortOpen(false);
              }}
            >
              <Filter size={13} /> Filters{" "}
              <ChevronDown
                size={12}
                className={filterOpen ? "ksp-chevron-up" : ""}
              />
            </button>
            {filterOpen && (
              <div className="ksp-explore-popover ksp-explore-filter-popover">
                <strong>FILTER OPPORTUNITIES</strong>
                <div className="ksp-explore-divider" />
                <fieldset>
                  <legend>Job Type</legend>
                  {[
                    ["full_time", "Full-time"],
                    ["internship", "Internship"],
                    ["apprenticeship", "Apprenticeship"],
                    ["contract", "Contract"],
                  ].map(([value, label]) => (
                    <label key={value}>
                      <input
                        type="radio"
                        name="jobType"
                        checked={draft.jobType === value}
                        onChange={() => setDraft({ ...draft, jobType: value })}
                      />
                      {label}
                    </label>
                  ))}
                </fieldset>
                <div className="ksp-explore-filter-fields">
                  <label>
                    Location
                    <input
                      value={draft.location}
                      onChange={(e) =>
                        setDraft({ ...draft, location: e.target.value })
                      }
                      placeholder="Any location"
                    />
                  </label>
                  <label>
                    Minimum package (LPA)
                    <input
                      type="number"
                      min="0"
                      value={draft.min}
                      onChange={(e) =>
                        setDraft({ ...draft, min: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Maximum package (LPA)
                    <input
                      type="number"
                      min="0"
                      value={draft.max}
                      onChange={(e) =>
                        setDraft({ ...draft, max: e.target.value })
                      }
                    />
                  </label>
                </div>
                <div className="ksp-explore-filter-actions">
                  <button
                    onClick={() => {
                      const blank = {
                        jobType: "",
                        location: "",
                        min: "",
                        max: "",
                      };
                      setDraft(blank);
                      setJobType("");
                      setLocationFilter("");
                      setMinPackage("");
                      setMaxPackage("");
                    }}
                  >
                    Clear filters
                  </button>
                  <button
                    className="ksp-button ksp-primary"
                    onClick={() => {
                      setJobType(draft.jobType);
                      setLocationFilter(draft.location);
                      setMinPackage(draft.min);
                      setMaxPackage(draft.max);
                      setFilterOpen(false);
                    }}
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorState error={error} onRetry={refresh} />
      ) : data?.items?.length ? (
        <div className="ksp-explore-list">
          {data.items.map((item) => (
            <OpportunityCard
              item={item}
              key={item.id}
              onSave={() => toggleSaved(item)}
              busy={busy === item.id}
            />
          ))}
        </div>
      ) : (
        <Empty
          title={
            tab === "saved"
              ? "No saved opportunities"
              : "No matching opportunities"
          }
          detail={
            tab === "saved"
              ? "Save roles you want to review later."
              : "Try changing your search or check back later."
          }
        />
      )}
      <div className="ksp-explore-pagination">
        <button
          className="ksp-button ksp-secondary"
          disabled={page <= 1 || loading}
          onClick={() => setPage((value) => Math.max(1, value - 1))}
        >
          Previous
        </button>
        <span>
          Page {data?.page || page} of {data?.pages || 1}
        </span>
        <button
          className="ksp-button ksp-secondary"
          disabled={page >= (data?.pages || 1) || loading}
          onClick={() => setPage((value) => value + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
function OpportunityCard({ item, onSave, busy }) {
  return (
    <article className="ksp-explore-card">
      <div className="ksp-explore-card-main">
        <span className="ksp-explore-company-icon">
          <Building2 size={17} />
        </span>
        <div className="ksp-explore-card-copy">
          <div className="ksp-explore-card-heading">
            <h2>{item.role || item.title || "Opportunity"}</h2>
            <span
              className={`ksp-type-chip ${String(item.job_type || "full_time").includes("intern") ? "ksp-internship" : ""}`}
            >
              {String(item.job_type || "Full-time")
                .replaceAll("_", " ")
                .replace("full time", "Full-time")}
            </span>
          </div>
          <span className="ksp-explore-company-location">
            {item.company || "Employer"} ·{" "}
            {item.location || "Location not specified"}
          </span>
        </div>
        <button
          className={`ksp-explore-bookmark ${item.saved ? "ksp-saved" : ""}`}
          onClick={onSave}
          disabled={busy}
          aria-label={
            item.saved ? "Remove saved opportunity" : "Save opportunity"
          }
          title={item.saved ? "Remove saved opportunity" : "Save opportunity"}
        >
          <Bookmark size={17} fill={item.saved ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="ksp-explore-card-footer">
        <div>
          <small>PACKAGE</small>
          <strong>{packageLabel(item)}</strong>
        </div>
        <div>
          <small>POSTED ON</small>
          <strong>
            {dateLabel(item.created_at, {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </strong>
        </div>
        <div>
          <small>DEADLINE</small>
          <strong>
            {dateLabel(item.registration_closes_at || item.deadline, {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </strong>
        </div>
        <Link className="ksp-button ksp-primary" to={`/opportunities/${item.id}`}>
          View Details <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}
function OpportunityDetails({ flash }) {
  const { id } = useParams();
  const { data, loading, error, refresh } = useLoad(
    `/candidate/opportunities/${id}`,
  );
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  if (loading) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={refresh} />;
  async function apply() {
    setBusy(true);
    try {
      await api.post(`/candidate/opportunities/${id}/apply`);
      flash("Your application has been submitted");
      refresh();
      return true;
    } catch (err) {
      flash(errorMessage(err));
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    setBusy(true);
    try {
      if (data.saved) await api.delete(`/candidate/opportunities/${id}/save`);
      else await api.post(`/candidate/opportunities/${id}/save`);
      flash(
        data.saved ? "Removed from saved opportunities" : "Opportunity saved",
      );
      refresh();
    } catch (err) {
      flash(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <OpportunityDetailView
      data={data}
      busy={busy}
      onApply={apply}
      onSave={save}
      onBack={() => navigate("/opportunities")}
    />
  );
}

export { Opportunities, OpportunityDetails };
