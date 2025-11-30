import React, { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './CenterMap.css'

// Fix for default marker icon in Leaflet
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const CenterMap = ({ centers }) => {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markersRef = useRef([])

  useEffect(() => {
    if (!mapRef.current) return

    // Initialize map - Center of Tunisia
    if (!mapInstanceRef.current) {
      const map = L.map(mapRef.current, {
        zoomControl: true,
        attributionControl: true,
        zoomAnimation: false, // Disable zoom animation during initialization
        fadeAnimation: false, // Disable fade animation during initialization
      }).setView([34.0, 9.0], 7, { animate: false }) // Center of Tunisia without animation

      const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
    }).addTo(map)

    mapInstanceRef.current = map
      
      // Wait for tiles to load before allowing fitBounds
      tileLayer.on('load', () => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current._tilesLoaded = true
        }
      })
    }

    const map = mapInstanceRef.current

    // Wait for map to be ready before manipulating it
    const updateMap = () => {
      if (!map || !mapRef.current) return

      // Ensure map container has size
      const container = mapRef.current
      if (container.offsetWidth === 0 || container.offsetHeight === 0) {
        // Container not visible yet, try again later
        setTimeout(updateMap, 100)
        return
      }

      // Invalidate size to ensure map knows its dimensions
      try {
        map.invalidateSize()
      } catch (error) {
        console.error('Error invalidating size:', error)
      }

      // Clear existing markers
      markersRef.current.forEach((marker) => {
        try {
          if (map.hasLayer(marker)) {
            map.removeLayer(marker)
          }
        } catch (error) {
          console.error('Error removing marker:', error)
        }
      })
      markersRef.current = []

    // Add markers for centers with coordinates
      const validCenters = centers.filter((center) => center.latitude && center.longitude)
      
      validCenters.forEach((center) => {
        try {
          const marker = L.marker([center.latitude, center.longitude])
          .addTo(map)
            .bindPopup(
              `<div style="text-align: center;">
                <b>${center.name || 'Unnamed Center'}</b><br>
                <small>📍 ${center.address || 'No address'}</small><br>
                <small>🏙️ ${center.city || 'No city'}</small>
              </div>`
            )
          markersRef.current.push(marker)
        } catch (error) {
          console.error('Error adding marker:', error)
      }
    })

      // Fit map to show all markers - only if map is ready
      const fitMapToBounds = () => {
        if (!map || !map._loaded || !mapRef.current) return false
        
        const container = mapRef.current
        if (!container || container.offsetWidth === 0 || container.offsetHeight === 0) {
          return false
        }
        
        // Check if map pane exists and is ready
        if (!map._panes || !map._panes.mapPane) {
          return false
        }
        
        // Check if mapPane has a valid position
        try {
          const mapPane = map._panes.mapPane
          if (!mapPane || !mapPane.style) {
            return false
          }
          // Check if the pane is actually in the DOM
          if (!mapPane.parentElement) {
            return false
          }
        } catch (e) {
          return false
        }
        
        return true
      }

      // Function to actually perform the fitBounds operation
      const performFitBounds = () => {
        if (!fitMapToBounds()) {
          return false
        }
        
        try {
          // Stop any ongoing animations first
          if (map._zoomAnim) {
            try {
              map.stop()
            } catch (e) {
              // Ignore errors when stopping
            }
          }
          
          // Invalidate size first
          map.invalidateSize()
          
          // Wait for invalidateSize to complete
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              try {
                if (!map || !map._loaded || !mapRef.current) return
                
                // Final check before fitting bounds
                if (!map._panes || !map._panes.mapPane || !map._panes.mapPane.parentElement) {
                  return
                }
                
                if (validCenters.length > 0) {
                  const bounds = validCenters.map((c) => [c.latitude, c.longitude])
      if (bounds.length > 0) {
                    // Create a LatLngBounds object
                    const latLngBounds = L.latLngBounds(bounds)
                    // Disable animation to avoid transition issues
                    map.fitBounds(latLngBounds, { 
                      padding: [50, 50], 
                      maxZoom: 12,
                      animate: false 
                    })
      }
                } else {
                  map.setView([34.0, 9.0], 7, { animate: false })
                }
              } catch (error) {
                console.error('Error fitting bounds:', error)
                // Don't try to set default view if fitBounds failed
              }
            })
          })
          
          return true
        } catch (error) {
          console.error('Error in fitMapToBounds:', error)
          return false
        }
      }

      // Wait for map to be fully ready before fitting bounds
      const tryFitBounds = () => {
        if (fitMapToBounds()) {
          // Use whenReady to ensure map is completely initialized
          if (map._loaded) {
            performFitBounds()
          } else {
            map.whenReady(() => {
              setTimeout(() => {
                performFitBounds()
              }, 100)
            })
          }
        } else {
          // Map not ready, wait and retry
          setTimeout(() => {
            if (map._loaded) {
              tryFitBounds()
            }
          }, 200)
        }
      }
      
      // Wait a bit before trying to fit bounds to ensure DOM is ready
      setTimeout(() => {
        tryFitBounds()
      }, 100)
    }

    // Wait for map to be ready
    if (map._loaded) {
      updateMap()
    } else {
      map.whenReady(() => {
        updateMap()
      })
    }

    return () => {
      // Cleanup markers on unmount
      markersRef.current.forEach((marker) => {
        try {
          if (mapInstanceRef.current && mapInstanceRef.current.hasLayer(marker)) {
            mapInstanceRef.current.removeLayer(marker)
          }
        } catch (error) {
          console.error('Error cleaning up marker:', error)
        }
      })
      markersRef.current = []
    }
  }, [centers])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [])

  return <div ref={mapRef} className="center-map" />
}

export default CenterMap

