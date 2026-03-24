import React from "react";
import { useTranslation } from "react-i18next";

export const AboutPage = () => {
  const { t } = useTranslation();

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">About MyBook Store</h1>
        <p className="text-xl text-gray-600 dark:text-gray-400">
          Discover a world of stories, one book at a time
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <div className="text-center">
          <div className="text-4xl mb-4">📚</div>
          <h3 className="text-xl font-semibold mb-2">Vast Collection</h3>
          <p className="text-gray-600 dark:text-gray-400">
            Thousands of books from authors worldwide, curated just for you.
          </p>
        </div>

        <div className="text-center">
          <div className="text-4xl mb-4">🚚</div>
          <h3 className="text-xl font-semibold mb-2">Fast Delivery</h3>
          <p className="text-gray-600 dark:text-gray-400">
            Quick and reliable shipping to your doorstep across the country.
          </p>
        </div>

        <div className="text-center">
          <div className="text-4xl mb-4">⭐</div>
          <h3 className="text-xl font-semibold mb-2">Quality Service</h3>
          <p className="text-gray-600 dark:text-gray-400">
            Exceptional customer support and seamless shopping experience.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg mb-12">
        <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
          At MyBook Store, we believe that every person deserves access to
          quality books and the stories they tell. Our mission is to make book
          shopping convenient, affordable, and enjoyable for readers of all ages
          and interests. We're committed to supporting authors, promoting
          literacy, and building a vibrant community of book lovers.
        </p>
      </div>
    </div>
  );
};
