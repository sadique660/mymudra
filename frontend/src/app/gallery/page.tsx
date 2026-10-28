'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { fetchGalleryItems, GalleryItem } from '@/lib/api/gallery';
import { RefreshCw, Play } from 'lucide-react';

export default function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(12);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);

  const backendOrigin = process.env.NEXT_PUBLIC_API_URL
    ? new URL(process.env.NEXT_PUBLIC_API_URL).origin
    : '';

  const loadPage = async (pageToLoad: number, append: boolean) => {
    if (append) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }
    setError(null);
    try {
      const res = await fetchGalleryItems(pageToLoad, pageSize);
      setTotal(res.total);
      setPage(res.page);
      setItems((prev) => (append ? [...prev, ...res.items] : res.items));
    } catch (err) {
      console.error('Failed to load gallery page', err);
      setError('Failed to load gallery. Please try again.');
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    loadPage(1, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasMore = items.length < total;

  return (
    <main className="h-auto flex flex-col bg-gray-50">
      <Header />
      <div className="mt-20 flex-1 py-16 min-h-screen">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gallery</h1>
            <p className="mt-2 text-gray-600">Photos and videos from Multico Financial Services activities and events.</p>
            </div>
          <button
            onClick={() => loadPage(1, false)}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            {error}
          </div>
        )}

        {isLoading && items.length === 0 ? (
          <div className="flex items-center justify-center py-12 text-gray-500">
            <RefreshCw className="w-6 h-6 mr-2 animate-spin" />
            Loading gallery...
          </div>
        ) : items.length === 0 ? (
          <p className="text-center text-gray-500 py-12">No gallery items available yet.</p>
        ) : (
          <>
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

            {hasMore && (
              <div className="flex justify-center mt-10">
                <button
                  onClick={() => loadPage(page + 1, true)}
                  disabled={isLoadingMore}
                  className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-6 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
                >
                  {isLoadingMore && <RefreshCw className="w-4 h-4 animate-spin" />}
                  Load More
                </button>
              </div>
            )}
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
          </>
        )}
        </div>
      </div>
      <Footer />
    </main>
  );
}
