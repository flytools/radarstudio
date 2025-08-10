import { v4 as uuidv4 } from 'uuid';
import { dmsToDecimal, dmsToDecimalV2, dmsToDecimalV3 } from './gisUtils';
import { toast } from 'react-toastify';

type GeoJSONFeature = GeoJSON.Feature;

const processAptFile = (content: string): GeoJSONFeature[] => {
    const newFeatures: GeoJSONFeature[] = [];
    const lines = content.split('\n');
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
    return newFeatures;
};

const processAirspaceFile = (content: string): GeoJSONFeature[] => {
    const newFeatures: GeoJSONFeature[] = [];
    const lines = content.split('\n');
    const airspaceLines: { [key: string]: [number, number][] } = {};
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
    return newFeatures;
};

const processElevFile = (content: string): GeoJSONFeature[] => {
    const newFeatures: GeoJSONFeature[] = [];
    const lines = content.split('\n');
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
                    id: newId, type: 'elev', name: name || 'Elevation Point',
                    elevation: parseInt(elevation, 10) || 0, text: text || '',
                }
            });
        }
    });
    return newFeatures;
};

const processFixFile = (content: string): GeoJSONFeature[] => {
    const newFeatures: GeoJSONFeature[] = [];
    const lines = content.split('\n');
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
                    id: newId, type: 'fix', name: name || 'Fix',
                    'fix-type': fixType || '0', 'fix-is-boundary': fixIsBoundary || '0',
                }
            });
        }
    });
    return newFeatures;
};

const processVorFile = (content: string): GeoJSONFeature[] => {
    const newFeatures: GeoJSONFeature[] = [];
    const lines = content.split('\n');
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
    return newFeatures;
};

const processNdbFile = (content: string): GeoJSONFeature[] => {
    const newFeatures: GeoJSONFeature[] = [];
    const lines = content.split('\n');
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
    return newFeatures;
};

const processGtsFile = (content: string): GeoJSONFeature[] => {
    const newFeatures: GeoJSONFeature[] = [];
    const lines = content.split('\n');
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
    return newFeatures;
};

const processTxiFile = (content: string): GeoJSONFeature[] => {
    const newFeatures: GeoJSONFeature[] = [];
    const lines = content.split('\n');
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
    return newFeatures;
};

const processVfiFile = (content: string): GeoJSONFeature[] => {
    const newFeatures: GeoJSONFeature[] = [];
    const lines = content.split('\n');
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
    return newFeatures;
};

const processRwyFile = (content: string): GeoJSONFeature[] => {
    const newFeatures: GeoJSONFeature[] = [];
    const lines = content.split('\n');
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
    return newFeatures;
};

const processVrtFile = (content: string): GeoJSONFeature[] => {
    const newFeatures: GeoJSONFeature[] = [];
    const lines = content.split('\n');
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
    return newFeatures;
};

const processGeoFile = (content: string): GeoJSONFeature[] => {
    const newFeatures: GeoJSONFeature[] = [];
    const lines = content.split('\n');
    let currentLineCoords: [number, number][] = [];
    let currentColorAttribute: string | null = null;
    let currentFeatureName: string | null = null;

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
                    name: currentFeatureName || `Geo Line ${newId.substring(0, 5)}`,
                    'color-attribute': currentColorAttribute,
                }
            });
        }
        currentLineCoords = [];
        currentColorAttribute = null;
    };

    lines.forEach(line => {
        const trimmedLine = line.trim();
        if (!trimmedLine) return;

        if (trimmedLine.startsWith('//')) {
            finalizeCurrentLine();
            currentFeatureName = trimmedLine.substring(2).trim();
            return;
        }

        const parts = trimmedLine.split(';').map(p => p.trim());
        if (parts.length < 5) return;

        const [latDMS_A, lonDMS_A, latDMS_B, lonDMS_B, colorAttr] = parts;
        const latA = dmsToDecimal(latDMS_A);
        const lonA = dmsToDecimal(lonDMS_A);
        const latB = dmsToDecimal(latDMS_B);
        const lonB = dmsToDecimal(lonDMS_B);

        if (latA !== null && lonA !== null && latB !== null && lonB !== null) {
            if (currentLineCoords.length === 0 ||
                currentLineCoords[currentLineCoords.length - 1][0] !== lonA ||
                currentLineCoords[currentLineCoords.length - 1][1] !== latA ||
                currentColorAttribute !== colorAttr)
            {
                finalizeCurrentLine();
                currentLineCoords.push([lonA, latA]);
                currentColorAttribute = colorAttr;
            }
            currentLineCoords.push([lonB, latB]);
        }
    });
    finalizeCurrentLine();
    return newFeatures;
};

const processTflFile = (content: string): GeoJSONFeature[] => {
    const newFeatures: GeoJSONFeature[] = [];
    const lines = content.split('\n');
    let currentPolygonCoords: [number, number][] = [];
    let currentPolygonProps: GeoJSON.GeoJsonProperties = {};

    const finalizeCurrentPolygon = () => {
        if (currentPolygonCoords.length > 2) {
            const newId = uuidv4();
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
        
        if (parts.length >= 4) {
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
    return newFeatures;
};

const processMvaFile = (content: string): GeoJSONFeature[] => {
    const newFeatures: GeoJSONFeature[] = [];
    const lines = content.split('\n');
    const mvaLines: { [key: string]: [number, number][] } = {};

    lines.forEach(line => {
        if (!line.trim() || line.startsWith('//')) return;

        const parts = line.split(';').map(p => p.trim());
        if (parts.length < 4) return;
        
        const [featureType, name, latDMS, lonDMS, description, fontSize] = parts;
        const lat = dmsToDecimalV2(latDMS);
        const lon = dmsToDecimalV2(lonDMS);

        if (lat === null || lon === null) return;

        if (featureType === 'L') {
            const newId = uuidv4();
            newFeatures.push({
                type: 'Feature',
                id: newId,
                geometry: { type: 'Point', coordinates: [lon, lat] },
                properties: {
                    id: newId,
                    type: 'mva',
                    name: name,
                    description: description || '',
                    'font-size': parseInt(fontSize, 10) || 15
                }
            });
        } else if (featureType === 'T') {
            if (!mvaLines[name]) mvaLines[name] = [];
            mvaLines[name].push([lon, lat]);
        }
    });

    for (const name in mvaLines) {
        if (mvaLines[name].length > 1) {
            const newId = uuidv4();
            newFeatures.push({
                type: 'Feature',
                id: newId,
                geometry: { type: 'LineString', coordinates: mvaLines[name] },
                properties: { id: newId, type: 'mva', name }
            });
        }
    }

    return newFeatures;
};

const processSidStrFile = (content: string, type: 'sid' | 'str', existingFeatures: GeoJSONFeature[]): GeoJSONFeature[] => {
    const newFeatures: GeoJSONFeature[] = [];
    const lines = content.split('\n');
    let currentLineCoords: [number, number][] = [];
    let currentLineName: string | null = null;
    let currentLineInformation: string | null = null;
    let lastPointFeature: GeoJSONFeature | null = null;

    const finalizeCurrentLine = () => {
        if (currentLineCoords.length > 1 && currentLineName) {
            const newId = uuidv4();
            newFeatures.push({
                type: 'Feature',
                id: newId,
                geometry: { type: 'LineString', coordinates: currentLineCoords },
                properties: { id: newId, type: type, name: currentLineName, information: currentLineInformation }
            });
        }
        currentLineCoords = [];
    };

    lines.forEach(line => {
        const trimmedLine = line.trim();
        if (!trimmedLine || trimmedLine.startsWith('//')) {
            finalizeCurrentLine();
            currentLineName = null;
            currentLineInformation = null;
            return;
        }

        const parts = trimmedLine.split(';').map(p => p.trim());
        const allCurrentFeatures = [...existingFeatures, ...newFeatures];

        // Definição de Ponto (início de um procedimento)
        if (parts.length >= 5) {
            finalizeCurrentLine();
            const [airportIdentifier, runway, name, latInput, lonInput, procedureType, transition, rnavStr] = parts;
            const coords = resolveCoordinates(latInput, lonInput, allCurrentFeatures);

            if (coords) {
                const newId = uuidv4();
                lastPointFeature = {
                    type: 'Feature',
                    id: newId,
                    geometry: { type: 'Point', coordinates: coords },
                    properties: {
                        id: newId, type: type, name: name, 'airport-identifier': airportIdentifier, runway: runway,
                        [`${type}-type`]: procedureType, transition: transition, rnav: parseInt(rnavStr, 10) || 0,
                    }
                };
                newFeatures.push(lastPointFeature);
                currentLineName = name;
                currentLineInformation = null;
            } else {
                console.warn(`Coordenadas não resolvidas para o ponto SID/STAR: ${line}`);
            }
        } 
        // Coordenada de Linha
        else if (parts.length >= 2) {
            const [latInput, lonInput, information] = parts;
            const coords = resolveCoordinates(latInput, lonInput, allCurrentFeatures);

            if (coords) {
                const hasInformation = information !== undefined && information !== null && information.trim() !== '';
                const isBreakInformation = hasInformation && information.trim().toLowerCase() === '<br>';

                if (hasInformation && !isBreakInformation) {
                    currentLineCoords.push(coords);
                    currentLineInformation = information;
                    finalizeCurrentLine();
                    currentLineCoords.push(coords); // Inicia nova linha com a coordenada atual
                } else if (isBreakInformation) {
                    finalizeCurrentLine();
                    currentLineCoords.push(coords); // Inicia nova linha com a coordenada atual
                    currentLineInformation = null;
                } else {
                    currentLineInformation = null;
                    currentLineCoords.push(coords);
                }
            } else {
                 console.warn(`Coordenadas não resolvidas para a linha SID/STAR: ${line}`);
            }
        }
    });
    finalizeCurrentLine();
    return newFeatures;
};

const processAwhAwlFile = (content: string, type: 'awh' | 'awl', existingFeatures: GeoJSONFeature[]): GeoJSONFeature[] => {
    const newFeatures: GeoJSONFeature[] = [];
    const lines = content.split('\n');
    const airways: { [key: string]: [number, number][] } = {};
    let allFeatures = [...existingFeatures];

    // Processa os pontos primeiro para que possam ser referenciados pelas linhas
    lines.forEach(line => {
        if (!line.trim() || line.startsWith('//')) return;
        const parts = line.split(';').map(p => p.trim());
        if (parts.length < 4) return;

        const [featureType, name, latInput, lonInput] = parts;

        if (featureType === 'L') {
            const combinedFeatures = [...allFeatures, ...newFeatures];
            const coords = resolveCoordinates(latInput, lonInput, combinedFeatures);
            
            if (coords) {
                const newId = uuidv4();
                const pointFeature = {
                    type: 'Feature' as const,
                    id: newId,
                    geometry: { type: 'Point' as const, coordinates: coords },
                    properties: { id: newId, type, name }
                };
                newFeatures.push(pointFeature);
                // Adiciona o novo ponto à lista para futuras resoluções de nome
                allFeatures.push(pointFeature);
            } else {
                 console.warn(`Coordenadas não resolvidas para o ponto ${type.toUpperCase()}: ${line}`);
            }
        }
    });

    // Processa as linhas
    let currentLineName: string | null = null;
    let currentLineCoords: [number, number][] = [];

    const finalizeCurrentLine = () => {
        if (currentLineCoords.length > 1 && currentLineName) {
            const newId = uuidv4();
            newFeatures.push({
                type: 'Feature',
                id: newId,
                geometry: { type: 'LineString', coordinates: currentLineCoords },
                properties: { id: newId, type: type, name: currentLineName }
            });
        }
        currentLineCoords = [];
    };

    lines.forEach(line => {
        if (!line.trim() || line.startsWith('//')) return;
        const parts = line.split(';').map(p => p.trim());
        if (parts.length < 4) return;

        const [featureType, name, latInput, lonInput] = parts;

        if (featureType === 'T') {
            const combinedFeatures = [...allFeatures, ...newFeatures];
            const coords = resolveCoordinates(latInput, lonInput, combinedFeatures);

            if (coords) {
                if (name !== currentLineName) {
                    finalizeCurrentLine();
                    currentLineName = name;
                }
                currentLineCoords.push(coords);
            } else {
                 console.warn(`Coordenadas não resolvidas para a linha ${type.toUpperCase()}: ${line}`);
            }
        }
    });
    finalizeCurrentLine(); // Finaliza a última linha

    return newFeatures;
};

const findPointCoordinatesByName = (name: string, allFeatures: GeoJSONFeature[]): [number, number] | null => {
    const features = allFeatures || [];
    const foundFeature = features.find(f => f.properties?.name === name && f.geometry.type === 'Point');
    if (foundFeature && foundFeature.geometry.type === 'Point') {
        return foundFeature.geometry.coordinates as [number, number];
    }
    return null;
};

const resolveCoordinates = (latInput: string, lonInput: string, allFeatures: GeoJSONFeature[]): [number, number] | null => {
    let lat: number | null = null;
    let lon: number | null = null;

    // Tenta resolver por nome primeiro
    if (/^[A-Z]{3,5}$/.test(latInput)) {
        const coords = findPointCoordinatesByName(latInput, allFeatures);
        if (coords) {
            [lon, lat] = coords;
        }
    } else {
        // Se não for um nome, tenta converter de DMS
        lat = dmsToDecimalV3(latInput) ?? dmsToDecimal(latInput) ?? dmsToDecimalV2(latInput);
        lon = dmsToDecimalV3(lonInput) ?? dmsToDecimal(lonInput) ?? dmsToDecimalV2(lonInput);
    }
    
    if (lat !== null && lon !== null) {
        return [lon, lat];
    }
    return null;
};


export const processImportedFiles = async (files: FileList, existingFeatures: GeoJSONFeature[]): Promise<GeoJSONFeature[]> => {
    const allNewFeatures: GeoJSONFeature[] = [];
    
    const filePromises = Array.from(files).map(file => {
        return new Promise<GeoJSONFeature[]>((resolve, reject) => {
            const reader = new FileReader();
            const extension = file.name.split('.').pop()?.toLowerCase();
            
            reader.onload = (e) => {
                const content = e.target?.result as string;
                if (!content) {
                    resolve([]);
                    return;
                }

                let features: GeoJSONFeature[] = [];
                const combinedExisting = [...existingFeatures, ...allNewFeatures];
                if (extension === 'ap' || extension === 'apt') {
                    features = processAptFile(content);
                } else if (['airspace', 'artcc', 'acchigh', 'acclow'].includes(extension || '')) {
                    features = processAirspaceFile(content);
                } else if (extension === 'elev') {
                    features = processElevFile(content);
                } else if (extension === 'fix') {
                    features = processFixFile(content);
                } else if (extension === 'vor') {
                    features = processVorFile(content);
                } else if (extension === 'ndb') {
                    features = processNdbFile(content);
                } else if (extension === 'gts') {
                    features = processGtsFile(content);
                } else if (extension === 'txi') {
                    features = processTxiFile(content);
                } else if (extension === 'vfi') {
                    features = processVfiFile(content);
                } else if (extension === 'rw' || extension === 'rwy') {
                    features = processRwyFile(content);
                } else if (extension === 'vrt') {
                    features = processVrtFile(content);
                } else if (extension === 'geo') {
                    features = processGeoFile(content);
                } else if (extension === 'tfl') {
                    features = processTflFile(content);
                } else if (extension === 'mva') {
                    features = processMvaFile(content);
                } else if (extension === 'sid') {
                    features = processSidStrFile(content, 'sid', combinedExisting);
                } else if (extension === 'str') {
                    features = processSidStrFile(content, 'str', combinedExisting);
                } else if (extension === 'awh') {
                    features = processAwhAwlFile(content, 'awh', combinedExisting);
                } else if (extension === 'awl') {
                    features = processAwhAwlFile(content, 'awl', combinedExisting);
                }
                
                resolve(features);
            };

            reader.onerror = (e) => {
                console.error(`Erro ao ler o arquivo ${file.name}`, e);
                toast.error(`Erro ao processar o arquivo ${file.name}`);
                reject(e);
            };

            reader.readAsText(file);
        });
    });

    const featureArrays = await Promise.all(filePromises);
    featureArrays.forEach(features => allNewFeatures.push(...features));
    
    return allNewFeatures;
};