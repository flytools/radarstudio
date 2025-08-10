import * as turf from '@turf/turf';

export const convertToDMS = (coord: number, type: 'lat' | 'lon'): string => {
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

export const convertToVTX = (coord: number, type: 'lat' | 'lon'): string => {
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

export const generateDashedCoords = (originalCoords: turf.helpers.Position[], dashLengthNM: number): turf.helpers.Position[] => {
    if (dashLengthNM <= 0) return originalCoords;
    const line = turf.lineString(originalCoords);
    const totalLength = turf.length(line, { units: 'nauticalmiles' });
    const dashedCoords: turf.helpers.Position[] = [];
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

export const dmsToDecimal = (dms: string): number | null => {
    const regex = /([NSEW])(\d{3})\.(\d{2})\.(\d{2})\.(\d{3})/;
    const match = dms.match(regex);
    if (!match) return null;

    const hemisphere = match[1];
    const degrees = parseInt(match[2], 10);
    const minutes = parseInt(match[3], 10);
    const seconds = parseInt(match[4], 10);
    const milliseconds = parseInt(match[5], 10);

    let decimal = degrees + (minutes / 60) + (seconds / 3600) + (milliseconds / 3600000);

    if (hemisphere === 'S' || hemisphere === 'W') {
        decimal *= -1;
    }

    return decimal;
};

export const dmsToDecimalV2 = (dms: string): number | null => {
    const parts = dms.substring(1).split('.').map(part => parseInt(part, 10));
    const hemisphere = dms.charAt(0);

    if (parts.some(isNaN)) return null;

    let decimal = 0;
    if (parts.length >= 3) { // Graus, Minutos, Segundos
        decimal = parts[0] + parts[1] / 60 + parts[2] / 3600;
    }
    if (parts.length === 4) { // Inclui milissegundos
        decimal += parts[3] / 3600000;
    }

    if (hemisphere === 'S' || hemisphere === 'W') {
        decimal *= -1;
    }

    return decimal;
};