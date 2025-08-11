import MapboxDraw from "@mapbox/mapbox-gl-draw";
import mapboxgl from "mapbox-gl";
import { svgIcons, customIconTypes } from "./svgIcons";

export const getCustomDrawStyles = () => {
    const styles = MapboxDraw.lib.theme;

    const lineStyle = {
        "line-color": [
            "case",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "APRON"]], "#FEE685",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "BUILDING"]], "gray",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "COAST"]], "#1447E6",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "DANGER"]], "red",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "PIER"]], "#FEE685",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "PROHIBIT"]], "#FF6467",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "RESTRICT"]], "#E17100",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "RUNWAY"]], "#8200DB",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "STOPBAR"]], "red",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "TAXI_CENTER"]], "#FFD230",
            ["all", ["==", ["get", "user_type"], "geo"], ["==", ["get", "user_color-attribute"], "TAXIWAY"]], "white",
            ["==", ["get", "user_type"], "rwy"], "purple",
            ["==", ["get", "user_type"], "vrt"], "#79716B",
            ["==", ["get", "user_type"], "awh"], "darkgray",
            ["==", ["get", "user_type"], "awl"], "lightgray",
            ["==", ["get", "user_type"], "mva"], "#FB64B6",
            ["==", ["get", "user_type"], "airspace"], "#62748E",
            ["==", ["get", "user_type"], "tfl"], "#3bb2d0",
            ["==", ["get", "user_type"], "geo"], "#3bb2d0",
            ["==", ["get", "user_type"], "sid"], "#9AE600",
            ["==", ["get", "user_type"], "str"], "#00D3F2",
            "#fbbd23" // Cor padrão
        ],
        "line-width": [
            "case",
            ["==", ["get", "user_type"], "sid"], 5,
            ["==", ["get", "user_type"], "str"], 5,
            2
        ],
        "line-opacity": [
            "case",
            ["==", ["get", "user_type"], "sid"], 0.5,
            ["==", ["get", "user_type"], "str"], 0.5,
            1
        ],
    };

    styles.forEach(style => {
        if (style.id === 'gl-draw-point-inactive' || style.id === 'gl-draw-point-stroke-inactive') {
            style.paint['circle-opacity'] = ["case", ["in", "user_type", ...customIconTypes], 0, 1];
        }
        if (style.id.includes('gl-draw-line')) {
            style.paint['line-color'] = lineStyle["line-color"];
            style.paint['line-width'] = lineStyle["line-width"];
        }
    });

    styles.push({
        "id": "gl-draw-point-custom-icon",
        "type": "symbol",
        "filter": ["all", ["==", "$type", "Point"], ["in", "user_type", ...customIconTypes]],
        "layout": {
            "icon-image": ["match", ["get", "user_type"], ...customIconTypes.flatMap(type => [type, `icon-${type}`]), ""],
            "icon-size": 0.75,
            "icon-allow-overlap": true
        }
    });

    return styles;
};

export const loadImages = (map: mapboxgl.Map) => {
    const promises = Object.entries(svgIcons).map(([name, svgString]) => {
        return new Promise<void>((resolve, reject) => {
            const img = new Image(32, 32);
            img.onload = () => {
                if (!map.hasImage(`icon-${name}`)) {
                    map.addImage(`icon-${name}`, img);
                }
                resolve();
            };
            img.onerror = reject;
            img.src = "data:image/svg+xml;base64," + btoa(svgString);
        });
    });
    return Promise.all(promises);
};

export const setupInitialMapLayers = (map: mapboxgl.Map, emptyGeoJSON: GeoJSON.FeatureCollection) => {
    map.addSource('measure-line-source', { type: 'geojson', data: emptyGeoJSON });
    map.addLayer({ id: 'measure-line-layer', type: 'line', source: 'measure-line-source', paint: { 'line-color': '#fbbd23', 'line-width': 3, 'line-dasharray': [2, 2] }});
    map.addSource('circle-fill-source', { type: 'geojson', data: emptyGeoJSON });
    map.addLayer({ id: 'circle-fill-layer', type: 'fill', source: 'circle-fill-source', paint: { 'fill-color': '#fbbd23', 'fill-opacity': 0.1, 'fill-outline-color': '#fbbd23' }});
    map.addSource('feature-labels-source', { type: 'geojson', data: emptyGeoJSON });
    map.addLayer({
        id: 'feature-labels-layer',
        type: 'symbol',
        source: 'feature-labels-source',
        layout: {
            'text-field': ['get', 'name'],
            'text-font': ['Open Sans Regular'],
            'text-size': 12,
            'text-anchor': 'top',
            'text-offset': [0, 1.5],
            'text-allow-overlap': false
        },
        paint: {
            'text-color': '#ffffff',
            'text-halo-color': '#000000',
            'text-halo-width': 1.5
        }
    });
};