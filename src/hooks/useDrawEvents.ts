import { useEffect } from 'react';
import MapboxDraw from '@mapbox/mapbox-gl-draw';
import { toast } from 'react-toastify';
import { LabelProperties } from '../components/LabelGeneratorForm';
import { MapboxDrawEvents } from '@mapbox/mapbox-gl-draw';

type DrawEventsHandlers = {
    draw: MapboxDraw | null;
    drawType: string;
    setKmlGeoJson: (data: GeoJSON.FeatureCollection) => void;
    setSelectedFeature: (feature: GeoJSON.Feature | null) => void;
    setActiveSidebarTab: (tab: string) => void;
    isPickingCoordinate: boolean;
    setLabelCoordinates: (coords: { lat: number; lon: number }) => void;
    setTemporaryLabel: (label: LabelProperties | null) => void;
    mapInstance: mapboxgl.Map | null;
};

export const useDrawEvents = ({
    draw,
    drawType,
    setKmlGeoJson,
    setSelectedFeature,
    setActiveSidebarTab,
    isPickingCoordinate,
    setLabelCoordinates,
    setTemporaryLabel,
    mapInstance,
}: DrawEventsHandlers) => {
    useEffect(() => {
        if (!mapInstance || !draw) return;

        const handleDrawCreate = (e: MapboxDrawEvents['create']) => {
            const newFeature = e.features[0];
            draw.setFeatureProperty(newFeature.id, 'type', drawType);
            draw.setFeatureProperty(newFeature.id, 'name', `Feature #${(newFeature.id as string).substring(0, 5)}`);
            const data = draw.getAll();
            setKmlGeoJson(data as GeoJSON.FeatureCollection);
            setSelectedFeature(newFeature as GeoJSON.Feature);
            setActiveSidebarTab('Options');
        };

        const handleDrawUpdateOrDelete = () => {
            const data = draw.getAll();
            setKmlGeoJson(data as GeoJSON.FeatureCollection);
        };

        const handleSelectionChange = (e: MapboxDrawEvents['selectionchange']) => {
            if (e.features.length > 0) {
                setSelectedFeature(e.features[0] as GeoJSON.Feature);
                setActiveSidebarTab('Options');
            } else {
                setSelectedFeature(null);
            }
        };

        const onMapClick = (e: mapboxgl.MapMouseEvent) => {
            if (isPickingCoordinate) {
                const coords = { lat: e.lngLat.lat, lon: e.lngLat.lng };
                setLabelCoordinates(coords);
                setTemporaryLabel(prev => prev ? { ...prev, latitude: coords.lat.toFixed(6), longitude: coords.lon.toFixed(6) } : null);
                toast.success("Coordenada capturada!");
            }
        };

        mapInstance.on('draw.create', handleDrawCreate);
        mapInstance.on('draw.delete', handleDrawUpdateOrDelete);
        mapInstance.on('draw.update', handleDrawUpdateOrDelete);
        mapInstance.on('draw.selectionchange', handleSelectionChange);
        mapInstance.on('click', onMapClick);

        return () => {
            if (mapInstance.getStyle()) {
                mapInstance.off('draw.create', handleDrawCreate);
                mapInstance.off('draw.delete', handleDrawUpdateOrDelete);
                mapInstance.off('draw.update', handleDrawUpdateOrDelete);
                mapInstance.off('draw.selectionchange', handleSelectionChange);
                mapInstance.off('click', onMapClick);
            }
        };
    }, [mapInstance, draw, drawType, isPickingCoordinate, setKmlGeoJson, setSelectedFeature, setActiveSidebarTab, setLabelCoordinates, setTemporaryLabel]);
};