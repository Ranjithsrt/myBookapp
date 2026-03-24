import React from "react";
import { useNavigate } from "react-router-dom";
import { useFavoritesStore } from "../stores/index";
import { BookCard } from "../components/BookCard";
import { EmptyState } from "../components/Loading";

export const FavoritesPage = () => {
  const navigate = useNavigate();
  const { items, removeFavorite } = useFavoritesStore();

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">Favorites</h1>
        <EmptyState
          icon="❤️"
          title="No favorites yet"
          description="Add books to your favorites to keep track of books you love"
        />
        <div className="text-center mt-8">
          <button
            onClick={() => navigate("/")}
            className="bg-dark-bg dark:bg-light-bg text-light-bg dark:text-dark-bg px-6 py-2 rounded-lg"
          >
            Browse Books
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">
        Your Favorites ({items.length})
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.map((book) => (
          <div
            key={book._id}
            className="cursor-pointer"
            onClick={() => navigate(`/book/${book._id}`)}
          >
            <BookCard
              book={book}
              onAddToFavorites={() => removeFavorite(book._id)}
              isFavorite={true}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
