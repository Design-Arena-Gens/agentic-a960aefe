"use client";

import { useMemo, useState } from "react";
import type { Book, ReadingStatus } from "../lib/types";

interface BookListProps {
  books: Book[];
  onEdit: (book: Book) => void;
  onDelete: (id: string) => void;
}

interface FilterState {
  status: "all" | ReadingStatus;
  query: string;
  genre: string;
  sort: "created" | "updated" | "title";
}

const statusLabels: Record<ReadingStatus, string> = {
  "not-started": "Not started",
  "in-progress": "In progress",
  completed: "Completed",
};

const emptyFilters: FilterState = {
  status: "all",
  query: "",
  genre: "",
  sort: "created",
};

export function BookList({ books, onEdit, onDelete }: BookListProps) {
  const [filters, setFilters] = useState<FilterState>(emptyFilters);

  const genres = useMemo(() => {
    const set = new Set<string>();
    books.forEach((book) => {
      if (book.genre) set.add(book.genre);
    });
    return Array.from(set).sort();
  }, [books]);

  const filteredBooks = useMemo(() => {
    const normalizedQuery = filters.query.toLowerCase();
    return books
      .filter((book) => {
        if (filters.status !== "all" && book.status !== filters.status) {
          return false;
        }
        if (filters.genre && book.genre !== filters.genre) {
          return false;
        }
        if (normalizedQuery) {
          const haystack = `${book.title} ${book.author} ${book.description}`.toLowerCase();
          return haystack.includes(normalizedQuery);
        }
        return true;
      })
      .sort((a, b) => {
        switch (filters.sort) {
          case "title":
            return a.title.localeCompare(b.title);
          case "updated":
            return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
          default:
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
      });
  }, [books, filters]);

  const isPristine =
    filters.status === "all" &&
    filters.query === "" &&
    filters.genre === "" &&
    filters.sort === "created";

  return (
    <section className="card" style={{ display: "grid", gap: "1.5rem" }}>
      <header>
        <h2 style={{ margin: 0, fontSize: "1.75rem" }}>Library ({books.length})</h2>
        <p className="muted" style={{ marginTop: "0.35rem" }}>
          Browse, filter, and prioritize your reading backlog.
        </p>
      </header>

      <div className="filter-bar">
        <input
          placeholder="Search books"
          value={filters.query}
          onChange={(event) => setFilters((prev) => ({ ...prev, query: event.target.value }))}
        />
        <select
          value={filters.status}
          onChange={(event) =>
            setFilters((prev) => ({ ...prev, status: event.target.value as FilterState["status"] }))
          }
        >
          <option value="all">All statuses</option>
          {Object.entries(statusLabels).map(([value, label]) => (
            <option value={value} key={value}>
              {label}
            </option>
          ))}
        </select>
        <select
          value={filters.genre}
          onChange={(event) => setFilters((prev) => ({ ...prev, genre: event.target.value }))}
        >
          <option value="">All genres</option>
          {genres.map((genre) => (
            <option value={genre} key={genre}>
              {genre}
            </option>
          ))}
        </select>
        <select
          value={filters.sort}
          onChange={(event) =>
            setFilters((prev) => ({ ...prev, sort: event.target.value as FilterState["sort"] }))
          }
        >
          <option value="created">Newest first</option>
          <option value="updated">Recently updated</option>
          <option value="title">Title A → Z</option>
        </select>
        <button
          type="button"
          className="secondary-button"
          onClick={() => setFilters({ ...emptyFilters })}
          disabled={isPristine}
          style={{ opacity: isPristine ? 0.6 : 1 }}
        >
          Reset filters
        </button>
      </div>

      {filteredBooks.length === 0 ? (
        <div className="empty-state">
          <h3 style={{ marginTop: 0 }}>Your bookshelf is quiet.</h3>
          <p className="muted">
            Add a book to get started or adjust your filters to find existing titles.
          </p>
        </div>
      ) : (
        <div className="book-list">
          {filteredBooks.map((book) => (
            <article key={book.id} className="book-card">
              <div className="book-title">
                <span>{book.title}</span>
                <span className="tag">{statusLabels[book.status]}</span>
              </div>
              <div className="muted">by {book.author}</div>
              {book.genre ? <div style={{ fontWeight: 600 }}>{book.genre}</div> : null}
              {book.description ? <p style={{ margin: 0 }}>{book.description}</p> : null}
              <footer className="actions" style={{ marginTop: "0.25rem" }}>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => onEdit(book)}
                  style={{ background: "#c7d2fe", color: "#1e1b4b" }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => onDelete(book.id)}
                  style={{ background: "#fee2e2", color: "#991b1b" }}
                >
                  Delete
                </button>
                {book.rating ? (
                  <span className="tag" style={{ background: "#dbeafe", color: "#1d4ed8" }}>
                    {"★".repeat(book.rating)}
                  </span>
                ) : null}
              </footer>
              <small className="muted">
                Added {new Date(book.createdAt).toLocaleDateString()} · Updated {" "}
                {new Date(book.updatedAt).toLocaleDateString()}
              </small>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
