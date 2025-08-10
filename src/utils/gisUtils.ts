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
    } else {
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
    const [, hemisphere, degrees, minutes, seconds, milliseconds] = match;
    let decimal = parseInt(degrees, 10) + parseInt(minutes, 10) / 60 + parseInt(seconds, 10) / 3600 + parseInt(milliseconds, 10) / 3600000;
    if (hemisphere === 'S' || hemisphere === 'W') {
        decimal *= -1;
    }
    return decimal;
};

export const dmsToDecimalV2 = (dms: string): number | null => {
    const hemisphere = dms.charAt(0);
    const parts = dms.substring(1).split('.').map(part => parseInt(part, 10));
    if (parts.some(isNaN)) return null;
    let decimal = 0;
    if (parts.length >= 3) {
        decimal = parts[0] + parts[1] / 60 + parts[2] / 3600;
    }
    if (parts.length === 4) {
        decimal += parts[3] / 3600000;
    }
    if (hemisphere === 'S' || hemisphere === 'W') {
        decimal *= -1;
    }
    return decimal;
};

// Nova função para o formato S003 22.47 ou W038 51.06
export const dmsToDecimalV3 = (dms: string): number | null => {
    const hemisphere = dms.charAt(0);
    const parts = dms.substring(1).trim().split(' ');

    if (parts.length !== 2) return null;

    const degrees = parseInt(parts[0], 10);
    const decimalMinutes = parseFloat(parts[1]);

    if (isNaN(degrees) || isNaN(decimalMinutes)) return null;

    let decimal = degrees + decimalMinutes / 60;

    if (hemisphere === 'S' || hemisphere === 'W') {
        decimal *= -1;
    }

    return decimal;
};