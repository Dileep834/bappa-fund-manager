import React, { useState, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import type { Company } from '../../types';
import * as faceapi from 'face-api.js';
import { Camera, ScanFace, X, Loader2, Image as ImageIcon } from 'lucide-react';

export const PublicGallery: React.FC = () => {
  const company = useOutletContext<Company>();
  const [images] = useState<string[]>(company.galleryUrls || []);
  const [filteredImages, setFilteredImages] = useState<string[]>(images);
  
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchMode, setSearchMode] = useState(false);
  const [searchImagePreview, setSearchImagePreview] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load models on demand when user clicks "Search by Face"
  const loadModels = async () => {
    setIsModelLoading(true);
    try {
      // Use raw.githubusercontent as a free CDN for face-api weights
      const MODEL_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';
      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
      ]);
      setSearchMode(true);
    } catch (error) {
      console.error("Failed to load models:", error);
      alert("Failed to load Face AI models. Please try again later.");
    } finally {
      setIsModelLoading(false);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsSearching(true);
    
    // Preview the uploaded image
    const imageUrl = URL.createObjectURL(file);
    setSearchImagePreview(imageUrl);

    try {
      // 1. Get descriptor for uploaded face
      const uploadedImgElement = await faceapi.bufferToImage(file);
      const detection = await faceapi.detectSingleFace(uploadedImgElement)
                                     .withFaceLandmarks()
                                     .withFaceDescriptor();
      
      if (!detection) {
        alert("No face detected in the uploaded image. Please try a clearer selfie.");
        setIsSearching(false);
        return;
      }

      const targetDescriptor = detection.descriptor;
      
      // 2. Scan all gallery images
      const matches: string[] = [];
      const threshold = 0.5; // distance threshold (lower is stricter)

      for (const url of images) {
        try {
          // Fetch image as blob to avoid CORS if possible, though external URLs might block
          const imgElement = await faceapi.fetchImage(url);
          const results = await faceapi.detectAllFaces(imgElement)
                                       .withFaceLandmarks()
                                       .withFaceDescriptors();
          
          for (const res of results) {
            const distance = faceapi.euclideanDistance(targetDescriptor, res.descriptor);
            if (distance < threshold) {
              matches.push(url);
              break; // Found a match, move to next image
            }
          }
        } catch (e) {
          console.warn(`Could not process image ${url} for faces. It might have CORS restrictions.`);
        }
      }

      setFilteredImages(matches);

    } catch (error) {
      console.error(error);
      alert("An error occurred during face search.");
    } finally {
      setIsSearching(false);
    }
  };

  const resetSearch = () => {
    setSearchImagePreview(null);
    setFilteredImages(images);
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 min-h-[500px]">
      
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4 border-b border-slate-100 dark:border-slate-700 pb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">Photo Gallery</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{images.length} photos available</p>
        </div>

        {/* Search by Face Toggle */}
        {!searchMode ? (
          <button 
            onClick={loadModels}
            disabled={isModelLoading}
            className="flex items-center gap-2 bg-purple-100 text-purple-700 hover:bg-purple-200 px-6 py-2.5 rounded-full font-semibold transition-colors w-full md:w-auto justify-center disabled:opacity-50"
          >
            {isModelLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ScanFace className="w-5 h-5" />}
            {isModelLoading ? 'Loading AI...' : 'Search by Face'}
          </button>
        ) : (
          <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800 p-3 rounded-2xl border border-slate-200 dark:border-slate-700 w-full md:w-auto">
            {searchImagePreview ? (
              <div className="flex items-center gap-3">
                <img src={searchImagePreview} alt="Search target" className="w-10 h-10 rounded-full object-cover border-2 border-purple-200" />
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Found {filteredImages.length} matches</span>
                  <button onClick={resetSearch} className="text-xs text-rose-500 font-medium hover:underline text-left">Clear Search</button>
                </div>
              </div>
            ) : (
              <>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-xl font-medium text-sm hover:bg-purple-700 transition-colors"
                >
                  <Camera className="w-4 h-4" /> Upload Selfie
                </button>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                />
              </>
            )}
            <button onClick={() => { setSearchMode(false); resetSearch(); }} className="text-slate-400 hover:text-slate-600 dark:text-slate-300 ml-auto md:ml-0 p-1">
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      {isSearching ? (
        <div className="flex flex-col items-center justify-center py-20">
          <ScanFace className="w-16 h-16 text-purple-400 animate-pulse mb-4" />
          <h3 className="text-xl font-bold text-slate-700 dark:text-slate-200">Scanning faces...</h3>
          <p className="text-slate-500 dark:text-slate-400">Comparing your selfie with {images.length} photos.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredImages.map((url, index) => (
              <div key={index} className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 aspect-square bg-slate-100 dark:bg-slate-800 hover:shadow-lg transition-shadow cursor-pointer">
                <img 
                  src={url} 
                  alt={`Gallery ${index}`} 
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'https://via.placeholder.com/400?text=Image+Unavailable';
                  }}
                />
              </div>
            ))}
          </div>

          {filteredImages.length === 0 && (
            <div className="py-20 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-3xl">
              <ImageIcon className="w-16 h-16 mb-4 opacity-50" />
              <h3 className="text-lg font-bold text-slate-600 dark:text-slate-300">No photos found</h3>
              <p className="text-sm">Try uploading a different selfie or clearing the search.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};
