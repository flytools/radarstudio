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
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { processImportedFiles } from './utils/importProcessor';
import { generateExportData } from './utils/exportProcessor';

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
    if (mapInstance?.getLayer('geotiff-layer')) {
      mapInstance.removeLayer('geotiff-layer');
    }
    if (mapInstance?.getSource('geotiff-source')) {
      mapInstance.removeSource('geotiff-source');
    }
    setTiffBlob(null);
    setSidebarView(null);
    toast.info(".tif image removed.");
  };

  const handleClearWorkspace = () => {
    const isConfirmed = window.confirm("Are you sure you want to clear the entire workspace? This action cannot be undone.");
    if (isConfirmed) {
      if (tiffBlob) handleRemoveTiff();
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
    const outputText = generateExportData(featuresToExport, formState);
    setExportOutput(outputText);
    setActiveSidebarTab('Output');
    if(outputText) {
      toast.success("Data exported successfully!");
    }
  };
  
  const handleExportOutputChange = (value: string) => {
    setExportOutput(value);
  };

  const handleFileSelected = (file: File) => {
    setIsLoading(true); 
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

  const handleImportFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    try {
        const currentFeatures = draw?.getAll().features || [];
        const newFeatures = await processImportedFiles(files, currentFeatures);
        
        if (newFeatures.length > 0) {
            const combinedFeatures = [...currentFeatures, ...newFeatures];
            const newGeoJson = { type: 'FeatureCollection', features: combinedFeatures } as GeoJSONFeatureCollection;
            
            setKmlGeoJson(newGeoJson);
            if (draw) {
                draw.set(newGeoJson);
                if (mapInstance) {
                  const featuresForBoundingBox = { type: 'FeatureCollection', features: newFeatures };
                  try {
                    const bbox = turf.bbox(featuresForBoundingBox);
                    mapInstance.fitBounds([[bbox[0], bbox[1]], [bbox[2], bbox[3]]], {
                        padding: 100,
                        duration: 1000
                    });
                  } catch (error) {
                    if (newFeatures.length === 1 && newFeatures[0].geometry.type === 'Point') {
                        mapInstance.flyTo({
                            center: newFeatures[0].geometry.coordinates as [number, number],
                            zoom: 14,
                            duration: 1000
                        });
                    } else {
                      console.error("Não foi possível calcular o BBOX para as feições importadas:", error);
                    }
                  }
                }
            }
            toast.success(`${newFeatures.length} feições importadas com sucesso!`);
        } else {
            toast.warn("Nenhuma feição válida encontrada nos arquivos selecionados.");
        }
    } catch (error) {
        console.error("Erro durante a importação de arquivos:", error);
        toast.error("Ocorreu um erro durante a importação.");
    }
  };

  const handleFeatureUpdate = (updatedFeature: GeoJSON.Feature) => {
    if (!updatedFeature.id || !draw) return;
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
      {isLoading && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-75 text-white z-50">
          <Loader2 size={48} className="animate-spin text-amber-500" />
          <p className="mt-4 text-lg">Loading GeoTIFF...</p>
        </div>
      )}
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