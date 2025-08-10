import React, { useState, useEffect } from 'react';
import GeoTiffUploader from './GeoTiffUploader';
import ExportForm from './ExportForm';
import { UploadCloud, Settings, Terminal, Trash2, Clipboard, Maximize, X } from 'lucide-react';
import { toast } from 'react-toastify';
import CodeMirror from '@uiw/react-codemirror';
import { okaidia } from '@uiw/codemirror-theme-okaidia';
import { EditorView } from "@codemirror/view";

const FeatureEditor = ({ feature, onSave, onDelete }: { feature: GeoJSON.Feature, onSave: (feature: GeoJSON.Feature) => void, onDelete: () => void }) => {
  // Estados de propriedades gerais
  const [name, setName] = React.useState(feature.properties?.name || '');
  const [type, setType] = React.useState(feature.properties?.type || 'general');
  
  // Estados de propriedades 'geo'
  const [colorAttribute, setColorAttribute] = React.useState(feature.properties?.['color-attribute'] || '');
  
  // Estados de propriedades 'tfl'
  const [polygonType, setPolygonType] = React.useState(feature.properties?.['polygon-type'] || 'STATIC');
  const [polygonTypeValue, setPolygonTypeValue] = React.useState(feature.properties?.['polygon-type-value'] || '');
  const [fillColor, setFillColor] = React.useState(feature.properties?.['fill-color'] || '#000000');
  const [strokeWidth, setStrokeWidth] = React.useState(feature.properties?.['stroke-width'] || 1);
  const [strokeColor, setStrokeColor] = React.useState(feature.properties?.['stroke-color'] || '#000000');
  const [fillColorClear, setFillColorClear] = React.useState(feature.properties?.['fill-color-clear'] || false);

  // Estados de propriedades 'apt'
  const [aptElevation, setAptElevation] = useState(feature.properties?.elevation || 0);
  const [transitionAltitude, setTransitionAltitude] = useState(feature.properties?.['transition-altitude'] || 0);
  const [airfieldName, setAirfieldName] = useState(feature.properties?.['airfield-name'] || '');
  const [hideTag, setHideTag] = useState(feature.properties?.['hide-tag'] || false);
  const [installationType, setInstallationType] = useState(feature.properties?.['installation-type'] || '0');

  // Estados de propriedades 'elev'
  const [elevElevation, setElevElevation] = useState(feature.properties?.elevation || 0);
  const [elevText, setElevText] = useState(feature.properties?.text || '');

  // Estados de propriedades 'fix'
  const [fixType, setFixType] = useState(feature.properties?.['fix-type'] || '0');
  const [fixIsBoundary, setFixIsBoundary] = useState(feature.properties?.['fix-is-boundary'] || '0');

  // Estados de propriedades 'ndb'
  const [ndbFrequency, setNdbFrequency] = useState(feature.properties?.frequency || '000.0');
  const [ndbVisibility, setNdbVisibility] = useState(feature.properties?.visibility || '0');

  // Estados de propriedades 'vor'
  const [vorFrequency, setVorFrequency] = useState(feature.properties?.frequency || '000.00');
  const [vorVisibility, setVorVisibility] = useState(feature.properties?.visibility || '0');
  const [vorType, setVorType] = useState(feature.properties?.['vor-type'] || '0');
  const [tacanChannel, setTacanChannel] = useState(feature.properties?.['tacan-channel'] || '');
  
  // Estados de propriedades 'gts'
  const [gtsAirportIcao, setGtsAirportIcao] = useState(feature.properties?.['airport-icao'] || '');
  const [gateType, setGateType] = useState(feature.properties?.['gate-type'] || 'L');

  // Estados de propriedades 'txi'
  const [txiAirportIcao, setTxiAirportIcao] = useState(feature.properties?.['airport-icao'] || '');

  // Estados de propriedades 'vfi'
  const [vfiAltitude, setVfiAltitude] = useState(feature.properties?.altitude || 0);
  const [vfiFixType, setVfiFixType] = useState(feature.properties?.['fix-type'] || '0');

  // Estados para 'rwy'
  const [primaryRunwayNumber, setPrimaryRunwayNumber] = useState(feature.properties?.['primary-runway-number'] || '');
  const [oppositeRunwayNumber, setOppositeRunwayNumber] = useState(feature.properties?.['opposite-runway-number'] || '');
  const [primaryRunwayElevation, setPrimaryRunwayElevation] = useState(feature.properties?.['primary-runway-elevation'] || 0);
  const [oppositeRunwayElevation, setOppositeRunwayElevation] = useState(feature.properties?.['opposite-runway-elevation'] || 0);
  const [primaryRunwayCourse, setPrimaryRunwayCourse] = useState(feature.properties?.['primary-runway-course'] || 0);
  const [oppositeRunwayCourse, setOppositeRunwayCourse] = useState(feature.properties?.['opposite-runway-course'] || 0);

  // Estados para 'airspace'
  const [airspaceFontSize, setAirspaceFontSize] = useState(feature.properties?.['font-size'] || 15);

  // Estados para 'mva'
  const [mvaDescription, setMvaDescription] = useState(feature.properties?.description || '');
  const [mvaFontSize, setMvaFontSize] = useState(feature.properties?.['font-size'] || 15);

  // Estados para 'sid' (Point)
  const [sidAirportIdentifier, setSidAirportIdentifier] = useState(feature.properties?.['airport-identifier'] || '');
  const [sidRunway, setSidRunway] = useState(feature.properties?.runway || '');
  const [sidType, setSidType] = useState(feature.properties?.['sid-type'] || '0');
  const [sidTransition, setSidTransition] = useState(feature.properties?.transition || '');
  const [sidRnav, setSidRnav] = useState(feature.properties?.rnav || 0);

  // Estados para 'sid' (Line)
  const [sidInformation, setSidInformation] = useState(feature.properties?.information || '');

  // Estados para 'str' (Point)
  const [strAirportIdentifier, setStrAirportIdentifier] = useState(feature.properties?.['airport-identifier'] || '');
  const [strRunway, setStrRunway] = useState(feature.properties?.runway || '');
  const [strSTARType, setStrSTARType] = useState(feature.properties?.['star-type'] || '0'); // Changed to STAR Type
  const [strTransition, setStrTransition] = useState(feature.properties?.transition || '');
  const [strRnav, setStrRnav] = useState(feature.properties?.rnav || 0);

  // Estados para 'str' (Line)
  const [strInformation, setStrInformation] = useState(feature.properties?.information || '');


  const isPoint = feature.geometry.type === 'Point';
  const isLine = feature.geometry.type === 'LineString';
  const isPolygon = feature.geometry.type === 'Polygon';

  React.useEffect(() => {
    if (feature.properties) {
        setName(feature.properties.name || '');
        setType(feature.properties.type || 'general');
        setColorAttribute(feature.properties['color-attribute'] || '');
        setPolygonType(feature.properties['polygon-type'] || 'STATIC');
        setPolygonTypeValue(feature.properties['polygon-type-value'] || '');
        setFillColor(feature.properties['fill-color'] || '#000000');
        setStrokeWidth(feature.properties['stroke-width'] || 1);
        setStrokeColor(feature.properties['stroke-color'] || '#000000');
        setFillColorClear(feature.properties['fill-color-clear'] || false);
        setAptElevation(feature.properties.elevation || 0);
        setTransitionAltitude(feature.properties['transition-altitude'] || 0);
        setAirfieldName(feature.properties['airfield-name'] || '');
        setHideTag(feature.properties['hide-tag'] || false);
        setInstallationType(feature.properties['installation-type'] || '0');
        setElevElevation(feature.properties.elevation || 0);
        setElevText(feature.properties.text || '');
        setFixType(feature.properties['fix-type'] || '0');
        setFixIsBoundary(feature.properties['fix-is-boundary'] || '0');
        setNdbFrequency(feature.properties.frequency || '000.0');
        setNdbVisibility(feature.properties.visibility || '0');
        setVorFrequency(feature.properties.frequency || '000.00');
        setVorVisibility(feature.properties.visibility || '0');
        setVorType(feature.properties['vor-type'] || '0');
        setTacanChannel(feature.properties['tacan-channel'] || '');
        setGtsAirportIcao(feature.properties['airport-icao'] || '');
        setGateType(feature.properties['gate-type'] || 'L');
        setTxiAirportIcao(feature.properties['airport-icao'] || '');
        setVfiAltitude(feature.properties.altitude || 0);
        setVfiFixType(feature.properties['fix-type'] || '0');
        setPrimaryRunwayNumber(feature.properties['primary-runway-number'] || '');
        setOppositeRunwayNumber(feature.properties['opposite-runway-number'] || '');
        setPrimaryRunwayElevation(feature.properties['primary-runway-elevation'] || 0);
        setOppositeRunwayElevation(feature.properties['opposite-runway-elevation'] || 0);
        setPrimaryRunwayCourse(feature.properties['primary-runway-course'] || 0);
        setOppositeRunwayCourse(feature.properties['opposite-runway-course'] || 0);
        setAirspaceFontSize(feature.properties['font-size'] || 15);
        setMvaDescription(feature.properties.description || '');
        setMvaFontSize(feature.properties['font-size'] || 15);
        // Initialize SID properties
        setSidAirportIdentifier(feature.properties?.['airport-identifier'] || '');
        setSidRunway(feature.properties?.runway || '');
        setSidType(feature.properties?.['sid-type'] || '0');
        setSidTransition(feature.properties?.transition || '');
        setSidRnav(feature.properties?.rnav || 0);
        setSidInformation(feature.properties?.information || '');
        // Initialize STAR properties
        setStrAirportIdentifier(feature.properties?.['airport-identifier'] || '');
        setStrRunway(feature.properties?.runway || '');
        setStrSTARType(feature.properties?.['star-type'] || '0'); // Changed to STAR Type
        setStrTransition(feature.properties?.transition || '');
        setStrRnav(feature.properties?.rnav || 0);
        setStrInformation(feature.properties?.information || '');
    }
  }, [feature]);

  const handleSave = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation(); 
    
    let newProperties: GeoJSON.GeoJsonProperties = {
        ...feature.properties,
        name,
        type,
    };

    if (type === 'geo') {
        Object.assign(newProperties, { 'color-attribute': colorAttribute });
    } else if (type === 'tfl') {
        Object.assign(newProperties, { 'polygon-type': polygonType, 'polygon-type-value': polygonTypeValue, 'fill-color': fillColor, 'stroke-width': strokeWidth, 'stroke-color': strokeColor, 'fill-color-clear': fillColorClear });
    } else if (type === 'apt') {
        Object.assign(newProperties, { elevation: aptElevation, 'transition-altitude': transitionAltitude, 'airfield-name': airfieldName, 'hide-tag': hideTag, 'installation-type': installationType });
    } else if (type === 'elev') {
        Object.assign(newProperties, { elevation: elevElevation, text: elevText });
    } else if (type === 'fix') {
        Object.assign(newProperties, { 'fix-type': fixType, 'fix-is-boundary': fixIsBoundary });
    } else if (type === 'ndb') {
        Object.assign(newProperties, { frequency: ndbFrequency, visibility: ndbVisibility });
    } else if (type === 'vor') {
        Object.assign(newProperties, { frequency: vorFrequency, visibility: vorVisibility, 'vor-type': vorType, 'tacan-channel': tacanChannel });
    } else if (type === 'gts') {
        Object.assign(newProperties, { 'airport-icao': gtsAirportIcao, 'gate-type': gateType });
    } else if (type === 'txi') {
        Object.assign(newProperties, { 'airport-icao': txiAirportIcao });
    } else if (type === 'vfi') {
        Object.assign(newProperties, { altitude: vfiAltitude, 'fix-type': vfiFixType });
    } else if (type === 'rwy') {
        Object.assign(newProperties, { 'primary-runway-number': primaryRunwayNumber, 'opposite-runway-number': oppositeRunwayNumber, 'primary-runway-elevation': primaryRunwayElevation, 'opposite-runway-elevation': oppositeRunwayElevation, 'primary-runway-course': primaryRunwayCourse, 'opposite-runway-course': oppositeRunwayCourse });
    } else if (type === 'airspace') {
        Object.assign(newProperties, { 'font-size': airspaceFontSize });
    } else if (type === 'mva') {
        Object.assign(newProperties, { description: mvaDescription, 'font-size': mvaFontSize });
    } else if (type === 'sid') {
        if (isPoint) {
            Object.assign(newProperties, { 
                'airport-identifier': sidAirportIdentifier, 
                runway: sidRunway, 
                'sid-type': sidType, 
                transition: sidTransition, 
                rnav: sidRnav 
            });
        } else if (isLine) {
            Object.assign(newProperties, { information: sidInformation });
        }
    } else if (type === 'str') { // New STAR properties
        if (isPoint) {
            Object.assign(newProperties, { 
                'airport-identifier': strAirportIdentifier, 
                runway: strRunway, 
                'star-type': strSTARType, // Changed to STAR Type
                transition: strTransition, 
                rnav: strRnav 
            });
        } else if (isLine) {
            Object.assign(newProperties, { information: strInformation });
        }
    }

    const updatedFeature = { ...feature, properties: newProperties };
    onSave(updatedFeature);
    toast.success("Properties saved successfully!");
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-amber-500">Edit Feature</h3>
        <button onClick={onDelete} title="Delete Feature" className="p-2 text-red-500 hover:bg-neutral-700 rounded-md">
          <Trash2 size={18} />
        </button>
      </div>
      
      <div>
        <label htmlFor="feature-type" className="block font-semibold text-neutral-100 mb-2">Type</label>
        <select 
            id="feature-type" 
            value={type} 
            onChange={(e) => setType(e.target.value)} 
            className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"
        >
            <optgroup label="General">
              <option value="general">General data</option>
            </optgroup>
            
            {isPoint && (
              <optgroup label="Point">
                <option value="apt">Airports (.apt)</option>
                <option value="elev">Elevation Data (.elev)</option>
                <option value="fix">Navigation Fixes (.fix)</option>
                <option value="vor">VOR Navaids (.vor)</option>
                <option value="ndb">NDB Navaids (.ndb)</option>
                <option value="gts">Gates & Parking (.gts)</option>
                <option value="txi">Taxiway Labels (.txi)</option>
                <option value="vfi">VFR Fixes (.vfi)</option>
              </optgroup>
            )}

            {isLine && (
              <optgroup label="Line">
                <option value="rwy">Runways (.rwy)</option>
                <option value="vrt">VFR Routes (.vrt)</option>
                <option value="geo">Geographic Lines (.geo)</option>
              </optgroup>
            )}

            {isPolygon && (
              <optgroup label="Polygon">
                <option value="tfl">Static Polygons (.tfl)</option>
              </optgroup>
            )}

            {(isPoint || isLine) && (
              <optgroup label="Point and Line">
                <option value="awh">High Altitude Airways (.awh)</option>
                <option value="awl">Low Altitude Airways (.awl)</option>
                <option value="mva">Minimum Vectoring Altitude (.mva)</option>
                <option value="airspace">Airspace (.airspace or .artcc)</option>
              </optgroup>
            )}

            {(isPoint || isLine) && (
              <optgroup label="Multipoint">
                <option value="sid">Standard Departures (SID) (.sid)</option>
                <option value="str">Standard Arrivals (STAR) (.str)</option>
              </optgroup>
            )}
        </select>
      </div>

      <div>
        <label htmlFor="feature-name" className="block font-semibold text-neutral-100 mb-2">Name</label>
        <input id="feature-name" type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
      </div>

      {isPoint && type === 'apt' && ( <div className="border-t border-neutral-700 pt-4 mt-4 space-y-4"> <div> <label htmlFor="apt-elevation" className="block font-semibold text-neutral-100 mb-2">Elevation</label> <input id="apt-elevation" type="number" value={aptElevation} onChange={(e) => setAptElevation(parseInt(e.target.value, 10) || 0)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> <div> <label htmlFor="transition-altitude" className="block font-semibold text-neutral-100 mb-2">Transiction altitude</label> <input id="transition-altitude" type="number" value={transitionAltitude} onChange={(e) => setTransitionAltitude(parseInt(e.target.value, 10) || 0)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> <div> <label htmlFor="airfield-name" className="block font-semibold text-neutral-100 mb-2">Airfield name</label> <input id="airfield-name" type="text" value={airfieldName} onChange={(e) => setAirfieldName(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> <div className="flex items-center gap-2"> <input id="hide-tag" type="checkbox" checked={hideTag} onChange={(e) => setHideTag(e.target.checked)} className="form-checkbox h-5 w-5 rounded bg-neutral-800 text-amber-500 border-neutral-600 focus:ring-amber-500"/> <label htmlFor="hide-tag" className="text-neutral-100">Hide tag</label> </div> <div> <label htmlFor="installation-type" className="block font-semibold text-neutral-100 mb-2">Type of installation</label> <select id="installation-type" value={installationType} onChange={(e) => setInstallationType(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"> <option value="0">0=Airport</option> <option value="1">1=Helipad</option> <option value="2">2=Military</option> <option value="3">3=Private</option> <option value="4">4=Uncontrolled</option> </select> </div> </div> )}
      {isPoint && type === 'elev' && ( <div className="border-t border-neutral-700 pt-4 mt-4 space-y-4"> <div> <label htmlFor="elev-elevation" className="block font-semibold text-neutral-100 mb-2">Elevation</label> <input id="elev-elevation" type="number" value={elevElevation} onChange={(e) => setElevElevation(parseInt(e.target.value, 10) || 0)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> <div> <label htmlFor="elev-text" className="block font-semibold text-neutral-100 mb-2">Text</label> <input id="elev-text" type="text" value={elevText} onChange={(e) => setElevText(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> </div> )}
      {isPoint && type === 'fix' && ( <div className="border-t border-neutral-700 pt-4 mt-4 space-y-4"> <div> <label htmlFor="fix-type" className="block font-semibold text-neutral-100 mb-2">Fix Type</label> <select id="fix-type" value={fixType} onChange={(e) => setFixType(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"> <option value="0">0 = Enroute</option> <option value="1">1 = Terminal</option> <option value="2">2 = Both</option> <option value="3">3 = Hidden</option> </select> </div> <div> <label htmlFor="fix-is-boundary" className="block font-semibold text-neutral-100 mb-2">Fix is boundary</label> <select id="fix-is-boundary" value={fixIsBoundary} onChange={(e) => setFixIsBoundary(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"> <option value="0">0 = OFF</option> <option value="1">1 = ON</option> </select> </div> </div> )}
      {isPoint && type === 'ndb' && ( <div className="border-t border-neutral-700 pt-4 mt-4 space-y-4"> <div> <label htmlFor="ndb-frequency" className="block font-semibold text-neutral-100 mb-2">Frequency</label> <input id="ndb-frequency" type="number" step="0.1" value={ndbFrequency} onChange={(e) => setNdbFrequency(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> <div> <label htmlFor="ndb-visibility" className="block font-semibold text-neutral-100 mb-2">Visibility</label> <select id="ndb-visibility" value={ndbVisibility} onChange={(e) => setNdbVisibility(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"> <option value="0">0 = Show</option> <option value="1">1 = Hide</option> </select> </div> </div> )}
      {isPoint && type === 'vor' && ( <div className="border-t border-neutral-700 pt-4 mt-4 space-y-4"> <div> <label htmlFor="vor-frequency" className="block font-semibold text-neutral-100 mb-2">Frequency</label> <input id="vor-frequency" type="number" step="0.01" value={vorFrequency} onChange={(e) => setVorFrequency(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> <div> <label htmlFor="vor-visibility" className="block font-semibold text-neutral-100 mb-2">Visibility</label> <select id="vor-visibility" value={vorVisibility} onChange={(e) => setVorVisibility(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"> <option value="0">0 = Show</option> <option value="1">1 = Hide</option> </select> </div> <div> <label htmlFor="vor-type" className="block font-semibold text-neutral-100 mb-2">VOR Type</label> <select id="vor-type" value={vorType} onChange={(e) => setVorType(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"> <option value="0">0 = VOR</option> <option value="1">1 = VORDME</option> <option value="2">2 = VORTACAN</option> <option value="3">3 = TACAN</option> <option value="4">4 = DME</option> </select> </div> <div> <label htmlFor="tacan-channel" className="block font-semibold text-neutral-100 mb-2">TACAN Channel Info</label> <input id="tacan-channel" type="text" value={tacanChannel} onChange={(e) => setTacanChannel(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> </div> )}
      {isPoint && type === 'gts' && ( <div className="border-t border-neutral-700 pt-4 mt-4 space-y-4"> <div> <label htmlFor="gts-icao" className="block font-semibold text-neutral-100 mb-2">Airport ICAO</label> <input id="gts-icao" type="text" value={gtsAirportIcao} onChange={(e) => setGtsAirportIcao(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> <div> <label htmlFor="gts-gate-type" className="block font-semibold text-neutral-100 mb-2">Gate type</label> <select id="gts-gate-type" value={gateType} onChange={(e) => setGateType(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"> <option value="L">L = Light</option> <option value="M">M = Medium</option> <option value="H">H = Heavy</option> <option value="S">S = Super</option> <option value="G">G = General Aviation</option> </select> </div> </div> )}
      {isPoint && type === 'txi' && ( <div className="border-t border-neutral-700 pt-4 mt-4 space-y-4"> <div> <label htmlFor="txi-icao" className="block font-semibold text-neutral-100 mb-2">Airport ICAO</label> <input id="txi-icao" type="text" value={txiAirportIcao} onChange={(e) => setTxiAirportIcao(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> </div> )}
      {isPoint && type === 'vfi' && ( <div className="border-t border-neutral-700 pt-4 mt-4 space-y-4"> <div> <label htmlFor="vfi-altitude" className="block font-semibold text-neutral-100 mb-2">Altitude</label> <input id="vfi-altitude" type="number" value={vfiAltitude} onChange={(e) => setVfiAltitude(parseInt(e.target.value, 10) || 0)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> <div> <label htmlFor="vfi-fix-type" className="block font-semibold text-neutral-100 mb-2">Fix type</label> <select id="vfi-fix-type" value={vfiFixType} onChange={(e) => setVfiFixType(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"> <option value="0">0 = VFR mandatory</option> <option value="1">1 = VFR</option> <option value="2">2 = VFR HELI</option> <option value="3">3 = VFR AREA</option> </select> </div> </div> )}
      {isLine && type === 'rwy' && ( <div className="border-t border-neutral-700 pt-4 mt-4 space-y-4"> <div> <label className="block font-semibold text-neutral-100 mb-2">Primary Runway Number</label> <input type="text" value={primaryRunwayNumber} onChange={(e) => setPrimaryRunwayNumber(e.target.value)} placeholder="10R" className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> <div> <label className="block font-semibold text-neutral-100 mb-2">Opposite Runway Number</label> <input type="text" value={oppositeRunwayNumber} onChange={(e) => setOppositeRunwayNumber(e.target.value)} placeholder="28L" className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> <div> <label className="block font-semibold text-neutral-100 mb-2">Primary Runway Elevation</label> <input type="number" value={primaryRunwayElevation} onChange={(e) => setPrimaryRunwayElevation(parseInt(e.target.value, 10) || 0)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> <div> <label className="block font-semibold text-neutral-100 mb-2">Opposite Runway Elevation</label> <input type="number" value={oppositeRunwayElevation} onChange={(e) => setOppositeRunwayElevation(parseInt(e.target.value, 10) || 0)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> <div> <label className="block font-semibold text-neutral-100 mb-2">Primary Runway Course</label> <input type="number" value={primaryRunwayCourse} onChange={(e) => setPrimaryRunwayCourse(parseInt(e.target.value, 10) || 0)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> <div> <label className="block font-semibold text-neutral-100 mb-2">Opposite Runway Course</label> <input type="number" value={oppositeRunwayCourse} onChange={(e) => setOppositeRunwayCourse(parseInt(e.target.value, 10) || 0)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> </div> )}
      {isPoint && type === 'airspace' && ( <div className="border-t border-neutral-700 pt-4 mt-4 space-y-4"> <div> <label className="block font-semibold text-neutral-100 mb-2">Font Size</label> <input type="number" value={airspaceFontSize} onChange={(e) => setAirspaceFontSize(parseInt(e.target.value, 10) || 15)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> </div> )}
      {isPoint && type === 'mva' && ( <div className="border-t border-neutral-700 pt-4 mt-4 space-y-4"> <div> <label className="block font-semibold text-neutral-100 mb-2">Description</label> <input type="text" value={mvaDescription} onChange={(e) => setMvaDescription(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> <div> <label className="block font-semibold text-neutral-100 mb-2">Font Size</label> <input type="number" value={mvaFontSize} onChange={(e) => setMvaFontSize(parseInt(e.target.value, 10) || 15)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> </div> )}
      {type === 'geo' && ( <div className="border-t border-neutral-700 pt-4 mt-4 space-y-4"> <div> <label htmlFor="color-attribute" className="block font-semibold text-neutral-100 mb-2">Color Attribute</label> <select id="color-attribute" value={colorAttribute} onChange={(e) => setColorAttribute(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"> <option value=""></option> <option>APRON</option> <option>BUILDING</option> <option>COAST</option> <option>DANGER</option> <option>PIER</option> <option>PROHIBIT</option> <option>RESTRICT</option> <option>RUNWAY</option> <option>STOPBAR</option> <option>TAXI_CENTER</option> <option>TAXIWAY</option> </select> </div> </div> )}
      {type === 'tfl' && ( <div className="border-t border-neutral-700 pt-4 mt-4 space-y-4"> <div> <label htmlFor="polygon-type" className="block font-semibold text-neutral-100 mb-2">Polygon Type</label> <select id="polygon-type" value={polygonType} onChange={(e) => setPolygonType(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"> <option value="STATIC">STATIC</option> <option value="DYNAMIC">DYNAMIC</option> </select> </div> {polygonType === 'DYNAMIC' && ( <div> <label htmlFor="polygon-type-value" className="block font-semibold text-neutral-100 mb-2">Polygon Type Value</label> <input id="polygon-type-value" type="text" value={polygonTypeValue} onChange={(e) => setPolygonTypeValue(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> )} <div> <label htmlFor="fill-color" className="block font-semibold text-neutral-100 mb-2">Fill Color</label> <div className="flex items-center gap-2"> <input id="fill-color-picker" type="color" value={fillColor} onChange={(e) => setFillColor(e.target.value)} className="w-1/4 h-10 p-1 rounded-md bg-neutral-800 cursor-pointer"/> <input id="fill-color-text" type="text" value={fillColor} onChange={(e) => setFillColor(e.target.value)} className="w-3/4 p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> </div> <div> <label htmlFor="stroke-width" className="block font-semibold text-neutral-100 mb-2">Stroke Width</label> <input id="stroke-width" type="number" value={strokeWidth} onChange={(e) => setStrokeWidth(parseInt(e.target.value, 10) || 0)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> <div> <label htmlFor="stroke-color" className="block font-semibold text-neutral-100 mb-2">Stroke Color</label> <div className="flex items-center gap-2"> <input id="stroke-color-picker" type="color" value={strokeColor} onChange={(e) => setStrokeColor(e.target.value)} className="w-1/4 h-10 p-1 rounded-md bg-neutral-800 cursor-pointer"/> <input id="stroke-color-text" type="text" value={strokeColor} onChange={(e) => setStrokeColor(e.target.value)} className="w-3/4 p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/> </div> </div> <div className="flex items-center gap-2"> <input id="fill-color-clear" type="checkbox" checked={fillColorClear} onChange={(e) => setFillColorClear(e.target.checked)} className="form-checkbox h-5 w-5 rounded bg-neutral-800 text-amber-500 border-neutral-600 focus:ring-amber-500"/> <label htmlFor="fill-color-clear" className="text-neutral-100">Fill Color Clear</label> </div> </div> )}
      
      {type === 'sid' && isPoint && (
        <div className="border-t border-neutral-700 pt-4 mt-4 space-y-4">
          <div>
            <label htmlFor="sid-airport-identifier" className="block font-semibold text-neutral-100 mb-2">Airport Identifier</label>
            <input id="sid-airport-identifier" type="text" value={sidAirportIdentifier} onChange={(e) => setSidAirportIdentifier(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
          </div>
          <div>
            <label htmlFor="sid-runway" className="block font-semibold text-neutral-100 mb-2">Runway</label>
            <input id="sid-runway" type="text" value={sidRunway} onChange={(e) => setSidRunway(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
          </div>
          <div>
            <label htmlFor="sid-type" className="block font-semibold text-neutral-100 mb-2">SID Type</label>
            <select id="sid-type" value={sidType} onChange={(e) => setSidType(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600">
              <option value="0">0=SID</option>
              <option value="1">1=Transition</option>
              <option value="2">2=Holding</option>
              <option value="3">3=IAP</option>
              <option value="4">4=FAP</option>
              <option value="5">5=GO Around</option>
            </select>
          </div>
          <div>
            <label htmlFor="sid-transition" className="block font-semibold text-neutral-100 mb-2">Transition</label>
            <input id="sid-transition" type="text" value={sidTransition} onChange={(e) => setSidTransition(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
          </div>
          <div>
            <label htmlFor="sid-rnav" className="block font-semibold text-neutral-100 mb-2">RNAV</label>
            <input id="sid-rnav" type="number" value={sidRnav} onChange={(e) => setSidRnav(parseInt(e.target.value, 10) || 0)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
          </div>
        </div>
      )}

      {type === 'sid' && isLine && (
        <div className="border-t border-neutral-700 pt-4 mt-4 space-y-4">
          <div>
            <label htmlFor="sid-information" className="block font-semibold text-neutral-100 mb-2">Information</label>
            <input id="sid-information" type="text" value={sidInformation} onChange={(e) => setSidInformation(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
          </div>
        </div>
      )}

      {type === 'str' && isPoint && (
        <div className="border-t border-neutral-700 pt-4 mt-4 space-y-4">
          <div>
            <label htmlFor="str-airport-identifier" className="block font-semibold text-neutral-100 mb-2">Airport Identifier</label>
            <input id="str-airport-identifier" type="text" value={strAirportIdentifier} onChange={(e) => setStrAirportIdentifier(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
          </div>
          <div>
            <label htmlFor="str-runway" className="block font-semibold text-neutral-100 mb-2">Runway</label>
            <input id="str-runway" type="text" value={strRunway} onChange={(e) => setStrRunway(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
          </div>
          <div>
            <label htmlFor="str-star-type" className="block font-semibold text-neutral-100 mb-2">STAR Type</label>
            <select id="str-star-type" value={strSTARType} onChange={(e) => setStrSTARType(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600">
              <option value="0">0=STAR</option>
              <option value="1">1=Transition</option>
              <option value="2">2=Holding</option>
              <option value="3">3=IAP</option>
              <option value="4">4=FAP</option>
              <option value="5">5=GO Around</option>
            </select>
          </div>
          <div>
            <label htmlFor="str-transition" className="block font-semibold text-neutral-100 mb-2">Transition</label>
            <input id="str-transition" type="text" value={strTransition} onChange={(e) => setStrTransition(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
          </div>
          <div>
            <label htmlFor="str-rnav" className="block font-semibold text-neutral-100 mb-2">RNAV</label>
            <input id="str-rnav" type="number" value={strRnav} onChange={(e) => setStrRnav(parseInt(e.target.value, 10) || 0)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
          </div>
        </div>
      )}

      {type === 'str' && isLine && (
        <div className="border-t border-neutral-700 pt-4 mt-4 space-y-4">
          <div>
            <label htmlFor="str-information" className="block font-semibold text-neutral-100 mb-2">Information</label>
            <input id="str-information" type="text" value={strInformation} onChange={(e) => setStrInformation(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
          </div>
        </div>
      )}
      
      <button 
        onClick={handleSave}
        className="w-full px-4 py-2 mt-4 text-sm font-medium text-white rounded-md bg-amber-600 hover:bg-amber-700 focus:outline-none"
      >
        Save Properties
      </button>
    </div>
  );
}

const OutputDisplay = ({ output, onOutputChange }: { output: string, onOutputChange: (value: string) => void }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleCopy = () => {
    if (output) {
      navigator.clipboard.writeText(output);
      toast.info("Copied to clipboard!");
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
            setIsExpanded(false);
        }
    };

    if (isExpanded) {
        window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
        window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isExpanded]);

  const codeEditorComponent = (
    <CodeMirror
        value={output}
        height="100%"
        theme={okaidia}
        extensions={[EditorView.theme({
            '&': {
                fontSize: '11px',
            }
        })]}
        onChange={(value) => onOutputChange(value)}
    />
  );

  return (
    <div className="w-full h-full flex flex-col space-y-4">
        <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-amber-500">Export Result</h3>
            <div className="flex items-center gap-2">
                <button
                    onClick={handleCopy}
                    title="Copy to Clipboard"
                    className="flex items-center gap-2 px-3 py-1 text-sm rounded-md bg-neutral-700 hover:bg-neutral-600 text-neutral-300"
                >
                    <Clipboard size={14} />
                    Copy
                </button>
                <button
                    onClick={() => setIsExpanded(true)}
                    title="Expand Editor"
                    className="flex items-center gap-2 px-3 py-1 text-sm rounded-md bg-neutral-700 hover:bg-neutral-600 text-neutral-300"
                >
                    <Maximize size={14} />
                    Expand
                </button>
            </div>
        </div>
        <div className="flex-1 rounded-md overflow-hidden border border-neutral-700 overflow-y-auto">
            {codeEditorComponent}
        </div>

        {isExpanded && (
            <div className="fixed inset-0 bg-neutral-900 z-50 flex flex-col p-4 animate-fade-in">
                <div className="flex justify-between items-center mb-2 flex-shrink-0">
                    <h3 className="text-lg font-bold text-amber-500">Expanded Editor</h3>
                    <button
                        onClick={() => setIsExpanded(false)}
                        className="p-2 rounded-full text-white hover:bg-neutral-700"
                        title="Close (Esc)"
                    >
                        <X size={24} />
                    </button>
                </div>
                <div className="flex-1 rounded-md overflow-hidden border border-neutral-700">
                    {codeEditorComponent}
                </div>
            </div>
        )}
    </div>
  );
};


type SidebarProps = {
  view: string | null;
  onFileSelect: (file: File) => void;
  onOpacityChange: (opacity: number) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedFeature: GeoJSON.Feature | null;
  onFeatureUpdate: (feature: GeoJSON.Feature) => void;
  onDeleteFeature: () => void;
  tiffBlob: Blob | null;
  onRemoveTiff: () => void;
  onExport: (formState: any) => void;
  exportOutput: string;
  onExportOutputChange: (value: string) => void;
  tiffInputRef: React.RefObject<HTMLInputElement>;
};

const Sidebar = ({ view, onFileSelect, onOpacityChange, activeTab, setActiveTab, selectedFeature, onFeatureUpdate, onDeleteFeature, tiffBlob, onRemoveTiff, onExport, exportOutput, onExportOutputChange, tiffInputRef }: SidebarProps) => {

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Input':
        if (view === 'uploader') {
          return <GeoTiffUploader onFileSelect={onFileSelect} onOpacityChange={onOpacityChange} tiffBlob={tiffBlob} onRemoveTiff={onRemoveTiff} tiffInputRef={tiffInputRef} />;
        }
        if (view === 'export-form') {
          return <ExportForm onExport={onExport} />;
        }
        return (
          <div className="text-center text-neutral-400 p-8">
            <p>Use the menu <span className="font-semibold text-neutral-200">DATA &gt; Open .tif image</span> or <span className="font-semibold text-neutral-200">DATA &gt; Open KML file</span> to get started.</p>
          </div>
        );
      case 'Output':
        return <OutputDisplay output={exportOutput} onOutputChange={onExportOutputChange} />;
      case 'Options':
        if (selectedFeature) {
          return <FeatureEditor feature={selectedFeature} onSave={onFeatureUpdate} onDelete={onDeleteFeature} />;
        }
        return <div className="text-neutral-400 p-4">Select or draw a feature on the map to edit.</div>;
      default:
        return null;
    }
  };

  const TabButton = ({ name, icon }: { name: string, icon: React.ReactNode }) => (
    <button
      onClick={() => setActiveTab(name)}
      className={`flex-1 flex items-center justify-center gap-2 p-3 text-sm font-medium border-b-2 transition-colors hover:border-amber-800 ${ activeTab === name ? 'border-amber-500 text-amber-500' : 'border-transparent text-neutral-400 hover:text-neutral-200' }`}
    >
      {icon}
      {name}
    </button>
  );

  return (
    <aside className="w-96 flex flex-col border-r border-neutral-700 bg-neutral-900">
      <div className="flex border-b border-neutral-700">
        <TabButton name="Input" icon={<UploadCloud size={16} />} />
        <TabButton name="Output" icon={<Terminal size={16} />} />
        <TabButton name="Options" icon={<Settings size={16} />} />
      </div>
      <div className="flex-1 p-6 overflow-y-auto">
        {renderTabContent()}
      </div>
    </aside>
  );
};

export default Sidebar;
