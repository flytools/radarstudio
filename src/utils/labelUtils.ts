import * as turf from '@turf/turf';

type Point = { Latitude: number; Longitude: number };

const RotatePoint = (pointToRotate: Point, centerPoint: Point, angleInDegrees: number): [number, number] => {
  var angleInRadians = angleInDegrees * (Math.PI / 180);
  var cosTheta = Math.cos(angleInRadians);
  var sinTheta = Math.sin(angleInRadians);
  
  var latitude = (sinTheta * (pointToRotate.Longitude - centerPoint.Longitude) +
    cosTheta * (pointToRotate.Latitude - centerPoint.Latitude) + centerPoint.Latitude);

  var longitude = (cosTheta * (pointToRotate.Longitude - centerPoint.Longitude) -
    sinTheta * (pointToRotate.Latitude - centerPoint.Latitude) + centerPoint.Longitude);

  return [longitude, latitude];
};

export const getCharCoordinates = (char: string, x: number, y: number, height: number, width: number) => {
  switch (char) {
    case 'A':
      return [
        [x, y],
        [x + (width / 4), y + (height / 2)],
        [x + ((width / 4) * 3), y + (height / 2)],
        [x + (width / 4), y + (height / 2)],
        [x + (width / 2), y + height],
        [x + width, y],
      ];
    case 'B':
      return [
        [x, y],
        [x, y + height],
        [x + (width * 3 / 4), y + height],
        [x + width, y + (height * 3 / 4)],
        [x + (width * 3 / 4), y + (height / 2)],
        [x, y + (height / 2)],
        [x + (width * 3 / 4), y + (height / 2)],
        [x + width, y + (height / 4)],
        [x + (width * 3 / 4), y],
        [x, y],
      ];
    case 'C':
      return [
        [x + width, y],
        [x + width / 4, y],
        [x, y + height / 4],
        [x, y + height * 3 / 4],
        [x + width / 4, y + height],
        [x + width, y + height],
      ];
    case 'D':
      return [
        [x, y],
        [x, y + height],
        [x + (width * 3 / 4), y + height],
        [x + width, y + (height * 3 / 4)],
        [x + width, y + (height / 4)],
        [x + (width * 3 / 4), y],
        [x, y],
      ];
    case 'E':
      return [
        [x + width, y],
        [x, y],
        [x, y + height / 2],
        [x + width * 3 / 4, y + height / 2],
        [x, y + height / 2],
        [x, y + height],
        [x + width, y + height],
      ];
    case 'F':
      return [
        [x, y],
        [x, y + height / 2],
        [x + width * 3 / 4, y + height / 2],
        [x, y + height / 2],
        [x, y + height],
        [x + width, y + height]
      ];
    case 'G':
      return [
        [x + width * 3 / 4, y + height / 2],
        [x + width, y + height / 2],
        [x + width, y + height / 3],
        [x + width * 3 / 4, y],
        [x + width / 4, y],
        [x, y + height / 4],
        [x, y + height * 3 / 4],
        [x + width / 4, y + height],
        [x + width * 3 / 4, y + height],
        [x + width, y + height * 3 / 4],
      ];
    case 'H':
      return [
        [x, y],
        [x, y + height],
        [x, y + height / 2],
        [x + width, y + height / 2],
        [x + width, y + height],
        [x + width, y],
      ];
    case 'I':
      return [
        [x + width / 4, y],
        [x + width * 3 / 4, y],
        [x + width / 2, y],
        [x + width / 2, y + height],
        [x + width / 4, y + height],
        [x + width * 3 / 4, y + height],
      ];
    case 'J':
      return [
        [x, y + height / 4],
        [x, y],
        [x + width * 3 / 4, y],
        [x + width, y + height / 4],
        [x + width, y + height],
        [x + width * 3 / 4, y + height],
      ];
    case 'K':
      return [
        [x, y],
        [x, y + height],
        [x, y + height / 2],
        [x + width, y + height],
        [x, y + height / 2],
        [x + width, y],
      ];
    case 'L':
      return [
        [x, y + height],
        [x, y],
        [x + width, y],
        [x + width, y + height / 3],
      ];
    case 'M':
      return [
        [x, y],
        [x, y + height],
        [x + width / 2, y + height / 2],
        [x + width, y + height],
        [x + width, y],
      ];
    case 'N':
      return [
        [x, y],
        [x, y + height],
        [x + width, y],
        [x + width, y + height],
      ];
    case 'O':
      return [
        [x + width, y + height * 3 / 4],
        [x + width, y + height / 3],
        [x + width * 3 / 4, y],
        [x + width / 4, y],
        [x, y + height / 4],
        [x, y + height * 3 / 4],
        [x + width / 4, y + height],
        [x + width * 3 / 4, y + height],
        [x + width, y + height * 3 / 4],
      ];
    case 'P':
      return [
        [x, y],
        [x, y + height],
        [x + (width * 3 / 4), y + height],
        [x + width, y + (height * 3 / 4)],
        [x + (width * 3 / 4), y + (height / 2)],
        [x, y + (height / 2)],
      ];
    case 'Q':
      return [
        [x + width, y + height * 3 / 4],
        [x + width, y + height / 3],
        [x + width * 7 / 8, y + height / 8],
        [x + width * 6 / 8, y + height / 4],
        [x + width * 7 / 8, y + height / 8],
        [x + width, y],
        [x + width * 7 / 8, y + height / 8],
        [x + width * 3 / 4, y],
        [x + width / 4, y],
        [x, y + height / 4],
        [x, y + height * 3 / 4],
        [x + width / 4, y + height],
        [x + width * 3 / 4, y + height],
        [x + width, y + height * 3 / 4],
      ];
    case 'R':
      return [
        [x, y],
        [x, y + height],
        [x + (width * 3 / 4), y + height],
        [x + width, y + (height * 3 / 4)],
        [x + (width * 3 / 4), y + (height / 2)],
        [x, y + (height / 2)],
        [x + (width * 3 / 4), y + (height / 2)],
        [x + width, y],
      ];
    case 'S':
      return [
        [x, y + height / 4],
        [x, y],
        [x + width, y],
        [x + width, y + height / 2],
        [x, y + height / 2],
        [x, y + height],
        [x + width, y + height],
        [x + width, y + height * 3 / 4],
      ];
    case 'T':
      return [
        [x + width / 2, y],
        [x + width / 2, y + height],
        [x, y + height],
        [x, y + height * 3 / 4],
        [x, y + height],
        [x + width / 2, y + height],
        [x + width, y + height],
        [x + width, y + height * 3 / 4],
      ];
    case 'U':
      return [
        [x, y + height],
        [x, y + height / 4],
        [x + width / 4, y],
        [x + width * 3 / 4, y],
        [x + width, y + height / 4],
        [x + width, y + height],
      ];
    case 'V':
      return [
        [x, y + height],
        [x + width / 2, y],
        [x + width, y + height],
      ];
    case 'W':
      return [
        [x, y + height],
        [x + width / 4, y],
        [x + width / 2, y + height / 2],
        [x + width * 3 / 4, y],
        [x + width, y + height],
      ];
    case 'X':
      return [
        [x, y],
        [x + width, y + height],
        [x + width / 2, y + height / 2],
        [x, y + height],
        [x + width, y],
      ];
    case 'Y':
      return [
        [x, y + height],
        [x + width / 2, y + height / 2],
        [x + width / 2, y],
        [x + width / 2, y + height / 2],
        [x + width, y + height],
      ];
    case 'Z':
      return [
        [x, y + height * 3 / 4],
        [x, y + height],
        [x + width, y + height],
        [x, y],
        [x + width, y],
        [x + width, y + height / 4],
      ];
    case '0':
      return [
        [x, y],
        [x, y + height],
        [x + width, y + height],
        [x + width, y],
        [x, y],
        [x + width, y + height],
      ];
    case '1':
      return [
        [x, y],
        [x + width, y],
        [x + width / 2, y],
        [x + width / 2, y + height],
        [x, y + height / 2]
      ];
    case '2':
      return [
        [x, y + height * 3 / 4],
        [x, y + height],
        [x + width, y + height],
        [x + width, y + height * 3 / 4],
        [x, y],
        [x + width, y],
        [x + width, y + height / 4],
      ];
    case '3':
      return [
        [x, y + height],
        [x + width, y + height],
        [x + width, y + height / 2],
        [x + width / 2, y + height / 2],
        [x + width, y + height / 2],
        [x + width, y],
        [x, y],
      ];
    case '4':
      return [
        [x, y],
        [x + width, y],
        [x + width / 2, y],
        [x + width / 2, y + height],
        [x, y + height / 4],
        [x + width, y + height / 4]
      ];
    case '5':
      return [
        [x + width, y + height],
        [x, y + height],
        [x, y + height / 2],
        [x + width, y + height / 2],
        [x + width, y],
        [x, y],
      ];
    case '6':
      return [
        [x + width, y + height],
        [x, y + height / 2],
        [x, y],
        [x + width, y],
        [x + width, y + height / 2],
        [x, y + height / 2]
      ];
    case '7':
      return [
        [x, y],
        [x + width / 2, y + height / 2],
        [x, y + height / 2],
        [x + width, y + height / 2],
        [x + width / 2, y + height / 2],
        [x + width, y + height],
        [x, y + height]
      ];
    case '8':
      return [
        [x, y + height / 2],
        [x + width, y + height / 2],
        [x + width, y],
        [x, y],
        [x, y + height],
        [x + width, y + height],
        [x + width, y + height / 2],
      ];
    case '9':
      return [
        [x + width / 2, y],
        [x + width, y + height / 2],
        [x + width, y + height],
        [x, y + height],
        [x, y + height / 2],
        [x + width, y + height / 2]
      ];
    case '°':
      var elev = height * 3 / 4;
      width = width / 4;
      height = height / 4;
      return [
        [x + width, y + elev + height * 3 / 4],
        [x + width, y + elev + height / 3],
        [x + width * 3 / 4, y + elev],
        [x + width / 4, y + elev],
        [x, y + elev + height / 4],
        [x, y + elev + height * 3 / 4],
        [x + width / 4, y + elev + height],
        [x + width * 3 / 4, y + elev + height],
        [x + width, y + elev + height * 3 / 4],
      ];
    case '+':
      return [
        [x, y + height / 2],
        [x + width, y + height / 2],
        [x + width / 2, y + height / 2],
        [x + width / 2, y + height],
        [x + width / 2, y],
      ];
    case '-':
      return [
        [x, y + height / 2],
        [x + width, y + height / 2],
      ];
    case '>':
      return [
        [x + width / 2, y + height / 4],
        [x + width, y + height / 2],
        [x, y + height / 2],
        [x + width, y + height / 2],
        [x + width / 2, y + height * 3 / 4],
      ];
    case '<':
      return [
        [x + width / 2, y + height / 4],
        [x, y + height / 2],
        [x + width, y + height / 2],
        [x, y + height / 2],
        [x + width / 2, y + height * 3 / 4],
      ];
    case "/":
      return null;
    case " ":
      return [];
    default:
      return null;
  }
};

export const generateTextCoordinates = (text: string, lon: number, lat: number, size: number, rotation: number, options: { arrowLeft?: boolean, arrowRight?: boolean, topLine?: boolean, baseLine?: boolean } = {}) => {
  const { arrowLeft, arrowRight, topLine, baseLine } = options;
  const features: GeoJSON.Feature<GeoJSON.LineString>[] = [];
  const charWidth = size * 1.25;
  const lineHeight = size * 1.5;
  const spacing = size * 0.15;

  const lines = text.split('/');
  let currentLat = lat;
  let textWidth = 0;
  
  // Calculate max width for positioning arrows and lines
  lines.forEach(line => {
    let width = (line.length * size) + ((line.length - 1) * (charWidth - size));
    if (width > textWidth) {
      textWidth = width;
    }
  });
  
  const totalTextHeight = (lines.length - 1) * lineHeight + size;
  
  const centerPoint = { Latitude: lat + totalTextHeight / 2, Longitude: lon + textWidth / 2 };

  // Generate text and other components
  lines.forEach((line, index) => {
    let currentLon = lon;
    for (const char of line) {
      const charCoords = getCharCoordinates(char.toUpperCase(), currentLon, currentLat, size, size);
      if (charCoords) {
        features.push({
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: charCoords as [number, number][],
          }
        });
      }
      currentLon += charWidth;
    }
    currentLat += lineHeight;
  });

  let arrowLeftWidth = 0;
  if (arrowLeft) {
      arrowLeftWidth = charWidth;
      const arrowX = lon - arrowLeftWidth;
      const arrowYCenter = lat + (totalTextHeight / 2);
      const arrowCoords = getCharCoordinates('<', arrowX, arrowYCenter - (size / 2), size, size);
      if (arrowCoords) {
          features.push({
              type: 'Feature',
              properties: {},
              geometry: {
                  type: 'LineString',
                  coordinates: arrowCoords as [number, number][],
              }
          });
      }
  }
  
  let arrowRightWidth = 0;
  if (arrowRight) {
      arrowRightWidth = charWidth;
      const arrowX = lon + textWidth + (charWidth - size);
      const arrowYCenter = lat + (totalTextHeight / 2);
      const arrowCoords = getCharCoordinates('>', arrowX, arrowYCenter - (size / 2), size, size);
      if (arrowCoords) {
          features.push({
              type: 'Feature',
              properties: {},
              geometry: {
                  type: 'LineString',
                  coordinates: arrowCoords as [number, number][],
              }
          });
      }
  }

  if (topLine) {
      const topLineY = lat + totalTextHeight + spacing;
      const startX = lon - arrowLeftWidth;
      const endX = lon + textWidth + arrowRightWidth;
      const topLineCoords = [[startX, topLineY], [endX, topLineY]];
      features.push({
          type: 'Feature',
          properties: {},
          geometry: {
              type: 'LineString',
              coordinates: topLineCoords as [number, number][],
          }
      });
  }

  if (baseLine) {
      const baseLineY = lat - spacing;
      const startX = lon - arrowLeftWidth;
      const endX = lon + textWidth + arrowRightWidth;
      const baseLineCoords = [[startX, baseLineY], [endX, baseLineY]];
      features.push({
          type: 'Feature',
          properties: {},
          geometry: {
              type: 'LineString',
              coordinates: baseLineCoords as [number, number][],
          }
      });
  }

  const rotatedFeatures = features.map(feature => {
    const rotatedCoords = (feature.geometry.coordinates as [number, number][]).map(coord =>
      RotatePoint({ Latitude: coord[1], Longitude: coord[0] }, centerPoint, rotation)
    );
    return {
      ...feature,
      geometry: {
        ...feature.geometry,
        coordinates: rotatedCoords,
      }
    };
  });

  return { features: rotatedFeatures };
};