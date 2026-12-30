"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CategoryIcon, DashboardIcon } from "@/components/dashboard-icon";
import { OfferCard, SidebarItem } from "@/components/dashboard-motion";
import { ThemeToggle } from "@/components/theme-toggle";
import { UnpackLogo } from "@/components/unpack-logo";
import "@/app/dashboard/dashboard.css";

export type DashboardOffer = {
  name: string;
  by: string;
  category: string;
  claimed: boolean;
  description: string;
};

const filters = ["All", "Claimed", "Not claimed"] as const;
type Filter = (typeof filters)[number];

export function PackShelf({
  categories,
  offers,
  userName,
  signOut,
}: {
  categories: string[];
  offers: DashboardOffer[];
  userName: string;
  signOut: ReactNode;
}) {
  const [category, setCategory] = useState(categories[0] ?? "All offers");
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeFor, setNoticeFor] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const claimed = offers.filter((o) => o.claimed).length;
  const remaining = offers.length - claimed;
  const needle = query.trim().toLowerCase();
  const matching = offers.filter(
    (o) =>
      (category === "All offers" || o.category === category) &&
      o.name.toLowerCase().includes(needle),
  );
  const matchingClaimed = matching.filter((o) => o.claimed).length;
  const filterCounts: Record<Filter, number> = {
    All: matching.length,
    Claimed: matchingClaimed,
    "Not claimed": matching.length - matchingClaimed,
  };
  const visible = matching.filter(
    (o) => filter === "All" || (filter === "Claimed" ? o.claimed : !o.claimed),
  );
  const initial = Array.from(userName.trim())[0]?.toUpperCase() ?? "S";

  return (
    <div className="pack-shelf">
      <aside className="ps-side">
        <div className="ps-brand">
          <Link href="/" className="ps-lockup" aria-label="Unpack home">
            <UnpackLogo className="ps-logo" />
            <span>Unpack</span>
          </Link>
        </div>

        <section className="ps-pack" aria-label="Your pack">
          <div className="ps-pack-top">
            <span className="ps-label">Your pack</span>
            <span className="ps-mono ps-count">
              {claimed} / {offers.length}
            </span>
          </div>
          <div
            className="ps-meter"
            role="progressbar"
            aria-label="Claimed offers"
            aria-valuemin={0}
            aria-valuemax={offers.length}
            aria-valuenow={claimed}
          >
            {offers.map((o, i) => (
              <i key={o.name} className={i < claimed ? "ps-on" : undefined} />
            ))}
          </div>
          <div className="ps-pack-sub">
            {claimed} claimed · {remaining} left to unpack
          </div>
        </section>

        <div className="ps-nav-label" id="ps-categories">
          Categories
        </div>
        <nav className="ps-categories" aria-labelledby="ps-categories">
          {categories.map((c) => {
            const active = c === category;
            const count =
              c === "All offers" ? offers.length : offers.filter((o) => o.category === c).length;
            return (
              <SidebarItem key={c} active={active} onSelect={() => setCategory(c)}>
                <span className="ps-nav-icon">
                  <CategoryIcon category={c} size={16} />
                </span>
                <span className="ps-nav-text">{c}</span>
                <span className="ps-mono ps-nav-count">{count}</span>
              </SidebarItem>
            );
          })}
        </nav>

        <div className="ps-user">
          <div className="ps-avatar" aria-hidden="true">
            {initial}
          </div>
          <div className="ps-user-name">
            <b title={userName}>{userName}</b>
            <span>Student</span>
          </div>
          <ThemeToggle className="ps-theme" />
          {signOut}
        </div>
      </aside>

      <main className="ps-main">
        <nav className="ps-mono ps-crumb" aria-label="Breadcrumb">
          Dashboard <span aria-hidden="true">/</span>{" "}
          <span className="ps-crumb-current" aria-current="page">
            {category}
          </span>
        </nav>

        <div className="ps-head">
          <div>
            <h1>Your offers</h1>
            <p>Everything in your student pack, ready to unpack.</p>
          </div>
          <div className="ps-search" role="search">
            <label htmlFor="ps-search" className="ps-search-icon">
              <DashboardIcon name="search" size={16} />
              <span className="sr-only">Search offers</span>
            </label>
            <input
              ref={searchRef}
              id="ps-search"
              type="search"
              placeholder="Search offers"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setQuery("");
                  e.currentTarget.blur();
                }
              }}
              autoComplete="off"
              aria-keyshortcuts="Meta+K Control+K"
            />
            <kbd className="ps-mono">⌘K</kbd>
          </div>
        </div>

        <div className="ps-bar">
          <div className="ps-seg" role="group" aria-label="Filter offers by claim status">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                className={filter === f ? "ps-on" : undefined}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f} <b className="ps-mono">{filterCounts[f]}</b>
              </button>
            ))}
          </div>
          <div className="ps-note">Placeholder cards. The published catalog will load here.</div>
        </div>

        <div className="ps-grid">
          {visible.map((o) => (
            <OfferCard key={o.name} className={`ps-card${o.claimed ? " ps-claimed" : ""}`}>
              <div className="ps-card-top">
                <div className="ps-icon-box">
                  <CategoryIcon category={o.category} size={22} />
                </div>
                {o.claimed ? (
                  <span className="ps-pill ps-done">
                    <DashboardIcon name="check" size={12} />
                    Claimed
                  </span>
                ) : (
                  <span className="ps-pill">Not claimed</span>
                )}
              </div>
              <h2>{o.name}</h2>
              <p className="ps-meta">
                {o.by} · {o.category}
              </p>
              <p className="ps-desc">{o.description}</p>
              <div className="ps-card-foot">
                <button
                  type="button"
                  className={o.claimed ? "ps-link" : "ps-claim"}
                  aria-label={`${o.claimed ? "View claim" : "Claim"}: ${o.name}`}
                  onClick={() => {
                    setNoticeFor(o.name);
                    setNotice(
                      o.claimed
                        ? `Claim details for ${o.name} are not available yet. This is a placeholder offer.`
                        : `Claiming ${o.name} is not available yet. This is a placeholder offer.`,
                    );
                  }}
                >
                  {o.claimed ? "View claim" : "Claim"} <DashboardIcon name="arrow" size={14} />
                </button>
              </div>
            </OfferCard>
          ))}
        </div>

        {visible.length === 0 && (
          <p className="ps-empty" role="status">
            No offers match your search.
          </p>
        )}

        <div role="status" aria-live="polite" className="ps-status">
          {noticeFor ? notice : ""}
        </div>
      </main>
    </div>
  );
}
