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

type GeoJSONFeatureCollection = GeoJSON.FeatureCollection<GeoJSON.Geometry>;

const convertToDMS = (coord, type) => {
    if (typeof coord !== 'number' || isNaN(coord)) return '';
    const absolute = Math.abs(coord);
    let degrees = Math.floor(absolute);
    const minutes_float = (absolute - degrees) * 60;
    let minutes = Math.floor(minutes_float);
    const seconds_float = (minutes_float - minutes) * 60;
    let seconds = seconds_float.toFixed(3);
    let hemisphere;
    let padded_degrees;
    if (type === 'lat') {
        hemisphere = coord >= 0 ? 'N' : 'S';
        padded_degrees = degrees.toString().padStart(3, '0');
    } else {
        hemisphere = coord >= 0 ? 'E' : 'W';
        padded_degrees = degrees.toString().padStart(3, '0');
    }
    const padded_minutes = minutes.toString().padStart(2, '0');
    const padded_seconds = seconds.toString().padStart(6, '0');
    return `${hemisphere}${padded_degrees}.${padded_minutes}.${padded_seconds}`;
};

const convertToVTX = (coord, type) => {
    if (typeof coord !== 'number' || isNaN(coord)) return '';

    const absolute = Math.abs(coord);
    let degrees = Math.floor(absolute);
    const minutes_float = (absolute - degrees) * 60;
    let minutes = Math.floor(minutes_float);
    const seconds = Math.round((minutes_float - minutes) * 60);

    let hemisphere;
    if (type === 'lat') {
        hemisphere = coord >= 0 ? 'N' : 'S';
    } else { // lon
        hemisphere = coord >= 0 ? 'E' : 'W';
    }

    const padded_degrees = degrees.toString().padStart(3, '0');
    const padded_minutes = minutes.toString().padStart(2, '0');
    const padded_seconds = seconds.toString().padStart(2, '0');

    return `${hemisphere}${padded_degrees}${padded_minutes}${padded_seconds}`;
};

const generateDashedCoords = (originalCoords, dashLengthNM) => {
    if (dashLengthNM <= 0) return originalCoords;

    const line = turf.lineString(originalCoords);
    const totalLength = turf.length(line, { units: 'nauticalmiles' });
    const dashedCoords = [];

    for (let dist = 0; dist < totalLength; dist += dashLengthNM * 2) {
        const dashStartDist = dist;
        let dashEndDist = dist + dashLengthNM;

        if (dashEndDist > totalLength) {
            dashEndDist = totalLength;
        }

        const startPoint = turf.along(line, dashStartDist, { units: 'nauticalmiles' });
        const endPoint = turf.along(line, dashEndDist, { units: 'nauticalmiles' });

        dashedCoords.push(startPoint.geometry.coordinates);
        dashedCoords.push(endPoint.geometry.coordinates);
        
        if (dashEndDist === totalLength) break;
    }
    return dashedCoords;
};


function App() {
  const initialProjection = (Cookies.get('mapProjection') as 'mercator' | 'globe') || 'globe';
  const [tiffBlob, setTiffBlob] = useState<Blob | null>(null);
  const [sidebarView, setSidebarView] = useState<string | null>(null);
  const [mapInstance, setMapInstance] = useState<any | null>(null);
  const [isMeasuring, setIsMeasuring] = useState(false);
  const [tiffOpacity, setTiffOpacity] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [mapProjection, setMapProjection] = useState<'mercator' | 'globe'>(initialProjection);
  const [isFullScreen, setIsFullScreen] = useState(false);
  
  const [kmlGeoJson, setKmlGeoJson] = useState<GeoJSONFeatureCollection | null>(null);
  const [selectedFeature, setSelectedFeature] = useState<GeoJSON.Feature | null>(null);
  const [activeSidebarTab, setActiveSidebarTab] = useState('Input');
  const [exportOutput, setExportOutput] = useState('');

  const [draw, setDraw] = useState<MapboxDraw | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isMoving, setIsMoving] = useState(false);

  const kmlInputRef = useRef<HTMLInputElement>(null);
  const tiffInputRef = useRef<HTMLInputElement>(null);

  const showUploader = () => {
    setSidebarView('uploader');
    setActiveSidebarTab('Input');
  };

  const handleShowExportForm = () => {
    setSidebarView('export-form');
    setActiveSidebarTab('Input');
  };

  const handleClearWorkspace = () => {
    const isConfirmed = window.confirm("Are you sure you want to clear the entire workspace? This action cannot be undone.");
    if (isConfirmed) {
      handleRemoveTiff();
      draw?.deleteAll();
      setKmlGeoJson(null);
      setSelectedFeature(null);
      setSidebarView(null);
      setActiveSidebarTab('Input');
      setExportOutput('');
      setIsEditing(false);
      setIsMoving(false);
      toast.info("Workspace cleared.");
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.ctrlKey) {
            switch (event.key.toLowerCase()) {
                case 'k':
                    event.preventDefault();
                    kmlInputRef.current?.click();
                    break;
                case 'i':
                    event.preventDefault();
                    showUploader(); // Garante que a sidebar seja exibida
                    tiffInputRef.current?.click();
                    break;
                case 'e':
                    event.preventDefault();
                    handleShowExportForm();
                    break;
                case 'c':
                    event.preventDefault();
                    handleClearWorkspace();
                    break;
            }
        }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
        window.removeEventListener('keydown', handleKeyDown);
    };
  }, []); // O array vazio garante que o listener seja adicionado apenas uma vez

  const handleGenerateExport = (formState) => {
    if (!kmlGeoJson || !kmlGeoJson.features || kmlGeoJson.features.length === 0) {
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
        kmlGeoJson.features.forEach(feature => {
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
        kmlGeoJson.features.forEach(feature => {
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

  const handleRemoveTiff = () => {
    const isConfirmed = window.confirm("Are you sure you want to remove the .tif image from the map?");
    if (isConfirmed) {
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
                    flattenedFeatures.push({
                        type: 'Feature',
                        properties: { ...feature.properties },
                        geometry: geometry
                    });
                });
            } else {
                flattenedFeatures.push(feature as GeoJSON.Feature);
            }
        });
        
        geojsonData.features = flattenedFeatures;

        geojsonData.features.forEach((feature, index) => {
          const newId = uuidv4();
          if (!feature.properties) feature.properties = {};
          
          feature.properties = {
            ...feature.properties,
            name: feature.properties.name || `Feature #${index + 1}`,
            'color-attribute': '',
            'dash-interval': 0,
            prefix: '',
            'use-name-as-prefix': false,
            'polygon-type': 'STATIC',
            'polygon-type-value': '',
            'fill-color': '#000000',
            'stroke-width': 1,
            'stroke-color': '#000000',
            'fill-color-clear': false
          };

          feature.id = newId;
          feature.properties.id = newId;
        });

        setKmlGeoJson(geojsonData);
        setSidebarView(null);
        setActiveSidebarTab('Input');
        setSelectedFeature(null);
      }
    };
    reader.readAsText(file);
  };
  
  const handleFeatureSelect = (featureFromMap: GeoJSON.Feature | null) => {
    if (!featureFromMap) {
      setSelectedFeature(null);
      return;
    }
    const featureId = featureFromMap.id;
    if (kmlGeoJson?.features && featureId) {
      const featureFromState = kmlGeoJson.features.find(f => f.id === featureId);
      setSelectedFeature(featureFromState || null);
    } else {
      setSelectedFeature(featureFromMap);
    }
    setActiveSidebarTab('Options');
  };

  const handleFeatureUpdate = (updatedFeature: GeoJSON.Feature) => {
    if (!kmlGeoJson || !updatedFeature.id) return;
    setKmlGeoJson(currentGeoJson => {
      if (!currentGeoJson) return null;
      const updatedFeatures = currentGeoJson.features.map(f => 
        f.id === updatedFeature.id ? updatedFeature : f
      );
      return { ...currentGeoJson, features: updatedFeatures };
    });
    setSelectedFeature(updatedFeature);
  };

  const handleEnterEditMode = () => {
    if (!draw) return;
    if (isEditing) {
      draw.changeMode('simple_select');
      setIsEditing(false);
    } else {
      if (selectedFeature?.id) {
        draw.changeMode('direct_select', { featureId: selectedFeature.id as string });
        setIsEditing(true);
        setIsMoving(false);
      } else {
        toast.warn("Please select a feature to edit vertices.");
      }
    }
  };

  const handleEnableMoveMode = () => {
    if (!draw) return;
    if (isMoving) {
      draw.changeMode('simple_select');
      setIsMoving(false);
    } else {
      if (selectedFeature?.id) {
        draw.changeMode('direct_select', { featureId: selectedFeature.id as string });
        setIsMoving(true);
        setIsEditing(false);
      } else {
        toast.warn("Please select a feature to move.");
      }
    }
  };

  const handleExitEditAndMoveModes = () => {
    setIsEditing(false);
    setIsMoving(false);
  };

  const handleDeleteFeature = () => {
    if (!draw || !selectedFeature?.id) return;
    const selectedId = selectedFeature.id as string;
    draw.delete([selectedId]);
    
    setKmlGeoJson(currentGeoJson => {
      if (!currentGeoJson) return null;
      const featuresWithoutDeleted = currentGeoJson.features.filter(f => f.id !== selectedId);
      return { ...currentGeoJson, features: featuresWithoutDeleted };
    });
    setSelectedFeature(null);
    setIsEditing(false);
    setIsMoving(false);
  };

  const handleDrawPoint = () => draw?.changeMode('draw_point');
  const handleDrawLine = () => draw?.changeMode('draw_line_string');
  const handleDrawPolygon = () => draw?.changeMode('draw_polygon');

  const handleOpacityChange = (opacity: number) => setTiffOpacity(opacity / 100);
  
  const handleZoomIn = () => mapInstance?.zoomIn();
  const handleZoomOut = () => mapInstance?.zoomOut();
  const handleResetView = () => mapInstance?.flyTo({ center: [-40.389, -3.665], zoom: 3 });
  const handleMeasureDistance = () => setIsMeasuring(prev => !prev);
  const handleProjectionChange = (newProjection: 'mercator' | 'globe') => setMapProjection(newProjection);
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
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />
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
            onEnterEditMode={handleEnterEditMode}
            onDeleteFeature={handleDeleteFeature}
            onDrawPoint={handleDrawPoint}
            onDrawLine={handleDrawLine}
            onDrawPolygon={handleDrawPolygon}
            onEnableMoveMode={handleEnableMoveMode}
            isEditing={isEditing}
            isMoving={isMoving}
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
            onFeatureSelect={handleFeatureSelect}
            setDraw={setDraw}
            setKmlGeoJson={setKmlGeoJson}
            onExitEditAndMoveModes={handleExitEditAndMoveModes}
            isMoving={isMoving}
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