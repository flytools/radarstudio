import React, { useRef, useEffect } from 'react';
import mapboxgl, { LngLatLike, Marker, Popup } from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css';
import { fromBlob } from 'geotiff';
import * as turf from '@turf/turf';
import MapboxDraw from '@mapbox/mapbox-gl-draw';
import { generateTextCoordinates } from '../utils/labelUtils';
import { getCustomDrawStyles, loadImages, setupInitialMapLayers } from '../utils/mapUtils';


mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

interface MapProps {
  tiffBlob: Blob | null;
  onMapLoad: (map: mapboxgl.Map) => void;
  isMeasuring: boolean;
  setIsMeasuring: (isMeasuring: boolean) => void;
  tiffOpacity: number;
  setIsLoading: (isLoading: boolean) => void;
  mapProjection: 'mercator' | 'globe';
  kmlGeoJson: GeoJSON.FeatureCollection | null;
  setDraw: (draw: MapboxDraw) => void;
  temporaryLabel: LabelProperties | null;
  setTemporaryLabel: React.Dispatch<React.SetStateAction<LabelProperties | null>>;
  onAddLabel: (features: GeoJSON.Feature<GeoJSON.LineString>[]) => void;
}

const emptyGeoJSON: GeoJSON.FeatureCollection<GeoJSON.Geometry> = {
  type: 'FeatureCollection',
  features: [],
};


function Map({ tiffBlob, onMapLoad, isMeasuring, setIsMeasuring, tiffOpacity, setIsLoading, mapProjection, kmlGeoJson, setDraw, temporaryLabel, setTemporaryLabel, onAddLabel }: MapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const drawInstance = useRef<MapboxDraw | null>(null);
  
  const linePoints = useRef<LngLatLike[]>([]);
  const activeMarkers = useRef<Marker[]>([]);
  const tempPopup = useRef<Popup | null>(null);
  const segmentPopups = useRef<Popup[]>([]);
  const magneticDeclination = useRef<number>(0);

  useEffect(() => {
    if (map.current || !mapContainer.current) return;
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/satellite-v9',
      center: [-40.389, -3.665],
      zoom: 3,
      projection: 'globe'
    });
    
    map.current.on('load', async () => {
      if (!map.current) return;
      
      onMapLoad?.(map.current);

      try {
        await loadImages(map.current);

        const draw = new MapboxDraw({
          displayControlsDefault: false,
          controls: {},
          userProperties: true,
          styles: getCustomDrawStyles(),
        });
        drawInstance.current = draw;
        setDraw(draw);
        map.current.addControl(draw);

      } catch (error) {
        console.error("Falha ao carregar os ícones SVG customizados:", error);
      }
      
      setupInitialMapLayers(map.current, emptyGeoJSON);
      
      map.current.setFog({
        color: 'rgb(186, 210, 235)',
        'high-color': 'rgb(36, 92, 223)',
        'horizon-blend': 0.02,
        'space-color': 'rgb(11, 11, 25)',
        'star-intensity': 0.6
      });
    });

  }, [onMapLoad, setDraw]);
  
  useEffect(() => { if (map.current) map.current.setProjection(mapProjection); }, [mapProjection]);

  useEffect(() => {
    if (map.current && map.current.isStyleLoaded()) {
        const source = map.current.getSource('feature-labels-source') as mapboxgl.GeoJSONSource;
        if (source) {
            source.setData(kmlGeoJson || emptyGeoJSON);
        }
    }
  }, [kmlGeoJson]);

  useEffect(() => {
    if (!map.current || !map.current.isStyleLoaded()) return;

    const lineSourceId = 'temporary-label-line-source';
    const lineLayerId = 'temporary-label-line-layer';
    const pointSourceId = 'temporary-label-point-source';
    const pointLayerId = 'temporary-label-point-layer';
    let isDragging = false;
    
    const onDrag = (e: mapboxgl.MapMouseEvent) => {
        if (!isDragging || !temporaryLabel) return;
        const newCoords = e.lngLat;
        const newLon = newCoords.lng;
        const newLat = newCoords.lat;
        const rotation = parseFloat(temporaryLabel.rotation);
        
        let text = temporaryLabel.text;
        
        const sizeInDegrees = temporaryLabel.size / 60;

        const { features: rotatedFeatures } = generateTextCoordinates(
          text, newLon, newLat, sizeInDegrees, rotation, {
            arrowLeft: temporaryLabel.arrowLeft,
            arrowRight: temporaryLabel.arrowRight,
            topLine: temporaryLabel.topLine,
            baseLine: temporaryLabel.baseLine,
          }
        );
        
        const newGeojsonLine: GeoJSON.FeatureCollection = {
            type: 'FeatureCollection',
            features: rotatedFeatures,
        };

        const newGeojsonPoint: GeoJSON.FeatureCollection = {
            type: 'FeatureCollection',
            features: [{
                type: 'Feature',
                properties: {},
                geometry: {
                    type: 'Point',
                    coordinates: [newLon, newLat],
                }
            }]
        };
        
        const existingLineSource = map.current?.getSource(lineSourceId) as mapboxgl.GeoJSONSource;
        if (existingLineSource) {
            existingLineSource.setData(newGeojsonLine);
        }
        const existingPointSource = map.current?.getSource(pointSourceId) as mapboxgl.GeoJSONSource;
        if (existingPointSource) {
            existingPointSource.setData(newGeojsonPoint);
        }
    };
    
    const onDragEnd = (e: mapboxgl.MapMouseEvent) => {
        if (!isDragging || !map.current) return;
        isDragging = false;
        map.current.getCanvas().style.cursor = '';
        map.current.off('mousemove', onDrag);
        map.current.off('mouseup', onDragEnd);
        
        const newCoords = e.lngLat;
        setTemporaryLabel(prev => prev ? {
            ...prev,
            latitude: newCoords.lat.toFixed(6),
            longitude: newCoords.lng.toFixed(6)
        } : null);
    };

    const onMouseDown = (e: mapboxgl.MapMouseEvent) => {
        const features = map.current?.queryRenderedFeatures(e.point, { layers: [pointLayerId] });
        if (!features || !features.length || !map.current) return;
        e.preventDefault();
        isDragging = true;
        map.current.getCanvas().style.cursor = 'grabbing';
        map.current.on('mousemove', onDrag);
        map.current.on('mouseup', onDragEnd);
    };
    
    if (map.current) {
        map.current.off('mousedown', pointLayerId, onMouseDown);
    }
    
    if (temporaryLabel && temporaryLabel.latitude && temporaryLabel.longitude) {
      const lat = parseFloat(temporaryLabel.latitude);
      const lon = parseFloat(temporaryLabel.longitude);
      const rotation = parseFloat(temporaryLabel.rotation);

      if (isNaN(lat) || isNaN(lon) || isNaN(rotation)) {
        if (map.current.getLayer(lineLayerId)) map.current.removeLayer(lineLayerId);
        if (map.current.getSource(lineSourceId)) map.current.removeSource(lineSourceId);
        if (map.current.getLayer(pointLayerId)) map.current.removeLayer(pointLayerId);
        if (map.current.getSource(pointSourceId)) map.current.removeSource(pointSourceId);
        return;
      }
      
      const text = temporaryLabel.text;
      
      const sizeInDegrees = temporaryLabel.size / 60;
      
      const { features: rotatedFeatures } = generateTextCoordinates(
          text, lon, lat, sizeInDegrees, rotation, {
            arrowLeft: temporaryLabel.arrowLeft,
            arrowRight: temporaryLabel.arrowRight,
            topLine: temporaryLabel.topLine,
            baseLine: temporaryLabel.baseLine,
          }
      );
      
      const geojsonLine: GeoJSON.FeatureCollection = {
        type: 'FeatureCollection',
        features: rotatedFeatures,
      };

      const geojsonPoint: GeoJSON.FeatureCollection = {
        type: 'FeatureCollection',
        features: [{
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'Point',
              coordinates: [lon, lat],
            }
        }]
      };

      const existingLineSource = map.current.getSource(lineSourceId) as mapboxgl.GeoJSONSource;
      if (!existingLineSource) {
        map.current.addSource(lineSourceId, {
          type: 'geojson',
          data: geojsonLine,
        });
        map.current.addLayer({
          id: lineLayerId,
          type: 'line',
          source: lineSourceId,
          paint: {
            'line-color': '#ff0000',
            'line-width': 2,
            'line-dasharray': [2, 1]
          }
        });
      } else {
        existingLineSource.setData(geojsonLine);
      }

      const existingPointSource = map.current.getSource(pointSourceId) as mapboxgl.GeoJSONSource;
      if (!existingPointSource) {
        map.current.addSource(pointSourceId, {
          type: 'geojson',
          data: geojsonPoint,
        });
        map.current.addLayer({
          id: pointLayerId,
          type: 'circle',
          source: pointSourceId,
          paint: {
            'circle-color': '#00ff00',
            'circle-radius': 5,
          }
        });
        
        if(map.current){
            map.current.on('mouseenter', pointLayerId, () => {
                map.current.getCanvas().style.cursor = 'grab';
            });
            map.current.on('mouseleave', pointLayerId, () => {
                map.current.getCanvas().style.cursor = '';
            });
            map.current.on('mousedown', pointLayerId, onMouseDown);
        }

      } else {
        existingPointSource.setData(geojsonPoint);
      }
    } else {
      if (map.current.getLayer(lineLayerId)) map.current.removeLayer(lineLayerId);
      if (map.current.getSource(lineSourceId)) map.current.removeSource(lineSourceId);
      if (map.current.getLayer(pointLayerId)) map.current.removeLayer(pointLayerId);
      if (map.current.getSource(pointSourceId)) map.current.removeSource(pointSourceId);
    }

    return () => {
      if (map.current) {
        map.current.off('mousedown', pointLayerId, onMouseDown);
        map.current.off('mousemove', onDrag);
        map.current.off('mouseup', onDragEnd);
        if (map.current.getLayer(lineLayerId)) map.current.removeLayer(lineLayerId);
        if (map.current.getSource(lineSourceId)) map.current.removeSource(lineSourceId);
        if (map.current.getLayer(pointLayerId)) map.current.removeLayer(pointLayerId);
        if (map.current.getSource(pointSourceId)) map.current.removeSource(pointSourceId);
      }
    };
  }, [map.current, temporaryLabel, onAddLabel]);

  useEffect(() => {
    if (!map.current) return;

    const cleanupMeasurement = () => {
        if (!map.current) return;
        activeMarkers.current.forEach(marker => marker.remove());
        activeMarkers.current = [];
        segmentPopups.current.forEach(popup => popup.remove());
        segmentPopups.current = [];
        if (tempPopup.current) {
            tempPopup.current.remove();
            tempPopup.current = null;
        }
        const sourceLine = map.current.getSource('measure-line-source') as mapboxgl.GeoJSONSource;
        if (sourceLine) sourceLine.setData(emptyGeoJSON);
        const sourceCircle = map.current.getSource('circle-fill-source') as mapboxgl.GeoJSONSource;
        if (sourceCircle) sourceCircle.setData(emptyGeoJSON);
        linePoints.current = [];
        magneticDeclination.current = 0;
    };

    const handleMouseMove = (e: mapboxgl.MapMouseEvent) => {
        if (linePoints.current.length === 0) return;
        const endPoint = [e.lngLat.lng, e.lngLat.lat];
        const allPoints = [...linePoints.current, endPoint];
        const line = turf.lineString(allPoints as turf.helpers.Position[]);
        const lastPoint = linePoints.current[linePoints.current.length - 1];
        const segmentDistance = turf.distance(lastPoint as turf.helpers.Position, endPoint, { units: 'nauticalmiles' });
        const totalDistance = turf.length(line, { units: 'nauticalmiles' });
        const trueBearing = turf.bearing(lastPoint, endPoint);
        const magneticBearing = (trueBearing + magneticDeclination.current + 360) % 360;
        const sourceLine = map.current?.getSource('measure-line-source') as mapboxgl.GeoJSONSource;
        if (sourceLine) sourceLine.setData(line);
        if (tempPopup.current) tempPopup.current.remove();
        const popup = new Popup({ closeButton: false, anchor: 'bottom-left', className: 'temporary-distance-popup' })
          .setLngLat(e.lngLat)
          .setHTML(`<strong>Segmento:</strong> ${segmentDistance.toFixed(1)} nm<br><strong>Total:</strong> ${totalDistance.toFixed(1)} nm<br><strong>Mag:</strong> ${magneticBearing.toFixed(1)}°`)
          .addTo(map.current!);
        tempPopup.current = popup;
        const segmentDistanceMeters = turf.distance(lastPoint as turf.helpers.Position, endPoint, { units: 'meters' });
        const circlePolygon = turf.circle(lastPoint as [number, number], segmentDistanceMeters / 1000, { units: 'kilometers' });
        const circleSource = map.current?.getSource('circle-fill-source') as mapboxgl.GeoJSONSource;
        if (circleSource) circleSource.setData(circlePolygon);
    };

    const handleMapClick = async (e: mapboxgl.MapMouseEvent) => {
        e.preventDefault();
        const coords: LngLatLike = [e.lngLat.lng, e.lngLat.lat];
        if (linePoints.current.length === 0) {
            linePoints.current.push(coords);
            const startMarker = new Marker({ color: '#fbbd23' }).setLngLat(coords).addTo(map.current!);
            activeMarkers.current.push(startMarker);
            try {
                const latitude = Array.isArray(coords) ? coords[1] : coords.lat;
                const longitude = Array.isArray(coords) ? coords[0] : coords.lng;
                const hemisphereLat = latitude > 0 ? 'N' : 'S';
                const hemisphereLon = longitude > 0 ? 'E' : 'W';
                const url = `https://www.ngdc.noaa.gov/geomag-web/calculators/calculateDeclination?browserRequest=true&magneticComponent=d&key=zNEw7&lat1=${Math.abs(latitude)}&lat1Hemisphere=${hemisphereLat}&lon1=${Math.abs(longitude)}&lon1Hemisphere=${hemisphereLon}&model=WMM&startYear=2025&startMonth=8&startDay=4&resultFormat=json`;
                const response = await fetch(url);
                if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                const data = await response.json();
                if (data?.result?.length > 0) magneticDeclination.current = data.result[0].declination;
            } catch (error) { console.error("Erro ao buscar declinação magnética:", error); }
            if( (Array.isArray(coords) ? coords[0] : coords.lng) < 0) magneticDeclination.current *= -1;
        } else {
            const lastPoint = linePoints.current[linePoints.current.length - 1];
            linePoints.current.push(coords);
            const intermediateMarker = new Marker({ color: '#fbbd23' }).setLngLat(coords).addTo(map.current!);
            activeMarkers.current.push(intermediateMarker);
            const sourceLine = map.current?.getSource('measure-line-source') as mapboxgl.GeoJSONSource;
            const line = turf.lineString(linePoints.current as turf.helpers.Position[]);
            sourceLine?.setData(line);
            const segmentMidpoint = turf.midpoint(lastPoint, coords);
            const segmentDistanceNM = turf.distance(lastPoint as turf.helpers.Position, coords as turf.helpers.Position, { units: 'nauticalmiles' });
            const trueBearing = turf.bearing(lastPoint, coords);
            const magneticBearing = (trueBearing + magneticDeclination.current + 360) % 360;
            let angle = trueBearing - 90;
            if (angle > 90 || angle < -90) angle += 180;
            const segmentPopup = new Popup({ closeButton: false, closeOnClick: false, anchor: 'center', className: 'segment-popup-container' })
            .setLngLat(segmentMidpoint.geometry.coordinates as LngLatLike)
            .setHTML(`<div class="segment-label" style="transform: rotate(${angle}deg);"> ${segmentDistanceNM.toFixed(1)} nm<br>Mag: ${magneticBearing.toFixed(1)}°</div>`)
            .addTo(map.current!);
            segmentPopups.current.push(segmentPopup);
        }
    };

    const handleMapDblClick = (e: mapboxgl.MapMouseEvent) => {
        e.preventDefault();
        if (linePoints.current.length > 1) {
            const finalLine = turf.lineString(linePoints.current as turf.helpers.Position[]);
            const totalDistance = turf.length(finalLine, { units: 'nauticalmiles' });
            const lastPoint = linePoints.current[linePoints.current.length - 1];
            const secondLastPoint = linePoints.current.length > 1 ? linePoints.current[linePoints.current.length - 2] : null;
            if (secondLastPoint) {
                const finalTrueBearing = turf.bearing(secondLastPoint, lastPoint);
                const finalMagneticBearing = (finalTrueBearing + magneticDeclination.current + 360) % 360;
            }

            const finalCoords = linePoints.current[linePoints.current.length - 1];
            if (tempPopup.current) { tempPopup.current.remove(); tempPopup.current = null; }
            new Popup({ closeButton: false, anchor: 'bottom', className: 'final-distance-popup' })
              .setLngLat(finalCoords)
              .setHTML(`<strong>Distância Total:</strong><br>${totalDistance.toFixed(1)} nm`)
              .addTo(map.current!);
        }
        setIsMeasuring(false);
    };

    if (isMeasuring) {
        if (map.current.getLayer('circle-fill-layer')) {
            map.current.moveLayer('circle-fill-layer');
        }
        if (map.current.getLayer('measure-line-layer')) {
            map.current.moveLayer('measure-line-layer');
        }

        cleanupMeasurement();
        if (map.current) map.current.getCanvas().style.cursor = 'crosshair';
        if (map.current) map.current.on('click', handleMapClick);
        if (map.current) map.current.on('mousemove', handleMouseMove);
        if (map.current) map.current.on('dblclick', handleMapDblClick);
    } else {
        if (map.current) map.current.getCanvas().style.cursor = '';
        if (map.current) map.current.off('click', handleMapClick);
        if (map.current) map.current.off('mousemove', handleMouseMove);
        if (map.current) map.current.off('dblclick', handleMapDblClick);
    }

    return () => {
        if (map.current) {
            map.current.getCanvas().style.cursor = '';
            map.current.off('click', handleMapClick);
            if (map.current) map.current.off('mousemove', handleMouseMove);
            if (map.current) map.current.off('dblclick', handleMapDblClick);
        }
    };
  }, [isMeasuring, setIsMeasuring]);

  useEffect(() => {
    if (!map.current || !tiffBlob) return;

    const renderTiff = async () => {
      setIsLoading(true);
      
      if (map.current!.getLayer('geotiff-layer')) {
        map.current!.removeLayer('geotiff-layer');
      }
      if (map.current!.getSource('geotiff-source')) {
        map.current!.removeSource('geotiff-source');
      }

      const tiff = await fromBlob(tiffBlob);
      const image = await tiff.getImage();
      const bbox = image.getBoundingBox();
      const width = image.getWidth();
      const height = image.getHeight();
      
      const rasters = await image.readRasters();
      const hasColor = rasters.length >= 3;
      const pixelDataLength = rasters[0].length;
      
      const imageData = new ImageData(width, height);
      for (let i = 0; i < pixelDataLength; i++) {
        if (hasColor) {
          imageData.data[i * 4] = rasters[0][i];
          imageData.data[i * 4 + 1] = rasters[1][i];
          imageData.data[i * 4 + 2] = rasters[2][i];
          imageData.data[i * 4 + 3] = 255;
        } else {
          imageData.data[i * 4] = rasters[0][i];
          imageData.data[i * 4 + 1] = rasters[0][i];
          imageData.data[i * 4 + 2] = rasters[0][i];
          imageData.data[i * 4 + 3] = 255;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.putImageData(imageData, 0, 0);
        const dataURL = canvas.toDataURL();

        map.current!.addSource('geotiff-source', {
          type: 'image',
          url: dataURL,
          coordinates: [
            [bbox[0], bbox[3]],
            [bbox[2], bbox[3]],
            [bbox[2], bbox[1]],
            [bbox[0], bbox[1]]
          ]
        });

        const layers = map.current!.getStyle().layers;
        let firstSymbolId;
        for (const layer of layers) {
          if (layer.type === 'symbol') {
            firstSymbolId = layer.id;
            break;
          }
        }

        map.current!.addLayer({
          id: 'geotiff-layer',
          type: 'raster',
          source: 'geotiff-source',
          paint: {
            'raster-opacity': tiffOpacity
          }
        }, firstSymbolId);

        if (map.current!.getLayer('circle-fill-layer')) {
          map.current!.moveLayer('circle-fill-layer');
        }
        if (map.current!.getLayer('measure-line-layer')) {
          map.current!.moveLayer('measure-line-layer');
        }

        map.current!.fitBounds([
          [bbox[0], bbox[1]],
          [bbox[2], bbox[3]]
        ]);
        
        setIsLoading(false);
      }
    };

    renderTiff();
  }, [tiffBlob, tiffOpacity, setIsLoading]);

  return ( <div ref={mapContainer} className="h-full w-full" /> );
}

export default Map;