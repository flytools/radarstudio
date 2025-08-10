import React, { useState, useEffect, useRef } from 'react';
import Map from './components/Map';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Toolbar from './components/Toolbar';
import EditButtons from './components/EditButtons';
import { Loader2 } from 'lucide-react';
import Cookies from 'js-cookie';
import { v4 as uuidv4 } from 'uuid';
import togeojson from '@mapbox/togeojson';
import MapboxDraw from '@mapbox/mapbox-gl-draw';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import * as turf from '@turf/turf';
import { convertToDMS, convertToVTX, generateDashedCoords, dmsToDecimal, dmsToDecimalV2 } from './utils/gisUtils';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

type GeoJSONFeatureCollection = GeoJSON.FeatureCollection<GeoJSON.Geometry>;

function App() {
  const initialProjection = (Cookies.get('mapProjection') as 'mercator' | 'globe') || 'globe';
  const [tiffBlob, setTiffBlob] = useState<Blob | null>(null);
  const [sidebarView, setSidebarView] = useState<string | null>(null);
  const [mapInstance, setMapInstance] = useState<mapboxgl.Map | null>(null);
  const [isMeasuring, setIsMeasuring] = useState(false);
  const [tiffOpacity, setTiffOpacity] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [mapProjection, setMapProjection] = useState<'mercator' | 'globe'>(initialProjection);
  const [isFullScreen, setIsFullScreen] = useState(false);
  
  const [kmlGeoJson, setKmlGeoJson] = useState<GeoJSONFeatureCollection | null>({ type: 'FeatureCollection', features: [] });
  const [selectedFeature, setSelectedFeature] = useState<GeoJSON.Feature | null>(null);
  const [activeSidebarTab, setActiveSidebarTab] = useState('Input');
  const [exportOutput, setExportOutput] = useState('');
  const [drawType, setDrawType] = useState('general');

  const [draw, setDraw] = useState<MapboxDraw | null>(null);

  const kmlInputRef = useRef<HTMLInputElement>(null);
  const tiffInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const onFeatureSelect = (feature: GeoJSON.Feature | null) => {
    if (!feature) {
      setSelectedFeature(null);
      return;
    }
    const featureId = feature.id;
    const currentFeatures = draw?.getAll().features || kmlGeoJson?.features || [];
    if (featureId) {
      const featureFromState = currentFeatures.find(f => f.id === featureId);
      setSelectedFeature(featureFromState || null);
    } else {
      setSelectedFeature(feature);
    }
    setActiveSidebarTab('Options');
  };

  useEffect(() => {
    if (mapInstance && draw) {
      const handleDrawCreate = (e) => {
        const newFeature = e.features[0];
        draw.setFeatureProperty(newFeature.id, 'type', drawType);
        draw.setFeatureProperty(newFeature.id, 'name', `Feature #${newFeature.id.substring(0, 5)}`);
        const data = draw.getAll();
        setKmlGeoJson(data as GeoJSONFeatureCollection);
        setSelectedFeature(newFeature);
        setActiveSidebarTab('Options');
      };
      const handleDrawUpdateOrDelete = () => {
        const data = draw.getAll();
        setKmlGeoJson(data as GeoJSONFeatureCollection);
      };
      const handleSelectionChange = (e) => {
        if (e.features.length > 0) {
            onFeatureSelect(e.features[0] as GeoJSON.Feature);
        } else {
            onFeatureSelect(null);
        }
      };
      mapInstance.on('draw.create', handleDrawCreate);
      mapInstance.on('draw.delete', handleDrawUpdateOrDelete);
      mapInstance.on('draw.update', handleDrawUpdateOrDelete);
      mapInstance.on('draw.selectionchange', handleSelectionChange);
      return () => {
        if (mapInstance.getStyle()) {
          mapInstance.off('draw.create', handleDrawCreate);
          mapInstance.off('draw.delete', handleDrawUpdateOrDelete);
          mapInstance.off('draw.update', handleDrawUpdateOrDelete);
          mapInstance.off('draw.selectionchange', handleSelectionChange);
        }
      };
    }
  }, [mapInstance, draw, drawType]);

  const showUploader = () => {
    setSidebarView('uploader');
    setActiveSidebarTab('Input');
  };

  const handleShowExportForm = () => {
    setSidebarView('export-form');
    setActiveSidebarTab('Input');
  };

  const handleRemoveTiff = () => {
    // Usar um modal personalizado em vez de window.confirm
    const confirmRemoval = window.confirm("Tem certeza de que deseja remover a imagem .tif do mapa?");
    if (confirmRemoval) {
      if (mapInstance?.getLayer('geotiff-layer')) {
        mapInstance.removeLayer('geotiff-layer');
      }
      if (mapInstance?.getSource('geotiff-source')) {
        mapInstance.removeSource('geotiff-source');
      }
      setTiffBlob(null);
      setSidebarView(null);
      toast.info(".tif image removed.");
    }
  };

  const handleClearWorkspace = () => {
    // Usar um modal personalizado em vez de window.confirm
    const confirmClear = window.confirm("Tem certeza de que deseja limpar todo o espaço de trabalho? Esta ação não pode ser desfeita.");
    if (confirmClear) {
      handleRemoveTiff();
      draw?.deleteAll();
      setKmlGeoJson({ type: 'FeatureCollection', features: [] });
      setSelectedFeature(null);
      setSidebarView(null);
      setActiveSidebarTab('Input');
      setExportOutput('');
      toast.info("Workspace cleared.");
    }
  };
  
  useKeyboardShortcuts({
    onImport: () => importInputRef.current?.click(),
    onOpenKml: () => kmlInputRef.current?.click(),
    onOpenTif: () => {
        showUploader();
        tiffInputRef.current?.click();
    },
    onExport: handleShowExportForm,
    onClear: handleClearWorkspace,
  });

  const handleGenerateExport = (formState: any) => {
    const featuresToExport = draw?.getAll().features || [];
    if (!featuresToExport || featuresToExport.length === 0) {
        toast.warn("No features to export.");
        return;
    }
    const { 
        exportDestination, 
        replaceProperties, 
        colorAttribute, 
        dashInterval, 
        dashIntervalValue,
        prefix,
        useNameAsPrefix,
        polygonType,
        polygonTypeValue,
        fillColor,
        strokeColor,
        strokeWidth,
        fillColorClear
    } = formState;

    let finalOutput = '';

    if (exportDestination === 'VTX FILE') {
        let vtxString = '';
        featuresToExport.forEach(feature => {
            let coords = [];
            const geometry = feature.geometry;

            if (geometry.type === 'Point') {
                coords = [geometry.coordinates];
            } else if (geometry.type === 'LineString') {
                coords = geometry.coordinates;
            } else if (geometry.type === 'Polygon') {
                coords = geometry.coordinates[0];
            }

            for (const point of coords) {
                const lat_vtx = convertToVTX(point[1], 'lat');
                const lon_vtx = convertToVTX(point[0], 'lon');
                vtxString += `${lat_vtx} ${lon_vtx}\n`;
            }
        });
        finalOutput = vtxString.trim();
    } else {
        const outputParts = [];
        featuresToExport.forEach(feature => {
            let featureString = `//${feature.properties?.name || 'Unnamed Feature'}\n`;

            if (exportDestination === 'FILLCOLOR') {
                if (feature.geometry.type !== 'Polygon') return;

                let displayPolygonType = polygonType;
                if (polygonType === 'DYNAMIC') {
                    displayPolygonType = polygonTypeValue;
                }

                let styleLine = `${displayPolygonType};${fillColor};${strokeWidth};${strokeColor}`;

                if (!fillColorClear) {
                    styleLine += ';1';
                }
                
                styleLine += ';\n';
                featureString += styleLine;

                const coords = feature.geometry.coordinates[0];
                for (const point of coords) {
                    const lat_dms = convertToDMS(point[1], 'lat');
                    const lon_dms = convertToDMS(point[0], 'lon');
                    featureString += `${lat_dms};${lon_dms};\n`;
                }

            } else if (exportDestination === 'OTHER') {
                if (feature.geometry.type === 'Point') return;
                let coords = [];
                const geometry = feature.geometry;

                if (geometry.type === 'LineString') {
                    coords = geometry.coordinates;
                } else if (geometry.type === 'Polygon') {
                    coords = geometry.coordinates[0];
                }
                
                let linePrefix = '';
                if (useNameAsPrefix) {
                    linePrefix = feature.properties?.name || '';
                } else if (prefix) {
                    linePrefix = prefix;
                }

                for (const point of coords) {
                    const lat_dms = convertToDMS(point[1], 'lat');
                    const lon_dms = convertToDMS(point[0], 'lon');
                    
                    if (linePrefix) {
                        featureString += `${linePrefix};${lat_dms};${lon_dms};\n`;
                    } else {
                        featureString += `${lat_dms};${lon_dms};\n`;
                    }
                }

            } else { // GEO
                if (feature.geometry.type === 'Point') return;
                let initialCoords = [];
                if (feature.geometry.type === 'LineString') {
                    initialCoords = feature.geometry.coordinates;
                } else if (feature.geometry.type === 'Polygon') {
                    initialCoords = feature.geometry.coordinates[0];
                }

                if (initialCoords.length < 2) return;

                const isDashed = exportDestination === 'GEO' && dashInterval;
                const finalCoords = isDashed ? generateDashedCoords(initialCoords, dashIntervalValue) : initialCoords;
                
                const loopStep = isDashed ? 2 : 1;

                for (let i = 0; i < finalCoords.length - 1; i += loopStep) {
                    const pointA = finalCoords[i];
                    const pointB = finalCoords[i + 1];

                    if (!pointB) break;

                    const latA_dms = convertToDMS(pointA[1], 'lat');
                    const lonA_dms = convertToDMS(pointA[0], 'lon');
                    const latB_dms = convertToDMS(pointB[1], 'lat');
                    const lonB_dms = convertToDMS(pointB[0], 'lon');

                    const attr = replaceProperties
                        ? colorAttribute
                        : feature.properties?.['color-attribute'] || '';
                    
                    let segmentString = `${latA_dms};${lonA_dms};${latB_dms};${lonB_dms}`;
                    
                    if (attr) {
                        segmentString += `;${attr}`;
                    }
                    
                    segmentString += ';\n';
                    featureString += segmentString;
                }
            }
            
            outputParts.push(featureString);
        });
        finalOutput = outputParts.join('\n');
    }

    setExportOutput(finalOutput);
    setActiveSidebarTab('Output');
    toast.success("Data exported successfully!");
  };
  
  const handleExportOutputChange = (value: string) => {
    setExportOutput(value);
  };

  const handleFileSelected = (file: File) => {
    setTiffBlob(file);
    setSidebarView('uploader');
    setActiveSidebarTab('Input');
  };
  
  const handleKmlFileSelect = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        const kmlString = event.target.result as string;
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(kmlString, "text/xml");
        const geojsonData = togeojson.kml(xmlDoc) as GeoJSONFeatureCollection;
        const flattenedFeatures: GeoJSON.Feature[] = [];
        geojsonData.features.forEach(feature => {
            if (feature.geometry.type === 'GeometryCollection') {
                (feature.geometry as GeoJSON.GeometryCollection).geometries.forEach(geometry => {
                    flattenedFeatures.push({ type: 'Feature', properties: { ...feature.properties }, geometry: geometry });
                });
            } else {
                flattenedFeatures.push(feature as GeoJSON.Feature);
            }
        });
        geojsonData.features = flattenedFeatures;
        geojsonData.features.forEach((feature) => {
          const newId = uuidv4();
          if (!feature.properties) feature.properties = {};
          feature.properties = { ...feature.properties, name: feature.properties.name || `Feature #${newId.substring(0, 5)}`, type: 'general' };
          feature.id = newId;
        });
        const newFeatures = [...(kmlGeoJson?.features || []), ...geojsonData.features];
        const newGeoJson = { type: 'FeatureCollection', features: newFeatures } as GeoJSONFeatureCollection;
        setKmlGeoJson(newGeoJson);
        if(draw) {
            draw.set(newGeoJson);
            if (mapInstance && newGeoJson.features.length > 0) {
              const bbox = turf.bbox(newGeoJson);
              mapInstance.fitBounds([[bbox[0], bbox[1]], [bbox[2], bbox[3]]], { padding: 50, duration: 1000 });
            }
        }
        setSidebarView(null);
        setActiveSidebarTab('Input');
        setSelectedFeature(null);
      }
    };
    reader.readAsText(file);
  };

  const handleImportFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    let newFeatures: GeoJSON.Feature[] = [];
    
    // Helper function to find coordinates of a point feature by name
    const findPointCoordinatesByName = (name: string): [number, number] | null => {
      const allCurrentFeatures = draw?.getAll().features || kmlGeoJson?.features || [];
      const foundPoint = allCurrentFeatures.find(
        (f) => f.properties?.name === name && f.geometry.type === 'Point'
      );
      return foundPoint?.geometry.type === 'Point' ? (foundPoint.geometry.coordinates as [number, number]) : null;
    };

    // Helper to resolve coordinates for SID files
    const resolveSidCoordinates = (latInput: string, lonInput: string, existingFeatures: GeoJSON.Feature[]): [number, number] | null => {
        const isLatWord = /^[a-zA-Z]{3}$/.test(latInput) || /^[a-zA-Z]{5}$/.test(latInput);
        const isLonWord = /^[a-zA-Z]{3}$/.test(lonInput) || /^[a-zA-Z]{5}$/.test(lonInput);

        let resolvedLat: number | null = null;
        let resolvedLon: number | null = null;

        // Try to resolve as word first
        if (isLatWord && isLonWord) {
            if (latInput !== lonInput) {
                console.warn(`Inconsistência em linha SID: latitude e longitude são palavras diferentes ('${latInput}', '${lonInput}') mas deveriam ser o mesmo ponto. Pulando.`);
                return null;
            }
            const coords = existingFeatures.find(f => f.properties?.name === latInput && f.geometry.type === 'Point')?.geometry as GeoJSON.Point;
            if (coords) {
                resolvedLon = coords.coordinates[0];
                resolvedLat = coords.coordinates[1];
            } else {
                console.warn(`Ponto de referência '${latInput}' não encontrado.`);
                return null;
            }
        } else if (isLatWord) {
            const coords = existingFeatures.find(f => f.properties?.name === latInput && f.geometry.type === 'Point')?.geometry as GeoJSON.Point;
            if (coords) {
                resolvedLon = coords.coordinates[0];
                resolvedLat = coords.coordinates[1];
            } else {
                console.warn(`Ponto de referência '${latInput}' não encontrado.`);
                return null;
            }
        } else if (isLonWord) {
            const coords = existingFeatures.find(f => f.properties?.name === lonInput && f.geometry.type === 'Point')?.geometry as GeoJSON.Point;
            if (coords) {
                resolvedLon = coords.coordinates[0];
                resolvedLat = coords.coordinates[1];
            } else {
                console.warn(`Ponto de referência '${lonInput}' não encontrado.`);
                return null;
            }
        }

        // If not resolved as a word, try to parse as DMS
        // Only attempt parsing if not already resolved and not a word that failed lookup
        if (resolvedLat === null && !isLatWord) {
            resolvedLat = dmsToDecimal(latInput);
        }
        if (resolvedLon === null && !isLonWord) {
            resolvedLon = dmsToDecimal(lonInput);
        }

        if (resolvedLat === null || resolvedLon === null) {
            return null;
        }
        return [resolvedLon, resolvedLat];
    };

    // Helper to resolve coordinates for STR files
    const resolveStrCoordinates = (latInput: string, lonInput: string, existingFeatures: GeoJSON.Feature[]): [number, number] | null => {
        const isLatWord = /^[a-zA-Z]{3}$/.test(latInput) || /^[a-zA-Z]{5}$/.test(latInput);
        const isLonWord = /^[a-zA-Z]{3}$/.test(lonInput) || /^[a-zA-Z]{5}$/.test(lonInput);

        let resolvedLat: number | null = null;
        let resolvedLon: number | null = null;

        // Try to resolve as word first
        if (isLatWord && isLonWord) {
            if (latInput !== lonInput) {
                console.warn(`Inconsistência em linha STR: latitude e longitude são palavras diferentes ('${latInput}', '${lonInput}') mas deveriam ser o mesmo ponto. Pulando.`);
                return null;
            }
            const coords = existingFeatures.find(f => f.properties?.name === latInput && f.geometry.type === 'Point')?.geometry as GeoJSON.Point;
            if (coords) {
                resolvedLon = coords.coordinates[0];
                resolvedLat = coords.coordinates[1];
            } else {
                console.warn(`Ponto de referência '${latInput}' não encontrado.`);
                return null;
            }
        } else if (isLatWord) {
            const coords = existingFeatures.find(f => f.properties?.name === latInput && f.geometry.type === 'Point')?.geometry as GeoJSON.Point;
            if (coords) {
                resolvedLon = coords.coordinates[0];
                resolvedLat = coords.coordinates[1];
            } else {
                console.warn(`Ponto de referência '${latInput}' não encontrado.`);
                return null;
            }
        } else if (isLonWord) {
            const coords = existingFeatures.find(f => f.properties?.name === lonInput && f.geometry.type === 'Point')?.geometry as GeoJSON.Point;
            if (coords) {
                resolvedLon = coords.coordinates[0];
                resolvedLat = coords.coordinates[1];
            } else {
                console.warn(`Ponto de referência '${lonInput}' não encontrado.`);
                return null;
            }
        }

        // If not resolved as a word, try to parse as DMS
        // Only attempt parsing if not already resolved and not a word that failed lookup
        if (resolvedLat === null && !isLatWord) {
            resolvedLat = dmsToDecimal(latInput);
        }
        if (resolvedLon === null && !isLonWord) {
            resolvedLon = dmsToDecimal(lonInput);
        }

        if (resolvedLat === null || resolvedLon === null) {
            return null;
        }
        return [resolvedLon, resolvedLat];
    };


    Array.from(files).forEach(file => {
        const reader = new FileReader();
        const extension = file.name.split('.').pop()?.toLowerCase();
        reader.onload = (e) => {
            const content = e.target?.result as string;
            const lines = content.split('\n');
            const airspaceLines: { [key: string]: [number, number][] } = {}; // Used for airspace, awl, awh
            const mvaLineSegments: { [key: string]: { coords: [number, number][], description: string, fontSize: number } } = {}; // Dedicated for MVA 'T' lines
            
            let currentSidLineCoords: [number, number][] = [];
            let currentSidLineInformation: string | null = null;
            let currentSidLineName: string | null = null; // To store the name from the point feature for the line

            let currentStrLineCoords: [number, number][] = [];
            let currentStrLineInformation: string | null = null;
            let currentStrLineName: string | null = null; // To store the name from the point feature for the line

            const finalizeSidLine = () => {
                if (currentSidLineCoords.length > 1) {
                    const newId = uuidv4();
                    newFeatures.push({
                        type: 'Feature',
                        id: newId,
                        geometry: { type: 'LineString', coordinates: currentSidLineCoords },
                        properties: {
                            id: newId,
                            type: 'sid',
                            name: currentSidLineName || `SID Line ${newId.substring(0, 5)}`,
                            information: currentSidLineInformation,
                        }
                    });
                } else if (currentSidLineCoords.length === 1 && currentSidLineInformation) {
                    // Duplicate the single coordinate to form a valid line string if information exists
                    const newId = uuidv4();
                    newFeatures.push({
                        type: 'Feature',
                        id: newId,
                        geometry: { type: 'LineString', coordinates: [currentSidLineCoords[0], currentSidLineCoords[0]] },
                        properties: {
                            id: newId,
                            type: 'sid',
                            name: currentSidLineName || `SID Line ${newId.substring(0, 5)}`,
                            information: currentSidLineInformation,
                        }
                    });
                }
                currentSidLineCoords = []; // Always clear after finalizing
            };

            const finalizeStrLine = () => {
                if (currentStrLineCoords.length > 1) {
                    const newId = uuidv4();
                    newFeatures.push({
                        type: 'Feature',
                        id: newId,
                        geometry: { type: 'LineString', coordinates: currentStrLineCoords },
                        properties: {
                            id: newId,
                            type: 'str',
                            name: currentStrLineName || `Str Line ${newId.substring(0, 5)}`,
                            information: currentStrLineInformation,
                        }
                    });
                } else if (currentStrLineCoords.length === 1 && currentStrLineInformation) {
                    // Duplicate the single coordinate to form a valid line string if information exists
                    const newId = uuidv4();
                    newFeatures.push({
                        type: 'Feature',
                        id: newId,
                        geometry: { type: 'LineString', coordinates: [currentStrLineCoords[0], currentStrLineCoords[0]] },
                        properties: {
                            id: newId,
                            type: 'str',
                            name: currentStrLineName || `Str Line ${newId.substring(0, 5)}`,
                            information: currentStrLineInformation,
                        }
                    });
                }
                currentStrLineCoords = []; // Always clear after finalizing
            };

            if (extension === 'ap' || extension === 'apt') {
                lines.forEach(line => {
                    if (!line.trim() || line.startsWith('//')) return;
                    const parts = line.split(';').map(p => p.trim());
                    if (parts.length < 6) return;
                    const [name, elevation, transitionAltitude, latDMS, lonDMS, airfieldName, hideTag, installationType] = parts;
                    const lat = dmsToDecimal(latDMS);
                    const lon = dmsToDecimal(lonDMS);
                    if (lat !== null && lon !== null) {
                        const newId = uuidv4();
                        newFeatures.push({
                            type: 'Feature',
                            id: newId,
                            geometry: { type: 'Point', coordinates: [lon, lat] },
                            properties: {
                                id: newId, type: 'apt', name: name || 'Airport', elevation: parseInt(elevation, 10) || 0,
                                'transition-altitude': parseInt(transitionAltitude, 10) || 0, 'airfield-name': airfieldName || '',
                                'hide-tag': hideTag === '1', 'installation-type': installationType || '0',
                            }
                        });
                    }
                });
            } else if (['airspace', 'artcc', 'acchigh', 'acclow'].includes(extension || '')) {
                lines.forEach(line => {
                    if (!line.trim() || line.startsWith('//')) return;
                    const parts = line.split(';').map(p => p.trim());
                    if (parts.length < 4) return;
                    const [featureType, name, latDMS, lonDMS] = parts;
                    const lat = dmsToDecimalV2(latDMS);
                    const lon = dmsToDecimalV2(lonDMS);
                    if (lat === null || lon === null) return;
                    if (featureType === 'L') {
                        const newId = uuidv4();
                        newFeatures.push({
                            type: 'Feature',
                            id: newId,
                            geometry: { type: 'Point', coordinates: [lon, lat] },
                            properties: { id: newId, type: 'airspace', name }
                        });
                    } else if (featureType === 'T') {
                        if (!airspaceLines[name]) airspaceLines[name] = [];
                        airspaceLines[name].push([lon, lat]);
                    }
                });
                for (const name in airspaceLines) {
                    if (airspaceLines[name].length > 1) {
                        const newId = uuidv4();
                        newFeatures.push({
                            type: 'Feature',
                            id: newId,
                            geometry: { type: 'LineString', coordinates: airspaceLines[name] },
                            properties: { id: newId, type: 'airspace', name }
                        });
                    }
                }
            } else if (extension === 'elev') {
                lines.forEach(line => {
                    if (!line.trim() || line.startsWith('//')) return;

                    const parts = line.split(';').map(p => p.trim());
                    if (parts.length < 4) return;

                    const [name, latDMS, lonDMS, elevation, text] = parts;

                    const lat = dmsToDecimalV2(latDMS);
                    const lon = dmsToDecimalV2(lonDMS);

                    if (lat !== null && lon !== null) {
                        const newId = uuidv4();
                        newFeatures.push({
                            type: 'Feature',
                            id: newId,
                            geometry: { type: 'Point', coordinates: [lon, lat] },
                            properties: {
                                id: newId,
                                type: 'elev',
                                name: name || 'Elevation Point',
                                elevation: parseInt(elevation, 10) || 0,
                                text: text || '',
                            }
                        });
                    }
                });
            } else if (extension === 'fix') {
                lines.forEach(line => {
                    if (!line.trim() || line.startsWith('//')) return;

                    const parts = line.split(';').map(p => p.trim());
                    if (parts.length < 5) return;

                    const [name, latDMS, lonDMS, fixType, fixIsBoundary] = parts;

                    const lat = dmsToDecimal(latDMS);
                    const lon = dmsToDecimal(lonDMS);

                    if (lat !== null && lon !== null) {
                        const newId = uuidv4();
                        newFeatures.push({
                            type: 'Feature',
                            id: newId,
                            geometry: { type: 'Point', coordinates: [lon, lat] },
                            properties: {
                                id: newId,
                                type: 'fix',
                                name: name || 'Fix',
                                'fix-type': fixType || '0',
                                'fix-is-boundary': fixIsBoundary || '0',
                            }
                        });
                    }
                });
            } else if (extension === 'vor') {
                lines.forEach(line => {
                    if (!line.trim() || line.startsWith('//')) return;
                    const parts = line.split(';').map(p => p.trim());
                    if (parts.length < 4) return;
                    const [name, frequency, latDMS, lonDMS, visibility, vorType, tacanChannel] = parts;
                    const lat = dmsToDecimal(latDMS);
                    const lon = dmsToDecimal(lonDMS);
                    if (lat !== null && lon !== null) {
                        const newId = uuidv4();
                        newFeatures.push({
                            type: 'Feature',
                            id: newId,
                            geometry: { type: 'Point', coordinates: [lon, lat] },
                            properties: {
                                id: newId, type: 'vor', name: name || 'VOR', frequency: frequency || '000.00',
                                visibility: visibility || '0', 'vor-type': vorType || '0', 'tacan-channel': tacanChannel || ''
                            }
                        });
                    }
                });
            } else if (extension === 'ndb') {
                lines.forEach(line => {
                    if (!line.trim() || line.startsWith('//')) return;
                    const parts = line.split(';').map(p => p.trim());
                    if (parts.length < 4) return;
                    const [name, frequency, latDMS, lonDMS, visibility] = parts;
                    const lat = dmsToDecimal(latDMS);
                    const lon = dmsToDecimal(lonDMS);
                    if (lat !== null && lon !== null) {
                        const newId = uuidv4();
                        newFeatures.push({
                            type: 'Feature',
                            id: newId,
                            geometry: { type: 'Point', coordinates: [lon, lat] },
                            properties: {
                                id: newId, type: 'ndb', name: name || 'NDB', frequency: frequency || '000.0', visibility: visibility || '0'
                            }
                        });
                    }
                });
            } else if (extension === 'gts') {
                lines.forEach(line => {
                    if (!line.trim() || line.startsWith('//')) return;
                    const parts = line.split(';').map(p => p.trim());
                    if (parts.length < 4) return;
                    const [name, airportIcao, latDMS, lonDMS, gateType] = parts;
                    const lat = dmsToDecimal(latDMS);
                    const lon = dmsToDecimal(lonDMS);
                    if (lat !== null && lon !== null) {
                        const newId = uuidv4();
                        newFeatures.push({
                            type: 'Feature',
                            id: newId,
                            geometry: { type: 'Point', coordinates: [lon, lat] },
                            properties: {
                                id: newId, type: 'gts', name: name || 'Gate', 'airport-icao': airportIcao || '', 'gate-type': gateType || 'G'
                            }
                        });
                    }
                });
            } else if (extension === 'txi') {
                lines.forEach(line => {
                    if (!line.trim() || line.startsWith('//')) return;
                    const parts = line.split(';').map(p => p.trim());
                    if (parts.length < 4) return;
                    const [name, airportIcao, latDMS, lonDMS] = parts;
                    const lat = dmsToDecimal(latDMS);
                    const lon = dmsToDecimal(lonDMS);
                    if (lat !== null && lon !== null) {
                        const newId = uuidv4();
                        newFeatures.push({
                            type: 'Feature',
                            id: newId,
                            geometry: { type: 'Point', coordinates: [lon, lat] },
                            properties: {
                                id: newId, type: 'txi', name: name || 'Label', 'airport-icao': airportIcao || ''
                            }
                        });
                    }
                });
            } else if (extension === 'vfi') {
                lines.forEach(line => {
                    if (!line.trim() || line.startsWith('//')) return;
                    const parts = line.split(';').map(p => p.trim());
                    if (parts.length < 4) return;
                    const [name, altitude, latDMS, lonDMS, fixType] = parts;
                    const lat = dmsToDecimal(latDMS);
                    const lon = dmsToDecimal(lonDMS);
                    if (lat !== null && lon !== null) {
                        const newId = uuidv4();
                        newFeatures.push({
                            type: 'Feature',
                            id: newId,
                            geometry: { type: 'Point', coordinates: [lon, lat] },
                            properties: {
                                id: newId, type: 'vfi', name: name || 'VFR Fix', altitude: parseInt(altitude, 10) || 0, 'fix-type': fixType || '0'
                            }
                        });
                    }
                });
            } else if (extension === 'rw' || extension === 'rwy') {
                lines.forEach(line => {
                    if (!line.trim() || line.startsWith('//')) return;
                    const parts = line.split(';').map(p => p.trim());
                    if (parts.length < 11) return;
                    
                    const [
                        name, primaryRunwayNumber, oppositeRunwayNumber,
                        primaryRunwayElevation, oppositeRunwayElevation,
                        primaryRunwayCourse, oppositeRunwayCourse,
                        latDMS1, lonDMS1, latDMS2, lonDMS2
                    ] = parts;

                    const lat1 = dmsToDecimal(latDMS1);
                    const lon1 = dmsToDecimal(lonDMS1);
                    const lat2 = dmsToDecimal(latDMS2);
                    const lon2 = dmsToDecimal(lonDMS2);

                    if (lat1 !== null && lon1 !== null && lat2 !== null && lon2 !== null) {
                        const newId = uuidv4();
                        newFeatures.push({
                            type: 'Feature',
                            id: newId,
                            geometry: { type: 'LineString', coordinates: [[lon1, lat1], [lon2, lat2]] },
                            properties: {
                                id: newId, type: 'rwy', name: name || 'Runway',
                                'primary-runway-number': primaryRunwayNumber || '',
                                'opposite-runway-number': oppositeRunwayNumber || '',
                                'primary-runway-elevation': parseInt(primaryRunwayElevation, 10) || 0,
                                'opposite-runway-elevation': parseInt(oppositeRunwayElevation, 10) || 0,
                                'primary-runway-course': parseInt(primaryRunwayCourse, 10) || 0,
                                'opposite-runway-course': parseInt(oppositeRunwayCourse, 10) || 0,
                            }
                        });
                    }
                });
            } else if (extension === 'vrt') {
                let currentVrtName: string | null = null;
                let currentVrtCoords: [number, number][] = [];

                lines.forEach(line => {
                    if (!line.trim() || line.startsWith('//')) return;
                    
                    const parts = line.split(';').map(p => p.trim());
                    if (parts.length < 3) return;
                    
                    const [name, latDMS, lonDMS] = parts;
                    const lat = dmsToDecimal(latDMS);
                    const lon = dmsToDecimal(lonDMS);

                    if (lat !== null && lon !== null) {
                        if (name !== currentVrtName) {
                            if (currentVrtName && currentVrtCoords.length > 1) {
                                const newId = uuidv4();
                                newFeatures.push({
                                    type: 'Feature',
                                    id: newId,
                                    geometry: { type: 'LineString', coordinates: currentVrtCoords },
                                    properties: { id: newId, type: 'vrt', name: currentVrtName }
                                });
                            }
                            currentVrtCoords = [];
                            currentVrtName = name;
                        }
                        currentVrtCoords.push([lon, lat]);
                    }
                });

                if (currentVrtName && currentVrtCoords.length > 1) {
                    const newId = uuidv4();
                    newFeatures.push({
                        type: 'Feature',
                        id: newId,
                        geometry: { type: 'LineString', coordinates: currentVrtCoords },
                        properties: { id: newId, type: 'vrt', name: currentVrtName }
                    });
                }
            } else if (extension === 'geo') {
                let currentLineCoords: [number, number][] = [];
                let currentColorAttribute: string | null = null;
                let currentFeatureName: string | null = null; // Variable to store the name from comment line

                const finalizeCurrentLine = () => {
                    if (currentLineCoords.length > 1) {
                        const newId = uuidv4();
                        newFeatures.push({
                            type: 'Feature',
                            id: newId,
                            geometry: { type: 'LineString', coordinates: currentLineCoords },
                            properties: {
                                id: newId,
                                type: 'geo',
                                name: currentFeatureName || `Geo Line ${newId.substring(0, 5)}`, // Use the extracted name
                                'color-attribute': currentColorAttribute,
                            }
                        });
                    }
                    currentLineCoords = []; // Reset for next line segment
                    currentColorAttribute = null; // Reset for next line segment
                    // Do NOT reset currentFeatureName here, as it may apply to the next segment
                };

                lines.forEach(line => {
                    const trimmedLine = line.trim();
                    if (!trimmedLine) return; // Ignore empty lines

                    // Check for comment line with name, e.g., //label -> SBR-842
                    if (trimmedLine.startsWith('//')) {
                        finalizeCurrentLine(); // Finalize any pending line before starting a new named one
                        currentFeatureName = trimmedLine.substring(2).trim(); // Capture everything after '//'
                        return;
                    }

                    const parts = trimmedLine.split(';').map(p => p.trim());
                    if (parts.length < 5) {
                        console.warn(`Skipping malformed GEO line: ${trimmedLine}`);
                        return;
                    }

                    const [latDMS_A, lonDMS_A, latDMS_B, lonDMS_B, colorAttr] = parts;
                    const latA = dmsToDecimal(latDMS_A);
                    const lonA = dmsToDecimal(lonDMS_A);
                    const latB = dmsToDecimal(latDMS_B);
                    const lonB = dmsToDecimal(lonDMS_B);

                    if (latA !== null && lonA !== null && latB !== null && lonB !== null) {
                        // Se for a primeira linha da sequência ou se não for contínua
                        // Também, se o atributo de cor mudar, inicia uma nova linha.
                        if (currentLineCoords.length === 0 ||
                            currentLineCoords[currentLineCoords.length - 1][0] !== lonA ||
                            currentLineCoords[currentLineCoords.length - 1][1] !== latA ||
                            currentColorAttribute !== colorAttr)
                        {
                            finalizeCurrentLine(); // Finaliza a linha anterior, se existir
                            currentLineCoords.push([lonA, latA]); // Inicia uma nova linha com o ponto atual
                            currentColorAttribute = colorAttr;
                        }
                        currentLineCoords.push([lonB, latB]);
                    }
                });
                finalizeCurrentLine(); // Finaliza a última linha processada
            } else if (extension === 'tfl') {
                let currentPolygonCoords: [number, number][] = [];
                let currentPolygonProps: GeoJSON.GeoJsonProperties = {};
                
                const finalizeCurrentPolygon = () => {
                    if (currentPolygonCoords.length > 2) {
                        const newId = uuidv4();
                        // Fecha o polígono se a primeira e a última coordenada não forem as mesmas
                        if (currentPolygonCoords[0][0] !== currentPolygonCoords[currentPolygonCoords.length - 1][0] ||
                            currentPolygonCoords[0][1] !== currentPolygonCoords[currentPolygonCoords.length - 1][1]) {
                            currentPolygonCoords.push(currentPolygonCoords[0]);
                        }
                        newFeatures.push({
                            type: 'Feature',
                            id: newId,
                            geometry: { type: 'Polygon', coordinates: [currentPolygonCoords] },
                            properties: { ...currentPolygonProps, id: newId, type: 'tfl' }
                        });
                    }
                };

                lines.forEach(line => {
                    if (!line.trim() || line.startsWith('//')) return;

                    const parts = line.split(';').map(p => p.trim());
                    
                    const isNewPolygonHeader = parts.length >= 4;
                    
                    if (isNewPolygonHeader) {
                        finalizeCurrentPolygon(); 
                        currentPolygonCoords = []; 
                        
                        const [polyType, fillColor, strokeWidth, strokeColor, opacity] = parts;
                        currentPolygonProps = {
                            name: parts[0] === 'STATIC' ? 'TFL Polygon' : `${parts[0]}`,
                            'polygon-type': parts[0] === 'STATIC' ? 'STATIC' : 'DYNAMIC',
                            'polygon-type-value': parts[0] === 'STATIC' ? '' : `${parts[0]}`,
                            'fill-color': fillColor,
                            'stroke-width': parseInt(strokeWidth, 10) || 1,
                            'stroke-color': strokeColor,
                            'fill-color-clear': opacity === undefined
                        };

                    } else if (parts.length >= 2) {
                        const [latDMS, lonDMS] = parts;
                        const lat = dmsToDecimal(latDMS);
                        const lon = dmsToDecimal(lonDMS);

                        if (lat !== null && lon !== null) {
                            currentPolygonCoords.push([lon, lat]);
                        }
                    }
                });
                finalizeCurrentPolygon();
            } else if (extension === 'mva') {
                const mvaLineSegments: { [name: string]: { coords: [number, number][], description: string, fontSize: number } } = {};

                lines.forEach(line => {
                    if (!line.trim() || line.startsWith('//')) return;
                    const parts = line.split(';').map(p => p.trim());
                    // Espera-se: MVA TYPE;NAME;LATITUDE;LONGITUDE;DESCRIPTION;FONTSIZE;
                    if (parts.length < 6) { 
                        return;
                    }
                    const [mvaType, name, latDMS, lonDMS, description, fontSizeStr] = parts;
                    
                    const latitude = dmsToDecimalV2(latDMS);
                    const longitude = dmsToDecimalV2(lonDMS);
                    const fontSize = parseInt(fontSizeStr, 10);

                    if (latitude === null || longitude === null) {
                        return;
                    }

                    if (mvaType === 'L') { // Feição de ponto
                        const newId = uuidv4();
                        newFeatures.push({
                            type: 'Feature',
                            id: newId,
                            geometry: { type: 'Point', coordinates: [longitude, latitude] },
                            properties: { id: newId, type: 'mva', name: name, description: description, 'font-size': fontSize }
                        });
                    } else if (mvaType === 'T') { // Feição de linha, potencialmente multi-segmentos
                        if (!mvaLineSegments[name]) {
                            mvaLineSegments[name] = { coords: [], description: description, fontSize: fontSize };
                        }
                        mvaLineSegments[name].coords.push([longitude, latitude]);
                    }
                });

                // Após processar todas as linhas, crie as feições LineString para os tipos 'T'
                for (const name in mvaLineSegments) {
                    const lineData = mvaLineSegments[name];
                    if (lineData.coords.length > 1) {
                        const newId = uuidv4();
                        newFeatures.push({
                            type: 'Feature',
                            id: newId,
                            geometry: { type: 'LineString', coordinates: lineData.coords },
                            properties: { id: newId, type: 'mva', name: name, description: lineData.description, 'font-size': lineData.fontSize }
                        });
                    }
                }
            } else if (extension === 'awl' || extension === 'awh') {
              lines.forEach(line => {
                    if (!line.trim() || line.startsWith('//')) return;
                    const parts = line.split(';').map(p => p.trim());
                    if (parts.length < 4) return;
                    const [featureType, name, latInput, lonInput] = parts; // Renamed latDMS, lonDMS to latInput, lonInput

                    let latitude: number | null = null;
                    let longitude: number | null = null;
                    
                    // Check if latInput is a 3 or 5 letter word
                    if (/^[a-zA-Z]{3}$/.test(latInput) || /^[a-zA-Z]{5}$/.test(latInput)) {
                      const coords = findPointCoordinatesByName(latInput);
                      if (coords) {
                        longitude = coords[0];
                        latitude = coords[1];
                      } else {
                        console.warn(`Ponto de referência '${latInput}' não encontrado para a linha: ${line}`);
                        return; // Skip line if reference point not found
                      }
                    } else {
                      latitude = dmsToDecimalV2(latInput);
                    }

                    // Check if lonInput is a 3 or 5 letter word
                    if (/^[a-zA-Z]{3}$/.test(lonInput) || /^[a-zA-Z]{5}$/.test(lonInput)) {
                      const coords = findPointCoordinatesByName(lonInput);
                      if (coords) {
                        longitude = coords[0];
                        latitude = coords[1]; // Assuming if longitude is a word, latitude is also a word and they refer to the same point
                      } else {
                        console.warn(`Ponto de referência '${lonInput}' não encontrado para a linha: ${line}`);
                        return; // Skip line if reference point not found
                      }
                    } else {
                      longitude = dmsToDecimalV2(lonInput);
                    }

                    if (latitude === null || longitude === null) {
                      console.warn(`Pulando linha devido a coordenadas inválidas ou não resolvidas: ${line}`);
                      return;
                    }

                    if (featureType === 'L') {
                        const newId = uuidv4();
                        newFeatures.push({
                            type: 'Feature',
                            id: newId,
                            geometry: { type: 'Point', coordinates: [longitude, latitude] },
                            properties: { id: newId, type: extension, name: name }
                        });
                    } else if (featureType === 'T') {
                        if (!airspaceLines[name]) airspaceLines[name] = [];
                        airspaceLines[name].push([longitude, latitude]);
                    }
                });
                for (const name in airspaceLines) {
                    if (airspaceLines[name].length > 1) {
                        const newId = uuidv4();
                        newFeatures.push({
                            type: 'Feature',
                            id: newId,
                            geometry: { type: 'LineString', coordinates: airspaceLines[name] },
                            properties: { id: newId, type: extension, name }
                        });
                    }
                }
            } else if (extension === 'sid') {
                var SIDName = null;
                lines.forEach(line => {
                    const trimmedLine = line.trim();
                    if (!trimmedLine || trimmedLine.startsWith('//')) {
                        finalizeSidLine(); // Finalize any pending line before skipping
                        //currentSidLineName = null; // Reset name for next segment
                        currentSidLineInformation = null; // Reset info for next segment
                        return;
                    }

                    const parts = trimmedLine.split(';').map(p => p.trim());
                    
                    // Check if it's a Point feature line (more than 3 elements)
                    if (parts.length >= 5) { // Airport Identifier;RUNWAY;NAME;LATITUDE;LONGITUDE;SID TYPE;TRANSICTION;RNAV;
                        finalizeSidLine(); // Finalize any pending line before adding a new point
                        const [airportIdentifier, runway, name, latInput, lonInput, sidType, transition, rnavStr] = parts;

                        SIDName = name;

                        const resolvedCoords = resolveSidCoordinates(latInput, lonInput, [...newFeatures, ...(draw?.getAll().features || []), ...(kmlGeoJson?.features || [])]);
                        if (!resolvedCoords) {
                            console.warn(`Pulando linha SID (Ponto) devido a coordenadas inválidas ou não resolvidas: ${line}`);
                            return;
                        }
                        const [longitude, latitude] = resolvedCoords;
                        
                        const rnav = parseInt(rnavStr, 10) || 0;

                        const newId = uuidv4();
                        newFeatures.push({
                            type: 'Feature',
                            id: newId,
                            geometry: { type: 'Point', coordinates: [longitude, latitude] },
                            properties: {
                                id: newId,
                                type: 'sid',
                                'airport-identifier': airportIdentifier,
                                runway: runway,
                                name: name,
                                'sid-type': sidType,
                                transition: transition,
                                rnav: rnav,
                            }
                        });
                        currentSidLineName = name; // Set the name for subsequent line segments
                        currentSidLineInformation = null; // Reset information when a new point is encountered
                    } 
                    // Check if it's a Line feature line (2 or 3 elements)
                    else if (parts.length >= 2 && parts.length <= 4) { // LATITUDE;LONGITUDE;Information;
                        const [latInput, lonInput, information] = parts;

                        const resolvedCoords = resolveSidCoordinates(latInput, lonInput, [...newFeatures, ...(draw?.getAll().features || []), ...(kmlGeoJson?.features || [])]);
                        if (!resolvedCoords) {
                            console.warn(`Pulando linha SID (Linha) devido a coordenadas inválidas ou não resolvidas: ${line}`);
                            return;
                        }
                        const [longitude, latitude] = resolvedCoords;
                        const currentCoord = [longitude, latitude];

                        const hasInformation = information !== undefined && information !== null && information.trim() !== '';
                        const isBreakInformation = hasInformation && information.trim().toLowerCase() === '<br>';

                        if (hasInformation && !isBreakInformation) {
                            // Information exists and is not '<br>'.
                            // Add to current line, finalize, then start new with this coord.
                            currentSidLineCoords.push(currentCoord);
                            finalizeSidLine();
                            currentSidLineCoords.push(currentCoord); // This coord is the start of the new segment
                            currentSidLineInformation = information; // Set information for the new segment
                        } else if (isBreakInformation) {
                            // Information is '<br>'. Finalize current line, start new from scratch.
                            //currentSidLineCoords.push(currentCoord); // Add to current line before finalizing
                            finalizeSidLine();
                            currentSidLineCoords.push(currentCoord); // Start new feature with this coordinate
                            currentSidLineInformation = null; // Reset information for the new segment
                        } else {
                            // No information. Just add to the current segment.
                            currentSidLineCoords.push(currentCoord);
                        }
                    } else {
                        console.warn(`Pulando linha SID malformada: ${trimmedLine}`);
                    }
                });
                finalizeSidLine(); // Finalize any remaining line segments after the loop
            } else if (extension === 'str') {
                var StrName = null;
                lines.forEach(line => {
                    const trimmedLine = line.trim();
                    if (!trimmedLine || trimmedLine.startsWith('//')) {
                        finalizeStrLine(); // Finalize any pending line before skipping
                        //currentStrLineName = null; // Reset name for next segment
                        currentStrLineInformation = null; // Reset info for next segment
                        return;
                    }

                    const parts = trimmedLine.split(';').map(p => p.trim());
                    
                    // Check if it's a Point feature line (more than 3 elements)
                    if (parts.length >= 5) { // Airport Identifier;RUNWAY;NAME;LATITUDE;LONGITUDE;Str TYPE;TRANSICTION;RNAV;
                        finalizeStrLine(); // Finalize any pending line before adding a new point
                        const [airportIdentifier, runway, name, latInput, lonInput, strType, transition, rnavStr] = parts;

                        StrName = name;

                        const resolvedCoords = resolveStrCoordinates(latInput, lonInput, [...newFeatures, ...(draw?.getAll().features || []), ...(kmlGeoJson?.features || [])]);
                        if (!resolvedCoords) {
                            console.warn(`Pulando linha Str (Ponto) devido a coordenadas inválidas ou não resolvidas: ${line}`);
                            return;
                        }
                        const [longitude, latitude] = resolvedCoords;
                        
                        const rnav = parseInt(rnavStr, 10) || 0;

                        const newId = uuidv4();
                        newFeatures.push({
                            type: 'Feature',
                            id: newId,
                            geometry: { type: 'Point', coordinates: [longitude, latitude] },
                            properties: {
                                id: newId,
                                type: 'str',
                                'airport-identifier': airportIdentifier,
                                runway: runway,
                                name: name,
                                'str-type': strType,
                                transition: transition,
                                rnav: rnav,
                            }
                        });
                        currentStrLineName = name; // Set the name for subsequent line segments
                        currentStrLineInformation = null; // Reset information when a new point is encountered
                    } 
                    // Check if it's a Line feature line (2 or 3 elements)
                    else if (parts.length >= 2 && parts.length <= 4) { // LATITUDE;LONGITUDE;Information;
                        const [latInput, lonInput, information] = parts;

                        const resolvedCoords = resolveStrCoordinates(latInput, lonInput, [...newFeatures, ...(draw?.getAll().features || []), ...(kmlGeoJson?.features || [])]);
                        if (!resolvedCoords) {
                            console.warn(`Pulando linha Str (Linha) devido a coordenadas inválidas ou não resolvidas: ${line}`);
                            return;
                        }
                        const [longitude, latitude] = resolvedCoords;
                        const currentCoord = [longitude, latitude];

                        const hasInformation = information !== undefined && information !== null && information.trim() !== '';
                        const isBreakInformation = hasInformation && information.trim().toLowerCase() === '<br>';

                        if (hasInformation && !isBreakInformation) {
                            // Information exists and is not '<br>'.
                            // Add to current line, finalize, then start new with this coord.
                            currentStrLineCoords.push(currentCoord);
                            finalizeStrLine();
                            currentStrLineCoords.push(currentCoord); // This coord is the start of the new segment
                            currentStrLineInformation = information; // Set information for the new segment
                        } else if (isBreakInformation) {
                            // Information is '<br>'. Finalize current line, start new from scratch.
                            //currentStrLineCoords.push(currentCoord); // Add to current line before finalizing
                            finalizeStrLine();
                            currentStrLineCoords.push(currentCoord); // Start new feature with this coordinate
                            currentStrLineInformation = null; // Reset information for the new segment
                        } else {
                            // No information. Just add to the current segment.
                            currentStrLineCoords.push(currentCoord);
                        }
                    } else {
                        console.warn(`Pulando linha Str malformada: ${trimmedLine}`);
                    }
                });
                finalizeStrLine(); // Finalize any remaining line segments after the loop
            }

            if (newFeatures.length > 0) {
                const combinedFeatures = [...(draw?.getAll().features || []), ...newFeatures];
                const newGeoJson = { type: 'FeatureCollection', features: combinedFeatures } as GeoJSONFeatureCollection;
                setKmlGeoJson(newGeoJson);
                if (draw) {
                    draw.set(newGeoJson);
                    // Zoom para as feições importadas
                    if (mapInstance) {
                        const bbox = turf.bbox(newGeoJson);
                        mapInstance.fitBounds([[bbox[0], bbox[1]], [bbox[2], bbox[3]]], { padding: 50, duration: 1000 });
                    }
                }
            }
        };
        reader.readAsText(file);
    });
    toast.info(`${files.length} arquivo(s) processado(s) para importação.`);
  };

  const handleFeatureUpdate = (updatedFeature: GeoJSON.Feature) => {
    if (!kmlGeoJson || !updatedFeature.id || !draw) return;
    const featureId = updatedFeature.id as string;
    const newProperties = updatedFeature.properties;
    if (newProperties) {
        for (const key in newProperties) {
            const currentFeature = draw.get(featureId);
            if (currentFeature && currentFeature.properties[key] !== newProperties[key]) {
                draw.setFeatureProperty(featureId, key, newProperties[key]);
            }
        }
    }
    const updatedData = draw.getAll();
    setKmlGeoJson(updatedData);
    const refreshedFeature = updatedData.features.find(f => f.id === featureId);
    setSelectedFeature(refreshedFeature || null);
  };

  const handleDeleteFeature = () => {
    if (!draw || !selectedFeature?.id) return;
    const selectedId = selectedFeature.id as string;
    draw.delete([selectedId]);
    const updatedData = draw.getAll();
    setKmlGeoJson(updatedData);
    setSelectedFeature(null);
  };

  const handleDrawPoint = () => draw?.changeMode('draw_point');
  const handleDrawLine = () => draw?.changeMode('draw_line_string');
  const handleDrawPolygon = () => draw?.changeMode('draw_polygon');

  const handleOpacityChange = (opacity: number) => setTiffOpacity(opacity / 100);
  
  const handleZoomIn = () => mapInstance?.zoomIn();
  const handleZoomOut = () => mapInstance?.zoomOut();
  const handleResetView = () => mapInstance?.flyTo({ center: [-40.389, -3.665], zoom: 3 });
  const handleMeasureDistance = () => setIsMeasuring(prev => !prev);
  
  const handleProjectionChange = (newProjection: 'mercator' | 'globe') => {
    setMapProjection(newProjection);
    Cookies.set('mapProjection', newProjection, { expires: 365 });
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullScreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  return (
    <div className="flex h-screen w-screen flex-col font-sans bg-neutral-100 text-neutral-800">
      <ToastContainer position="bottom-right" autoClose={3000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="dark" />
      <Header 
        onShowUploader={showUploader}
        onKmlFileSelect={handleKmlFileSelect}
        onProjectionChange={handleProjectionChange}
        activeProjection={mapProjection}
        onToggleFullscreen={handleToggleFullscreen}
        isFullScreen={isFullScreen}
        onClearWorkspace={handleClearWorkspace}
        onShowExportForm={handleShowExportForm}
        kmlInputRef={kmlInputRef}
        importInputRef={importInputRef}
        onImportFiles={handleImportFiles}
      />
      <main className="flex flex-1 overflow-hidden">
        <Sidebar 
          view={sidebarView} 
          onFileSelect={handleFileSelected} 
          onOpacityChange={handleOpacityChange}
          activeTab={activeSidebarTab}
          setActiveTab={setActiveSidebarTab}
          selectedFeature={selectedFeature}
          onFeatureUpdate={handleFeatureUpdate}
          onDeleteFeature={handleDeleteFeature}
          tiffBlob={tiffBlob}
          onRemoveTiff={handleRemoveTiff}
          onExport={handleGenerateExport}
          exportOutput={exportOutput}
          onExportOutputChange={handleExportOutputChange}
          tiffInputRef={tiffInputRef}
        />
        <div className="flex-1 relative bg-neutral-200">
          <EditButtons
            drawType={drawType}
            onDrawTypeChange={setDrawType}
            onDeleteFeature={handleDeleteFeature}
            onDrawPoint={handleDrawPoint}
            onDrawLine={handleDrawLine}
            onDrawPolygon={handleDrawPolygon}
            hasSelection={!!selectedFeature}
          />
          <Map 
            tiffBlob={tiffBlob} 
            tiffOpacity={tiffOpacity}
            mapProjection={mapProjection}
            onMapLoad={setMapInstance}
            isMeasuring={isMeasuring}
            setIsMeasuring={setIsMeasuring}
            setIsLoading={setIsLoading}
            kmlGeoJson={kmlGeoJson}
            setDraw={setDraw}
          /> 
        </div>
        <Toolbar 
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onResetView={handleResetView}
          onMeasure={handleMeasureDistance}
          isMeasuring={isMeasuring}
        />
      </main>
    </div>
  );
}

export default App;
