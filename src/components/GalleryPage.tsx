import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Maximize2, X, Plus, Trash2, Loader2, Image as ImageIcon, Upload, GripVertical, Save, Edit2 } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { db, auth, storage, handleFirestoreError, OperationType } from '../lib/firebase';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  deleteDoc, 
  doc, 
  serverTimestamp, 
  query, 
  orderBy,
  writeBatch
} from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import {
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { restrictToWindowEdges } from '@dnd-kit/modifiers';

const STATIC_IMAGES = [
  { src: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=800&auto=format&fit=crop', title: 'Interactive Learning', category: 'School Life' },
  { src: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=800&auto=format&fit=crop', title: 'Assembly Hall', category: 'Classroom' },
  { src: 'https://images.unsplash.com/photo-1453749024858-4bca89bd9edc?q=80&w=800&auto=format&fit=crop', title: 'Creative Arts', category: 'Academics' },
  { src: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?q=80&w=800&auto=format&fit=crop', title: 'Outdoor Fun', category: 'Play' },
  { src: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=800&auto=format&fit=crop', title: 'Scientific Curiosity', category: 'Academics' },
  { src: 'https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=800&auto=format&fit=crop', title: 'Nutritious Meals', category: 'Wellness' },
  { src: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=800&auto=format&fit=crop', title: 'Faith Circle', category: 'Religious' },
  { src: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=800&auto=format&fit=crop', title: 'Reading Time', category: 'Academics' },
  { src: 'https://images.unsplash.com/photo-1560439514-4e9645039924?q=80&w=800&auto=format&fit=crop', title: 'Social Play', category: 'Social' },
];

interface GalleryImage {
  id: string; // Made id mandatory for sortable
  src: string;
  storagePath?: string;
  orderIndex: number;
  title: string;
  category: string;
  uploadedBy?: string;
  isStatic?: boolean;
}

interface GalleryPageProps {
  onBack: () => void;
  isAdmin: boolean;
}

// --- Sub-components ---
const SortableGalleryItem = ({ 
  image, 
  index, 
  isAdmin, 
  isReordering,
  isSelected,
  onToggleSelect,
  onDelete, 
  onClick 
}: { 
  image: GalleryImage, 
  index: number, 
  isAdmin: boolean, 
  isReordering: boolean,
  isSelected: boolean,
  onToggleSelect: (id: string) => void,
  onDelete: (id: string) => void,
  onClick: (src: string) => void
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: image.id, disabled: !isReordering });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 0,
    opacity: isDragging ? 0.6 : 1,
  };

  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative group rounded-3xl overflow-hidden bg-emerald-50 aspect-auto min-h-[200px] transition-all ${
        isReordering 
          ? isSelected 
            ? 'ring-4 ring-red-500 scale-[0.98]' 
            : 'cursor-grab active:cursor-grabbing border-2 border-emerald-200 hover:border-emerald-400' 
          : 'cursor-zoom-in'
      }`}
      onClick={() => isReordering ? onToggleSelect(image.id) : onClick(image.src)}
    >
      {/* Selection Indicator */}
      {isAdmin && isReordering && (
        <div className={`absolute top-4 right-4 z-40 w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
          isSelected ? 'bg-red-500 border-red-500 text-white' : 'bg-white/20 backdrop-blur-md border-white/40 text-transparent'
        }`}>
          <X size={20} className={isSelected ? 'scale-100' : 'scale-0'} />
        </div>
      )}

      {/* Reorder Handle */}
      {isAdmin && isReordering && (
        <div 
          {...attributes} 
          {...listeners}
          className="absolute top-4 left-4 z-40 bg-white text-emerald-950 p-2 rounded-xl shadow-xl hover:bg-yellow-400 transition-colors"
        >
          <GripVertical size={20} />
        </div>
      )}

      {/* Shimmer Placeholder */}
      <AnimatePresence>
        {!isLoaded && (
          <motion.div 
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-emerald-100/50 flex items-center justify-center"
          >
            <div className="w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" 
                 style={{ backgroundSize: '200% 100%' }} />
            <ImageIcon className="absolute text-emerald-200" size={32} />
          </motion.div>
        )}
      </AnimatePresence>

      <img 
        src={image.src} 
        alt={image.title}
        loading="lazy"
        onLoad={() => setIsLoaded(true)}
        className={`w-full h-auto object-cover transition-all duration-700 ${isLoaded ? 'opacity-100' : 'opacity-0'} ${!isReordering && 'group-hover:scale-105'}`}
        referrerPolicy="no-referrer"
      />

      {/* Overlay */}
      {!isReordering && (
        <div className="absolute inset-0 bg-emerald-950/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
          <div className="flex justify-between items-end">
            <div>
              <span className="text-yellow-400 text-xs font-bold uppercase tracking-widest">{image.category}</span>
              <h3 className="text-white font-black text-xl">{image.title}</h3>
            </div>
            <div className="flex gap-2">
              {isAdmin && !image.isStatic && image.id && (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(image.id!);
                  }}
                  className="w-10 h-10 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors shadow-lg"
                >
                  <Trash2 size={18} />
                </button>
              )}
              <div className="w-10 h-10 rounded-full bg-yellow-400 flex items-center justify-center text-emerald-950 shadow-lg">
                <Maximize2 size={18} />
              </div>
            </div>
          </div>
        </div>
      )}
      {image.isStatic && (
        <div className="absolute top-4 right-4 bg-emerald-950/20 backdrop-blur-sm text-[10px] text-white/50 px-3 py-1 rounded-full uppercase tracking-widest font-bold">
          Archived
        </div>
      )}
    </div>
  );
};

export const GalleryPage = ({ onBack, isAdmin }: GalleryPageProps) => {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [isReordering, setIsReordering] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isPreviewingBatch, setIsPreviewingBatch] = useState(false);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.size} selected photos? This action is irreversible.`)) return;
    
    setIsSaving(true);
    try {
      const batch = writeBatch(db);
      const storagePromises: Promise<void>[] = [];

      for (const id of selectedIds) {
        if (id.startsWith('static-')) continue; // Don't try to delete static local images

        const image = images.find(img => img.id === id);
        if (image) {
          // 1. Storage Deletion
          if (image.storagePath) {
            const storageRef = ref(storage, image.storagePath);
            storagePromises.push(deleteObject(storageRef).catch(err => {
              console.warn(`Storage deletion failed for ${id}:`, err);
            }));
          }
          // 2. Add to Firestore Batch
          const docRef = doc(db, 'gallery', id);
          batch.delete(docRef);
        }
      }

      await Promise.all(storagePromises);
      await batch.commit();
      setSelectedIds(new Set());
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'gallery/bulk');
    } finally {
      setIsSaving(false);
    }
  };
  
  // Form State
  const [newImage, setNewImage] = useState({
    title: '',
    category: 'General'
  });

  useEffect(() => {
    if (isReordering) return; // Pause real-time updates while reordering to prevent cursor jumping

    const q = query(collection(db, 'gallery'), orderBy('orderIndex', 'asc'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const dbImages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as GalleryImage[];
      
      // Combine static images with DB images. Give static images high orderIndex to stay at end
      const allImages = [
        ...dbImages, 
        ...STATIC_IMAGES.map((img, idx) => ({ 
          ...img, 
          id: `static-${idx}`, 
          isStatic: true,
          orderIndex: 9999 + idx 
        }))
      ];
      setImages(allImages);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'gallery');
    });

    return () => unsubscribe();
  }, [isReordering]);

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setImages((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const saveOrder = async () => {
    if (!isAdmin) return;
    setIsSaving(true);
    try {
      const batch = writeBatch(db);
      images.forEach((image, index) => {
        if (!image.isStatic && image.id) {
          const docRef = doc(db, 'gallery', image.id);
          batch.update(docRef, { orderIndex: index });
        }
      });
      await batch.commit();
      setIsReordering(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'gallery/batch');
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !selectedFile) return;
    
    setIsUploading(true);
    setUploadProgress(0);

    try {
      // 1. Upload to Storage
      const storagePath = `gallery/${Date.now()}_${selectedFile.name}`;
      const storageRef = ref(storage, storagePath);
      const uploadTask = uploadBytesResumable(storageRef, selectedFile);

      const downloadUrl = await new Promise<string>((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setUploadProgress(progress);
          },
          (error) => {
            handleFirestoreError(error, OperationType.UPLOAD, storagePath);
            reject(error);
          },
          async () => {
            const url = await getDownloadURL(uploadTask.snapshot.ref);
            resolve(url);
          }
        );
      });

      // 2. Save to Firestore
      const firestorePath = 'gallery';
      await addDoc(collection(db, firestorePath), {
        src: downloadUrl,
        storagePath: storagePath,
        orderIndex: images.filter(img => !img.isStatic).length,
        title: newImage.title,
        category: newImage.category,
        uploadedBy: auth.currentUser.uid,
        createdAt: serverTimestamp()
      });

      setNewImage({ title: '', category: 'General' });
      setSelectedFile(null);
      setPreviewUrl(null);
      setShowUploadForm(false);
    } catch (error) {
      // Errors are handled in the uploadTask catch and handled locally
      console.error('Upload failed:', error);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDelete = async (id: string, storagePath?: string) => {
    if (!window.confirm('Are you sure you want to delete this photo?')) return;
    try {
      // 1. Delete from Storage if path exists
      if (storagePath) {
        const storageRef = ref(storage, storagePath);
        await deleteObject(storageRef).catch(err => {
          console.warn('Storage deletion failed (might have been deleted already):', err);
        });
      }

      // 2. Delete from Firestore
      await deleteDoc(doc(db, 'gallery', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `gallery/${id}`);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-emerald-950 text-white py-6 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 font-bold hover:text-yellow-400 transition-colors group"
          >
            <ArrowLeft className="group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </button>
          <h1 className="text-2xl font-black italic">School <span className="text-yellow-400">Gallery</span></h1>
          
          {isAdmin ? (
            <div className="flex items-center gap-3">
              {isReordering ? (
                <>
                  {selectedIds.size > 0 && (
                    <button 
                      onClick={handleBulkDelete}
                      className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-full font-bold hover:bg-red-600 transition-all text-sm shadow-lg animate-pulse"
                    >
                      <Trash2 size={16} /> Delete Selected ({selectedIds.size})
                    </button>
                  )}
                  <button 
                    onClick={() => { setIsReordering(false); setSelectedIds(new Set()); }}
                    className="flex items-center gap-2 bg-emerald-800 text-white px-4 py-2 rounded-full font-bold hover:bg-emerald-700 transition-all text-sm"
                  >
                    Cancel
                  </button>
                  <button 
                    disabled={isSaving}
                    onClick={saveOrder}
                    className="flex items-center gap-2 bg-yellow-400 text-emerald-950 px-4 py-2 rounded-full font-bold hover:bg-yellow-300 transition-all shadow-lg text-sm disabled:opacity-50"
                  >
                    {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} 
                    Save Order
                  </button>
                </>
              ) : (
                <>
                  <button 
                    onClick={() => setIsReordering(true)}
                    className="flex items-center gap-2 bg-emerald-800/50 text-white px-4 py-2 rounded-full font-bold hover:bg-emerald-800 transition-all text-sm"
                  >
                    <Edit2 size={16} /> Reorder
                  </button>
                  <button 
                    onClick={() => setShowUploadForm(!showUploadForm)}
                    className="flex items-center gap-2 bg-yellow-400 text-emerald-950 px-4 py-2 rounded-full font-bold hover:bg-yellow-300 transition-all shadow-lg text-sm"
                  >
                    <Plus size={16} /> {showUploadForm ? 'Cancel' : 'Add Photo'}
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="w-24 hidden sm:block" />
          )}
        </div>
      </header>

      <AnimatePresence>
        {showUploadForm && isAdmin && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-emerald-900 border-b border-emerald-800 overflow-hidden"
          >
            <div className="max-w-4xl mx-auto px-4 py-12">
              <div className="bg-emerald-950 border border-emerald-800/50 rounded-3xl p-8 shadow-2xl">
                <h3 className="text-white text-2xl font-black mb-8 flex items-center gap-3">
                  <ImageIcon className="text-yellow-400" />
                  Upload New Gallery Image
                </h3>
                <form onSubmit={handleUpload} className="space-y-8">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    {/* Left side: Upload Area */}
                    <div className="space-y-4">
                      <label className="text-emerald-300 text-xs font-bold uppercase tracking-widest pl-1">Photo Source</label>
                      <div 
                        onClick={() => fileInputRef.current?.click()}
                        className={`aspect-video rounded-3xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center p-6 ${
                          previewUrl ? 'border-yellow-400/50 bg-emerald-900/30' : 'border-emerald-800 bg-emerald-900/10 hover:bg-emerald-900/20'
                        }`}
                      >
                        {previewUrl ? (
                          <div className="relative w-full h-full">
                            <img src={previewUrl} className="w-full h-full object-cover rounded-2xl" alt="Preview" />
                            {!isUploading && (
                              <button 
                                type="button"
                                onClick={(e) => { e.stopPropagation(); setSelectedFile(null); setPreviewUrl(null); }}
                                className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 shadow-lg"
                              >
                                <X size={16} />
                              </button>
                            )}
                          </div>
                        ) : (
                          <>
                            <Upload className="text-emerald-500 mb-4" size={48} />
                            <p className="text-white font-bold">Click to select photo</p>
                            <p className="text-emerald-500 text-sm">PNG, JPG up to 10MB</p>
                          </>
                        )}
                        <input 
                          type="file" 
                          ref={fileInputRef}
                          className="hidden" 
                          accept="image/*"
                          onChange={handleFileChange}
                        />
                      </div>
                    </div>

                    {/* Right side: Meta Data */}
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-emerald-300 text-xs font-bold uppercase tracking-widest pl-1">Image Title</label>
                        <input 
                          required
                          type="text"
                          placeholder="e.g. Science Fair 2024"
                          className="w-full bg-emerald-900/50 border border-emerald-800 text-white rounded-2xl px-6 py-4 focus:ring-2 focus:ring-yellow-400 outline-none transition-all"
                          value={newImage.title}
                          onChange={e => setNewImage({...newImage, title: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-emerald-300 text-xs font-bold uppercase tracking-widest pl-1">Category</label>
                        <select 
                          className="w-full bg-emerald-900/50 border border-emerald-800 text-white rounded-2xl px-6 py-4 focus:ring-2 focus:ring-yellow-400 outline-none transition-all appearance-none"
                          value={newImage.category}
                          onChange={e => setNewImage({...newImage, category: e.target.value})}
                        >
                          <option value="General">General</option>
                          <option value="Classroom">Classroom</option>
                          <option value="Outdoor">Outdoor</option>
                          <option value="Religious">Religious</option>
                          <option value="Events">Events</option>
                        </select>
                      </div>

                      {isUploading ? (
                        <div className="pt-4 space-y-3">
                          <div className="flex justify-between items-center text-xs font-bold text-emerald-400 uppercase tracking-widest">
                            <span>Uploading to Firebase Cloud</span>
                            <span>{Math.round(uploadProgress)}%</span>
                          </div>
                          <div className="w-full h-3 bg-emerald-900 rounded-full overflow-hidden border border-emerald-800">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${uploadProgress}%` }}
                              className="h-full bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.5)]"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="flex justify-end pt-4">
                          <button 
                            disabled={!selectedFile || isUploading}
                            type="submit"
                            className="flex items-center gap-3 bg-yellow-400 text-emerald-950 px-8 py-4 rounded-2xl font-black hover:bg-yellow-300 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-yellow-400/20 w-full justify-center"
                          >
                            <ImageIcon size={20} /> Publish Image
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Header */}
      <div className="bg-emerald-50 py-20 border-b border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-5xl md:text-6xl font-black text-emerald-950 mb-6 underline decoration-yellow-400 underline-offset-8">Capture the Joy</h2>
          <p className="text-emerald-800 text-xl max-w-2xl mx-auto font-medium">
            Explore our vibrant collection of memories, from classroom discoveries to community celebrations.
          </p>
        </div>
      </div>

      {/* Grid */}
      <section className="py-20 min-h-[600px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {images.length === 0 ? (
            <div className="text-center py-20">
              <Loader2 className="mx-auto text-emerald-500 animate-spin mb-4" size={48} />
              <p className="text-emerald-600 font-medium">Loading school memories...</p>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
              modifiers={[restrictToWindowEdges]}
            >
              <SortableContext 
                items={images.map(img => img.id)} 
                strategy={isReordering ? rectSortingStrategy : verticalListSortingStrategy}
              >
                <div className={isReordering ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6' : 'columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6'}>
                  {images.map((image, index) => (
                    <SortableGalleryItem 
                      key={image.id}
                      image={image}
                      index={index}
                      isAdmin={isAdmin}
                      isReordering={isReordering}
                      isSelected={selectedIds.has(image.id)}
                      onToggleSelect={toggleSelect}
                      onDelete={(id) => handleDelete(id, image.storagePath)}
                      onClick={setSelectedImage}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>
      </section>

      {/* Lightbox */}
      {selectedImage && (
        <div 
          className="fixed inset-0 z-[100] bg-emerald-950/95 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <button 
            className="absolute top-8 right-8 text-white hover:text-yellow-400 transition-colors"
            onClick={() => setSelectedImage(null)}
          >
            <X size={48} />
          </button>
          <motion.img 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            src={selectedImage} 
            className="max-w-full max-h-[90vh] rounded-2xl shadow-2xl"
            referrerPolicy="no-referrer"
          />
        </div>
      )}

      {/* CTA Section */}
      <section className="bg-emerald-950 py-20 text-center">
        <h3 className="text-white text-3xl font-black mb-8 px-4">Want to see our school in person?</h3>
        <button 
          onClick={onBack}
          className="px-8 py-4 bg-yellow-400 text-emerald-950 rounded-2xl font-black text-lg hover:bg-yellow-300 transition-all active:scale-95 shadow-xl shadow-yellow-400/20"
        >
          Schedule a Visit Today
        </button>
      </section>
    </div>
  );
};
