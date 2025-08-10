import React, { useRef, useEffect } from 'react';
import mapboxgl, { LngLatLike, Marker, Popup } from 'mapbox-gl';
import MapboxDraw from '@mapbox/mapbox-gl-draw';
import 'mapbox-gl/dist/mapbox-gl.css';
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css';
import { fromBlob } from 'geotiff';
import * as turf from '@turf/turf';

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
}

const emptyGeoJSON: GeoJSON.FeatureCollection<GeoJSON.Geometry> = {
  type: 'FeatureCollection',
  features: [],
};

const svgIcons = {
    vor: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width='32' height='32' fill='white' color='white'><circle cx="16" cy="14" r="2" fill="currentColor"/><path fill="currentColor" d="m29.868 10.504l-4-7a1 1 0 0 0-1.383-.361L19.723 6h-7.446L7.515 3.143a1 1 0 0 0-1.383.36l-4 7a1 1 0 0 0 .353 1.354l4.776 2.866L11 21.266V27a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-5.734l3.739-6.543l4.776-2.866a1 1 0 0 0 .353-1.353M18.848 21h-5.696l-4.576-8.008L11.429 8h9.142l2.853 4.992Z"/></svg>`,
    ndb: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width='32' height='32' color='white'><path fill="currentColor" d="M16 24a8 8 0 1 1 8-8a8.01 8.01 0 0 1-8 8m0-14a6 6 0 1 0 6 6a6.007 6.007 0 0 0-6-6"/><circle cx="16" cy="16" r="2" fill="currentColor"/><circle cx="16" cy="4" r="2" fill="currentColor"/><circle cx="16" cy="28" r="2" fill="currentColor"/><circle cx="28" cy="16" r="2" fill="currentColor"/><circle cx="4" cy="16" r="2" fill="currentColor"/><circle cx="7.515" cy="7.515" r="2" fill="currentColor"/><circle cx="24.485" cy="24.485" r="2" fill="currentColor"/><circle cx="24.485" cy="7.515" r="2" fill="currentColor"/><circle cx="7.515" cy="24.485" r="2" fill="currentColor"/></svg>`,
    apt: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width='32' height='32' color='white'><path fill="currentColor" d="M30 14h-2.18A12.01 12.01 0 0 0 18 4.18V2h-4v2.18A12.01 12.01 0 0 0 4.18 14H2v4h2.18A12.01 12.01 0 0 0 14 27.82V30h4v-2.18A12.01 12.01 0 0 0 27.82 18H30ZM16 26a10 10 0 1 1 10-10a10.01 10.01 0 0 1-10 10"/></svg>`,
    fix: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14" width='32' height='32' color='white'><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="M.827 6.533L5.011 5.01L6.533.827a.497.497 0 0 1 .934 0L8.99 5.011l4.184 1.522a.497.497 0 0 1 0 .934L8.989 8.99l-1.522 4.184a.497.497 0 0 1-.934 0L5.01 8.989L.827 7.467a.497.497 0 0 1 0-.934"/></svg>`,
    elev: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width='32' height='32' color='white'><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m8 3l4 8l5-5l5 15H2z"/></svg>`,
    vfi: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14" width='32' height='32' color='white'><path fill="currentColor" fill-rule="evenodd" d="M7.935.655c-.318-.873-1.552-.873-1.87 0L4.622 4.622L.655 6.065c-.873.318-.873 1.552 0 1.87l3.967 1.443l1.443 3.967c.318.873 1.552.873 1.87 0l1.443-3.967l3.967-1.443c.873-.318.873-1.552 0-1.87L9.378 4.622z" clip-rule="evenodd"/></svg>`,
    txi: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14" width='32' height='32' color='white'><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="M7 4.5H2.5l-2-2l2-2H7m0 7h4.5l2-2l-2-2H7m0 7H2.5l-2-2l2-2H7m0-6v13"/></svg>`,
    gts: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width='32' height='32' color='white'><path fill="currentColor" d="M232 208h-18.31L153.42 34.75A16 16 0 0 0 138.31 24h-20.62a16 16 0 0 0-15.11 10.74L42.31 208H24a8 8 0 0 0 0 16h208a8 8 0 0 0 0-16M95.43 104h65.14l16.7 48H78.73Z"/></svg>`,
};
const customIconTypes = Object.keys(svgIcons);

const getCustomDrawStyles = () => {
    const styles = MapboxDraw.lib.theme;

    // Define the base line style with the new condition
    const lineStyle = {
        "line-color": [
            "case",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "APRON"]], "#FEE685",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "BUILDING"]], "gray",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "COAST"]], "#1447E6",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "DANGER"]], "red",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "PIER"]], "#FEE685",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "PROHIBIT"]], "#FF6467",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "RESTRICT"]], "#E17100",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "RUNWAY"]], "#8200DB",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "STOPBAR"]], "red",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "TAXI_CENTER"]], "#FFD230",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "TAXIWAY"]], "white",
            ["==", ["get", "user_type"], "rwy"], "purple",
            ["==", ["get", "user_type"], "vrt"], "#79716B",
            ["==", ["get", "user_type"], "awh"], "darkgray",
            ["==", ["get", "user_type"], "awl"], "lightgray",
            ["==", ["get", "user_type"], "mva"], "#FB64B6",
            ["==", ["get", "user_type"], "airspace"], "#62748E",
            ["==", ["get", "user_type"], "tfl"], "#3bb2d0",
            ["==", ["get", "user_type"], "geo"], "#3bb2d0",
            ["==", ["get", "user_type"], "sid"], "#9AE600",
            ["==", ["get", "user_type"], "str"], "#00D3F2",
            "#fbbd23" // Cor padrão
        ],
        "line-width": [
            "case",
            ["==", ["get", "user_type"], "sid"], 5,
            ["==", ["get", "user_type"], "str"], 5,
            2
        ],
        "line-opacity": [
            "case",
            ["==", ["get", "user_type"], "sid"], 0.5,
            ["==", ["get", "user_type"], "str"], 0.5,
            1
        ],
    };

    styles.forEach(style => {
        if (style.id === 'gl-draw-point-inactive' || style.id === 'gl-draw-point-stroke-inactive') {
            style.paint['circle-opacity'] = ["case", ["in", "user_type", ...customIconTypes], 0, 1];
        }
        if (style.id.includes('gl-draw-line')) { // Aplica a todas as camadas de linha
            style.paint['line-color'] = lineStyle["line-color"];
            style.paint['line-width'] = lineStyle["line-width"];
            style.paint['line-opacity'] = lineStyle["line-opacity"];
        }
        // Aplica o fill-color personalizado para polígonos TFL
        if (style.id === 'gl-draw-polygon-fill-inactive' || style.id === 'gl-draw-polygon-fill-active') {
            style.paint['fill-color'] = [
                "case",
                ["all", ["==", ["get", "user_type"], "tfl"], ["has", "user_fill-color"]], ["get", "user_fill-color"],
                "#fbbd23" // Cor padrão para polígonos
            ];
            style.paint['fill-opacity'] = [
                "case",
                ["all", ["==", ["get", "user_type"], "tfl"], ["==", ["get", "user_fill-color-clear"], true]], 0, // Transparente se fill-color-clear for verdadeiro
                ["all", ["==", ["get", "user_type"], "tfl"], ["has", "user_fill-color"]], 0.5, // 50% de opacidade se a cor de preenchimento for definida
                0.1 // Opacidade padrão para polígonos
            ];
        }
        // Aplica o stroke-color e stroke-width personalizados para polígonos TFL
        if (style.id === 'gl-draw-polygon-stroke-inactive' || style.id === 'gl-draw-polygon-stroke-active') {
            style.paint['line-color'] = [
                "case",
                ["all", ["==", ["get", "user_type"], "tfl"], ["has", "user_stroke-color"]], ["get", "user_stroke-color"],
                "#fbbd23" // Cor padrão da borda
            ];
            style.paint['line-width'] = [
                "case",
                ["all", ["==", ["get", "user_type"], "tfl"], ["has", "user_stroke-width"]], ["get", "user_stroke-width"],
                2 // Largura padrão da borda
            ];
        }
    });

    styles.push({
        "id": "gl-draw-point-custom-icon",
        "type": "symbol",
        "filter": ["all", ["==", "$type", "Point"], ["in", "user_type", ...customIconTypes]],
        "layout": {
            "icon-image": ["match", ["get", "user_type"], ...customIconTypes.flatMap(type => [type, `icon-${type}`]), ""],
            "icon-size": 0.75,
            "icon-allow-overlap": true
        }
    });

    return styles;
};

const loadImages = (map: mapboxgl.Map) => {
    const promises = Object.entries(svgIcons).map(([name, svgString]) => {
        return new Promise<void>((resolve, reject) => {
            const img = new Image(32, 32);
            img.onload = () => {
                if (!map.hasImage(`icon-${name}`)) {
                    map.addImage(`icon-${name}`, img);
                }
                resolve();
            };
            img.onerror = reject;
            img.src = "data:image/svg+xml;base64," + btoa(svgString);
        });
    });
    return Promise.all(promises);
};

function Map({ tiffBlob, onMapLoad, isMeasuring, setIsMeasuring, tiffOpacity, setIsLoading, mapProjection, kmlGeoJson, setDraw }: MapProps) {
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
      
      map.current.addSource('measure-line-source', { type: 'geojson', data: emptyGeoJSON });
      map.current.addLayer({ id: 'measure-line-layer', type: 'line', source: 'measure-line-source', paint: { 'line-color': '#fbbd23', 'line-width': 3, 'line-dasharray': [2, 2] }});
      map.current.addSource('circle-fill-source', { type: 'geojson', data: emptyGeoJSON });
      map.current.addLayer({ id: 'circle-fill-layer', type: 'fill', source: 'circle-fill-source', paint: { 'fill-color': '#fbbd23', 'fill-opacity': 0.1, 'fill-outline-color': '#fbbd23' }});
      
      map.current.addSource('feature-labels-source', { type: 'geojson', data: emptyGeoJSON });
      map.current.addLayer({
          id: 'feature-labels-layer',
          type: 'symbol',
          source: 'feature-labels-source',
          layout: {
              'text-field': ['get', 'name'],
              'text-font': ['Open Sans Regular'],
              'text-size': 12,
              'text-anchor': 'top',
              'text-offset': [0, 1.5],
              'text-allow-overlap': false
          },
          paint: {
              'text-color': '#ffffff',
              'text-halo-color': '#000000',
              'text-halo-width': 1.5
          }
      });
      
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
        sourceLine?.setData(line);
        if (tempPopup.current) tempPopup.current.remove();
        const popup = new Popup({ closeButton: false, anchor: 'bottom-left', className: 'temporary-distance-popup' })
          .setLngLat(e.lngLat)
          .setHTML(`<strong>Segmento:</strong> ${segmentDistance.toFixed(1)} nm<br><strong>Total:</strong> ${totalDistance.toFixed(1)} nm<br><strong>Mag:</strong> ${magneticBearing.toFixed(1)}°`)
          .addTo(map.current!);
        tempPopup.current = popup;
        const segmentDistanceMeters = turf.distance(lastPoint as turf.helpers.Position, endPoint, { units: 'meters' });
        const circlePolygon = turf.circle(lastPoint as [number, number], segmentDistanceMeters / 1000, { units: 'kilometers' });
        const circleSource = map.current?.getSource('circle-fill-source') as mapboxgl.GeoJSONSource;
        circleSource?.setData(circlePolygon);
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
            // If there's only one segment, the bearing might be undefined without a secondLastPoint
            const secondLastPoint = linePoints.current.length > 1 ? linePoints.current[linePoints.current.length - 2] : null;
            let finalMagneticBearing = 0;
            if (secondLastPoint) {
                const finalTrueBearing = turf.bearing(secondLastPoint, lastPoint);
                finalMagneticBearing = (finalTrueBearing + magneticDeclination.current + 360) % 360;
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
        map.current.getCanvas().style.cursor = 'crosshair';
        map.current.on('click', handleMapClick);
        map.current.on('mousemove', handleMouseMove);
        map.current.on('dblclick', handleMapDblClick);
    } else {
        map.current.getCanvas().style.cursor = '';
        map.current.off('click', handleMapClick);
        map.current.off('mousemove', handleMouseMove);
        map.current.off('dblclick', handleMapDblClick);
    }

    return () => {
        if (map.current) {
            map.current.getCanvas().style.cursor = '';
            map.current.off('click', handleMapClick);
            map.current.off('mousemove', handleMouseMove);
            map.current.off('dblclick', handleMapDblClick);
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
