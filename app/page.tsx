"use client";

import { useCallback, useMemo, useState } from "react";
import { BookForm } from "../components/BookForm";
import { BookList } from "../components/BookList";
import { usePersistentState } from "../lib/usePersistentState";
import type { Book, BookDraft } from "../lib/types";
import { nanoid } from "nanoid";

function toBook(draft: BookDraft, existing?: Book): Book {
  const timestamp = new Date().toISOString();
  if (existing) {
    return {
      ...existing,
      ...draft,
      updatedAt: timestamp,
    };
  }
  return {
    id: nanoid(),
    createdAt: timestamp,
    updatedAt: timestamp,
    ...draft,
  };
}

export default function Page() {
  const [books, setBooks] = usePersistentState<Book[]>("book-create:books", []);
  const [editingId, setEditingId] = useState<string | null>(null);

  const editing = useMemo(() => books.find((book) => book.id === editingId) ?? null, [
    books,
    editingId,
  ]);

  const handleSubmit = useCallback(
    (draft: BookDraft) => {
      if (editing) {
        setBooks((prev) => prev.map((book) => (book.id === editing.id ? toBook(draft, editing) : book)));
        setEditingId(null);
      } else {
        setBooks((prev) => [toBook(draft), ...prev]);
      }
    },
    [editing, setBooks],
  );

  const handleDelete = useCallback(
    (id: string) => {
      setBooks((prev) => prev.filter((book) => book.id !== id));
      if (editingId === id) {
        setEditingId(null);
      }
    },
    [editingId, setBooks],
  );

  return (
    <main>
      <div className="container">
        <div className="card" style={{ marginBottom: "2rem" }}>
          <h1>Book Create</h1>
          <p className="muted" style={{ maxWidth: "60ch" }}>
            Build a focused reading list, capture key insights, and keep track of your reading
            journey across multiple genres and statuses.
          </p>
        </div>
        <div className="grid">
          <BookForm onSubmit={handleSubmit} editing={editing ?? undefined} onCancelEdit={() => setEditingId(null)} />
          <BookList books={books} onEdit={(book) => setEditingId(book.id)} onDelete={handleDelete} />
        </div>
      </div>
    </main>
  );
}
