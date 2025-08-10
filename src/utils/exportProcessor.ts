import { convertToDMS, convertToVTX, generateDashedCoords } from './gisUtils';
import { toast } from 'react-toastify';

type GeoJSONFeature = GeoJSON.Feature;

export const generateExportData = (features: GeoJSONFeature[], formState: any): string => {
    if (!features || features.length === 0) {
        toast.warn("No features to export.");
        return "";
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

    if (exportDestination === 'VTX FILE') {
        let vtxString = '';
        features.forEach(feature => {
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
        return vtxString.trim();
    } else {
        const outputParts = features.map(feature => {
            let featureString = `//${feature.properties?.name || 'Unnamed Feature'}\n`;
            if (exportDestination === 'FILLCOLOR') {
                if (feature.geometry.type !== 'Polygon') return null;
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
                if (feature.geometry.type === 'Point') return null;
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
                if (feature.geometry.type === 'Point') return null;
                let initialCoords = [];
                if (feature.geometry.type === 'LineString') {
                    initialCoords = feature.geometry.coordinates;
                } else if (feature.geometry.type === 'Polygon') {
                    initialCoords = feature.geometry.coordinates[0];
                }
                if (initialCoords.length < 2) return null;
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
            return featureString;
        }).filter(Boolean); // Filtra quaisquer resultados nulos
        return outputParts.join('\n');
    }
};