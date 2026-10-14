'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Play } from 'lucide-react';
import { fetchLatestGalleryItems, GalleryItem } from '@/lib/api/gallery';

export default function GallerySection() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);

  const backendOrigin = process.env.NEXT_PUBLIC_API_URL
    ? new URL(process.env.NEXT_PUBLIC_API_URL).origin
    : '';

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchLatestGalleryItems(8);
        setItems(data);
      } catch (err) {
        console.error('Failed to load gallery', err);
        setError('Unable to load gallery right now.');
      } finally {
        setIsLoading(false);
      }
    };

    load();
  }, []);

  if (isLoading && items.length === 0) {
    return null;
  }

  if (!isLoading && items.length === 0) {
    return null;
  }

  return (
    <section id="gallery" className="py-16 bg-gray-50">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Gallery</h2>
            <p className="mt-2 text-gray-600">See moments from our work and customer stories.</p>
          </div>
          <Link
            href="/gallery"
            className="inline-flex items-center text-sm font-semibold text-teal-600 hover:text-teal-700"
          >
            View All
          </Link>
        </div>

        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="relative overflow-hidden rounded-xl group shadow-sm bg-white cursor-pointer"
              onClick={() => setSelectedItem(item)}
            >
              <div className="aspect-[4/3] relative">
                {item.type === 'IMAGE' ? (
                  <img
                    src={backendOrigin ? `${backendOrigin}/uploads/${item.thumbnailPath || item.filePath}` : ''}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-900 flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-black/70 flex items-center justify-center text-white">
                      <Play className="w-7 h-7" />
                    </div>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="text-white font-semibold text-sm line-clamp-2">{item.title}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="relative max-w-4xl w-full max-h-[90vh] bg-black rounded-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              className="absolute right-3 top-3 z-10 rounded-full bg-black/70 px-3 py-1 text-sm text-white"
            >
              Close
            </button>
            <div className="relative w-full max-h-[70vh] flex items-center justify-center bg-black">
              {selectedItem.type === 'IMAGE' ? (
                <img
                  src={backendOrigin ? `${backendOrigin}/uploads/${selectedItem.filePath}` : ''}
                  alt={selectedItem.title}
                  className="max-h-[70vh] w-auto object-contain"
                />
              ) : (
                <video
                  src={backendOrigin ? `${backendOrigin}/uploads/${selectedItem.filePath}` : ''}
                  controls
                  className="max-h-[70vh] w-auto"
                />
              )}
            </div>
            <div className="px-4 py-3 text-sm text-white bg-black/80">
              {selectedItem.title}
            </div>
          </div>
        </div>
      )}
      </div>
    </section>
  );
}
