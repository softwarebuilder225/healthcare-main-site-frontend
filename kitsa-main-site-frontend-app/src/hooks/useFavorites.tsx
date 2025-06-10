import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "react-toastify";
import { updateSavedSite } from "@/app/api/user/saved-sites";

export const useFavorites = () => {
  const [favoritedSites, setFavoritedSites] = useState<Set<number | string>>(new Set());

  // Refs to prevent duplicate operations
  const isUpdatingRef = useRef(false);
  const toastShownRef = useRef<Set<number>>(new Set());
  const pendingSitesRef = useRef<Array<{ id: number; is_saved?: boolean }>>([]);
  const processingRef = useRef(false);

  // Initialize favorites from localStorage on mount
  useEffect(() => {
    try {
      const cached = localStorage.getItem("client-favorites-cache");
      if (cached) {
        const parsed = JSON.parse(cached);
        const favorites = new Set<number | string>();

        Object.entries(parsed).forEach(([key, value]) => {
          if (value === true) {
            favorites.add(key);
          }
        });

        setFavoritedSites(favorites);
      }
    } catch (error) {
      console.warn("Error loading favorites from localStorage:", error);
    }
  }, []);

  // Process pending sites updates in a separate effect
  useEffect(() => {
    if (pendingSitesRef.current.length > 0 && !processingRef.current) {
      processingRef.current = true;

      const sitesToProcess = [...pendingSitesRef.current];
      pendingSitesRef.current = [];

      setFavoritedSites((prev) => {
        const updated = new Set(prev);
        let changed = false;

        sitesToProcess.forEach((site) => {
          if (site.is_saved === true && !updated.has(site.id)) {
            updated.add(site.id);
            changed = true;
          }
        });

        if (changed) {
          updateLocalStorageCache(updated);
        }

        processingRef.current = false;
        return changed ? updated : prev;
      });
    }
  });

  // Update localStorage cache when favorites change
  const updateLocalStorageCache = useCallback((favorites: Set<number | string>) => {
    try {
      const cacheObject: Record<string, boolean> = {};
      favorites.forEach((id) => {
        cacheObject[String(id)] = true;
      });
      localStorage.setItem("client-favorites-cache", JSON.stringify(cacheObject));
    } catch (error) {
      console.warn("Error saving favorites to localStorage:", error);
    }
  }, []);

  // Toggle favorite status
  const toggleFavorite = useCallback(async (siteId: number, event: React.MouseEvent) => {
    // Prevent event propagation
    event.stopPropagation();

    // Prevent duplicate operations
    if (isUpdatingRef.current) {
      return;
    }

    isUpdatingRef.current = true;

    // Find all heart buttons for this site and apply loading state
    const heartButtons = document.querySelectorAll(
      `.favorite-button[data-site-id="${siteId}"]`
    );

    heartButtons.forEach((button) => {
      button.classList.add("opacity-50", "pointer-events-none");
    });

    try {
      const user = localStorage.getItem("user-data");
      const token = localStorage.getItem("auth-token");

      if (!token) {
        toast.error("You need to be logged in to save sites");
        return;
      }

      const response = await updateSavedSite({
        user_id: user ? parseInt(JSON.parse(user).id) || 0 : 0,
        site_id: siteId,
      });

      if (response.status !== "success") {
        throw new Error(response?.message || "Failed to update favorite status");
      }

      // Update local state
      setFavoritedSites((prev) => {
        const updated = new Set(prev);
        const wasAlreadyFavorited = updated.has(siteId);

        if (wasAlreadyFavorited) {
          updated.delete(siteId);
        } else {
          updated.add(siteId);
        }

        // Update localStorage cache
        updateLocalStorageCache(updated);

        // Show success message only once per operation
        if (!toastShownRef.current.has(siteId)) {
          toastShownRef.current.add(siteId);

          toast.success(
            wasAlreadyFavorited
              ? "Site removed from saved sites"
              : "Site added to saved sites"
          );

          // Clear the toast ref after a delay to allow future operations
          setTimeout(() => {
            toastShownRef.current.delete(siteId);
          }, 1000);
        }

        return updated;
      });
    } catch (error) {
      console.error("Error toggling favorite:", error);
      toast.error(
        error instanceof Error ? error.message : "An error occurred while updating saved sites"
      );
    } finally {
      // Remove loading state from buttons
      heartButtons.forEach((button) => {
        button.classList.remove("opacity-50", "pointer-events-none");
      });

      // Reset updating flag
      isUpdatingRef.current = false;
    }
  }, []);

  // Queue sites for processing - this doesn't trigger immediate state updates
  const updateFavoritesFromSites = useCallback((sites: Array<{ id: number; is_saved?: boolean }>) => {
    // Just queue the sites for processing, don't update state immediately
    pendingSitesRef.current = sites;
  }, []);

  return {
    favoritedSites,
    toggleFavorite,
    updateFavoritesFromSites,
  };
};