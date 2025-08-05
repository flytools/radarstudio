import React, { useState, useEffect } from 'react';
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

type GeoJSONFeatureCollection = GeoJSON.FeatureCollection<GeoJSON.Geometry>;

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
  
  const [kmlContent, setKmlContent] = useState<string | null>(null);
  const [kmlGeoJson, setKmlGeoJson] = useState<GeoJSONFeatureCollection | null>(null);
  const [selectedFeature, setSelectedFeature] = useState<GeoJSON.Feature | null>(null);
  const [activeSidebarTab, setActiveSidebarTab] = useState('Input');

  const [draw, setDraw] = useState<MapboxDraw | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isMoving, setIsMoving] = useState(false);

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
        //setKmlContent(kmlString);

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
        // setSidebarView('kml-form'); // Linha removida para não abrir o formulário automaticamente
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
  const showUploader = () => {
    setSidebarView('uploader');
    setActiveSidebarTab('Input');
  };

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

  const handleClearWorkspace = () => {
    const isConfirmed = window.confirm("Are you sure you want to clear the entire workspace? This action cannot be undone.");
    if (isConfirmed) {
      // Limpa a imagem TIF
      setTiffBlob(null);
      if (mapInstance?.getLayer('geotiff-layer')) {
        mapInstance.removeLayer('geotiff-layer');
      }
      if (mapInstance?.getSource('geotiff-source')) {
        mapInstance.removeSource('geotiff-source');
      }

      draw?.deleteAll();
      setKmlGeoJson(null);
      setKmlContent(null);

      setSelectedFeature(null);
      setSidebarView(null);
      setActiveSidebarTab('Input');
      setIsEditing(false);
      setIsMoving(false);
      
      toast.info("Workspace cleared.");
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
      />
      <main className="flex flex-1 overflow-hidden">
        <Sidebar 
          view={sidebarView} 
          onFileSelect={handleFileSelected} 
          onOpacityChange={handleOpacityChange}
          kmlContent={kmlContent}
          activeTab={activeSidebarTab}
          setActiveTab={setActiveSidebarTab}
          selectedFeature={selectedFeature}
          onFeatureUpdate={handleFeatureUpdate}
          onDeleteFeature={handleDeleteFeature}
        />
        <div className="flex-1 relative bg-neutral-200">
          {isLoading && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 text-white">
              <Loader2 className="animate-spin h-10 w-10 text-amber-500" />
              <span className="ml-4 text-lg">Loading GeoTIFF...</span>
            </div>
          )}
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