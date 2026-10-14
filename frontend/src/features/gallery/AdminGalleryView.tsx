"use client";

import { useEffect, useState } from 'react';
import {
  uploadGalleryItem,
  GalleryItemType,
  GalleryItem,
  fetchAdminGalleryItems,
  updateGalleryItem,
  deleteGalleryItem,
} from '@/lib/api/gallery';
import { RefreshCw, UploadCloud, Play, Trash2, Edit3, Check, X, Plus } from 'lucide-react';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { formatISTDateDMY } from '@/lib/utils/timezone';

export function AdminGalleryView() {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<GalleryItemType>('IMAGE');
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [items, setItems] = useState<GalleryItem[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [total, setTotal] = useState(0);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [rowSavingId, setRowSavingId] = useState<string | null>(null);
  const [rowDeletingId, setRowDeletingId] = useState<string | null>(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<GalleryItem | null>(null);

  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  const backendOrigin = process.env.NEXT_PUBLIC_API_URL
    ? new URL(process.env.NEXT_PUBLIC_API_URL).origin
    : '';

  const loadItems = async (pageToLoad: number) => {
    setIsLoadingList(true);
    setListError(null);
    try {
      const res = await fetchAdminGalleryItems(pageToLoad, pageSize, false);
      setItems(res.items);
      setTotal(res.total);
      setPage(res.page);
    } catch (err) {
      console.error('Failed to load gallery items for admin', err);
      setListError('Failed to load gallery items. Please try again.');
    } finally {
      setIsLoadingList(false);
    }
  };

  useEffect(() => {
    loadItems(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    if (!title.trim()) {
      setErrorMessage('Please enter a title.');
      return;
    }

    if (!file) {
      setErrorMessage('Please select an image or video file.');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await uploadGalleryItem({ title: title.trim(), type, file });
      setSuccessMessage('Gallery item uploaded successfully.');
      setTitle('');
      setFile(null);
      // Reset file input visually
      const input = document.getElementById('gallery-file-input') as HTMLInputElement | null;
      if (input) {
        input.value = '';
      }

      // reload list (show latest first)
      await loadItems(1);
      setUploadModalOpen(false);
    } catch (err) {
      console.error('Failed to upload gallery item', err);
      setErrorMessage('Failed to upload. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) {
      setFile(null);
      return;
    }

    const selected = files[0];
    setFile(selected);
  };

  const startEditing = (item: GalleryItem) => {
    setEditingId(item.id);
    setEditingTitle(item.title);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingTitle('');
  };

  const saveTitle = async (id: string) => {
    if (!editingTitle.trim()) {
      return;
    }
    setRowSavingId(id);
    try {
      const updated = await updateGalleryItem(id, { title: editingTitle.trim() });
      setItems((prev) => prev.map((it) => (it.id === id ? { ...it, title: updated.title } : it)));
      cancelEditing();
    } catch (err) {
      console.error('Failed to update gallery item title', err);
      // keep editing state so user can try again
    } finally {
      setRowSavingId(null);
    }
  };

  const handleDeleteClick = (item: GalleryItem) => {
    setItemToDelete(item);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;
    const id = itemToDelete.id;
    setRowDeletingId(id);
    try {
      await deleteGalleryItem(id);
      setItems((prev) => prev.filter((it) => it.id !== id));
      setTotal((prev) => (prev > 0 ? prev - 1 : 0));
      setDeleteModalOpen(false);
      setItemToDelete(null);
    } catch (err) {
      console.error('Failed to delete gallery item', err);
    } finally {
      setRowDeletingId(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setItemToDelete(null);
  };

  const hasMore = items.length < total;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gallery Management</h1>
          <p className="text-gray-600 mt-2">
            Manage photos and videos that appear in the homepage gallery section.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            leftIcon={RefreshCw}
            onClick={() => loadItems(1)}
            disabled={isLoadingList}
          >
            Refresh
          </Button>
          <Button
            type="button"
            variant="default"
            leftIcon={Plus}
            onClick={() => {
              setTitle('');
              setFile(null);
              setSuccessMessage(null);
              setErrorMessage(null);
              setType('IMAGE');
              setUploadModalOpen(true);
            }}
          >
            Add Moment
          </Button>
        </div>
      </div>

      {/* Table card */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        {listError && (
          <div className="mb-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
            {listError}
          </div>
        )}

        {isLoadingList && items.length === 0 ? (
          <p className="text-sm text-gray-500">Loading gallery items...</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-gray-500">No gallery items uploaded yet.</p>
        ) : (
          <div className="overflow-x-auto -mx-2 sm:mx-0">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Preview
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <div className="w-16 h-12 rounded overflow-hidden bg-gray-100 flex items-center justify-center">
                        {item.type === 'IMAGE' ? (
                          <img
                            src={
                              backendOrigin
                                ? `${backendOrigin}/uploads/${item.thumbnailPath || item.filePath}`
                                : ''
                            }
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-800 text-white">
                            <Play className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2 align-top">
                      {editingId === item.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            className="w-full rounded-md border border-gray-300 px-2 py-1 text-xs shadow-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                          />
                        </div>
                      ) : (
                        <p className="text-sm text-gray-900 line-clamp-2">{item.title}</p>
                      )}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-600">
                      {item.type === 'IMAGE' ? 'Image' : 'Video'}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500">
                      {formatISTDateDMY(item.createdAt)}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-right text-sm">
                      {editingId === item.id ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => saveTitle(item.id)}
                            disabled={rowSavingId === item.id}
                            className="inline-flex items-center justify-center rounded-md bg-teal-600 text-white px-3 py-1.5 hover:bg-teal-700 disabled:opacity-50 text-xs sm:text-sm gap-1.5"
                          >
                            {rowSavingId === item.id ? (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            ) : (
                              <Check className="w-3 h-3" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={cancelEditing}
                            className="inline-flex items-center justify-center rounded-md border border-gray-300 text-gray-700 px-3 py-1.5 hover:bg-gray-50 text-xs sm:text-sm gap-1.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEditing(item)}
                            className="inline-flex items-center justify-center rounded-md border border-gray-300 text-gray-700 px-3 py-1.5 hover:bg-gray-50 text-xs sm:text-sm gap-1.5"
                          >
                            <Edit3 className="w-4 h-4" />
                            <span className="hidden sm:inline">Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteClick(item)}
                            disabled={rowDeletingId === item.id}
                            className="inline-flex items-center justify-center rounded-md bg-red-600 text-white px-3 py-1.5 hover:bg-red-700 disabled:opacity-50 text-xs sm:text-sm gap-1.5"
                          >
                            {rowDeletingId === item.id ? (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                            <span className="hidden sm:inline">Delete</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {hasMore && (
              <div className="flex justify-end mt-3">
                <button
                  type="button"
                  onClick={() => loadItems(page + 1)}
                  disabled={isLoadingList}
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3 h-3 ${isLoadingList ? 'animate-spin' : ''}`} />
                  Load More
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <Modal
        isOpen={deleteModalOpen}
        onClose={handleDeleteCancel}
        title="Delete gallery item"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-700">
            Are you sure you want to permanently delete
            {itemToDelete ? (
              <>
                {' '}
                <span className="font-semibold">{itemToDelete.title}</span>
              </>
            ) : null}
            ? This action cannot be undone.
          </p>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={handleDeleteCancel}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              leftIcon={Trash2}
              disabled={!!(itemToDelete && rowDeletingId === itemToDelete.id)}
            >
              {itemToDelete && rowDeletingId === itemToDelete.id ? 'Deleting...' : 'Delete Permanently'}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={uploadModalOpen}
        onClose={() => {
          if (!isSubmitting) {
            setUploadModalOpen(false);
          }
        }}
        title="Add gallery item"
        size="md"
      >
        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <p className="text-sm text-gray-600">
            Upload images and videos that will appear in the public gallery and homepage section.
          </p>

          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
              Title
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
              placeholder="Short text that appears on the image/video"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-gray-700 mb-1">Type</span>
            <div className="flex gap-4 text-sm">
              <label className="inline-flex items-center gap-2">
                <input
                  type="radio"
                  name="type"
                  value="IMAGE"
                  checked={type === 'IMAGE'}
                  onChange={() => setType('IMAGE')}
                />
                <span>Image</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="radio"
                  name="type"
                  value="VIDEO"
                  checked={type === 'VIDEO'}
                  onChange={() => setType('VIDEO')}
                />
                <span>Video</span>
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="gallery-file-input" className="block text-sm font-medium text-gray-700 mb-1">
              File
            </label>
            <div className="flex items-center justify-center w-full">
              <label
                htmlFor="gallery-file-input"
                className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 border-gray-300"
              >
                <div className="flex flex-col items-center justify-center pt-4 pb-3">
                  <UploadCloud className="w-6 h-6 text-gray-400 mb-1" />
                  <p className="mb-1 text-xs text-gray-500">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-[10px] text-gray-400">Image/Video up to 50 MB</p>
                </div>
                <input
                  id="gallery-file-input"
                  type="file"
                  className="hidden"
                  accept="image/*,video/*"
                  onChange={handleFileChange}
                />
              </label>
            </div>
            {file && (
              <p className="mt-2 text-xs text-gray-600">Selected: {file.name}</p>
            )}
          </div>

          {successMessage && (
            <div className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-md px-3 py-2">
              {successMessage}
            </div>
          )}

          {errorMessage && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {errorMessage}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (isSubmitting) return;
                setTitle('');
                setFile(null);
                setSuccessMessage(null);
                setErrorMessage(null);
                const input = document.getElementById('gallery-file-input') as HTMLInputElement | null;
                if (input) input.value = '';
              }}
            >
              Reset
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <RefreshCw className="w-4 h-4 animate-spin" />}
              <span className="ml-2">Upload</span>
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
