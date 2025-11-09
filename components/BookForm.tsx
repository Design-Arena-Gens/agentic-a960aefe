"use client";

import { useEffect, useMemo, useState } from "react";
import type { Book, BookDraft, ReadingStatus } from "../lib/types";

interface BookFormProps {
  onSubmit: (draft: BookDraft) => void;
  onCancelEdit: () => void;
  editing?: Book | null;
}

const defaultDraft: BookDraft = {
  title: "",
  author: "",
  description: "",
  status: "not-started",
  genre: "",
  rating: null,
};

const statusLabels: Record<ReadingStatus, string> = {
  "not-started": "Not started",
  "in-progress": "In progress",
  completed: "Completed",
};

export function BookForm({ onSubmit, editing, onCancelEdit }: BookFormProps) {
  const [draft, setDraft] = useState<BookDraft>(defaultDraft);

  useEffect(() => {
    if (editing) {
      setDraft({
        title: editing.title,
        author: editing.author,
        description: editing.description,
        status: editing.status,
        genre: editing.genre,
        rating: editing.rating,
      });
    } else {
      setDraft(defaultDraft);
    }
  }, [editing]);

  const isDisabled = useMemo(() => {
    return draft.title.trim().length < 2 || draft.author.trim().length < 2;
  }, [draft.title, draft.author]);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (isDisabled) return;
        onSubmit({
          ...draft,
          title: draft.title.trim(),
          author: draft.author.trim(),
          description: draft.description.trim(),
          genre: draft.genre.trim(),
        });
        setDraft(defaultDraft);
      }}
    >
      <section className="card" style={{ padding: "1.5rem", display: "grid", gap: "1rem" }}>
        <header>
          <h2 style={{ margin: 0, fontSize: "1.5rem" }}>{editing ? "Edit book" : "Create a book"}</h2>
          <p className="muted" style={{ marginTop: "0.35rem" }}>
            Keep track of the books you plan to read, are reading, or have finished.
          </p>
        </header>
        <div>
          <label htmlFor="title">Title</label>
          <input
            id="title"
            value={draft.title}
            placeholder="The Pragmatic Programmer"
            onChange={(event) => setDraft((prev) => ({ ...prev, title: event.target.value }))}
            required
          />
        </div>
        <div>
          <label htmlFor="author">Author</label>
          <input
            id="author"
            value={draft.author}
            placeholder="Andy Hunt"
            onChange={(event) => setDraft((prev) => ({ ...prev, author: event.target.value }))}
            required
          />
        </div>
        <div>
          <label htmlFor="description">Synopsis</label>
          <textarea
            id="description"
            value={draft.description}
            placeholder="Why this book matters to you"
            rows={4}
            onChange={(event) => setDraft((prev) => ({ ...prev, description: event.target.value }))}
          />
          <p className="helper">Optional; add notes about the storyline or key takeaways.</p>
        </div>
        <div style={{ display: "grid", gap: "0.75rem", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }}>
          <div>
            <label htmlFor="status">Status</label>
            <select
              id="status"
              value={draft.status}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, status: event.target.value as ReadingStatus }))
              }
            >
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="genre">Genre</label>
            <input
              id="genre"
              value={draft.genre}
              placeholder="Software craftsmanship"
              onChange={(event) => setDraft((prev) => ({ ...prev, genre: event.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="rating">Rating</label>
            <input
              id="rating"
              type="number"
              min={1}
              max={5}
              step={1}
              value={draft.rating ?? ""}
              placeholder="1 - 5"
              onChange={(event) => {
                const value = event.target.value;
                setDraft((prev) => ({
                  ...prev,
                  rating: value === "" ? null : Math.min(5, Math.max(1, Number(value))),
                }));
              }}
            />
            <p className="helper">Optional quick review score.</p>
          </div>
        </div>
        <footer style={{ display: "flex", gap: "0.75rem" }}>
          <button className="submit" type="submit" disabled={isDisabled}>
            {editing ? "Save changes" : "Add book"}
          </button>
          {editing ? (
            <button type="button" className="secondary-button" onClick={onCancelEdit}>
              Cancel
            </button>
          ) : null}
        </footer>
      </section>
    </form>
  );
}
