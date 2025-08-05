import React, { useState } from 'react';

type ExportFormProps = {
  onExport: (formState: any) => void;
};

const ExportForm = ({ onExport }: ExportFormProps) => {
  const [exportDestination, setExportDestination] = useState('GEO');
  const [replaceProperties, setReplaceProperties] = useState(true);
  const [colorAttribute, setColorAttribute] = useState(''); 
  const [dashInterval, setDashInterval] = useState(false);
  const [dashIntervalValue, setDashIntervalValue] = useState(25);
  const [prefix, setPrefix] = useState('');
  const [useNameAsPrefix, setUseNameAsPrefix] = useState(false);
  const [polygonType, setPolygonType] = useState('STATIC');
  const [polygonTypeValue, setPolygonTypeValue] = useState('UNDEFINED');
  const [fillColor, setFillColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(1);
  const [strokeColor, setStrokeColor] = useState('#FFFFFF');
  const [fillColorClear, setFillColorClear] = useState(false);

  const handleExportClick = () => {
    onExport({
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
        strokeWidth, 
        strokeColor, 
        fillColorClear
    });
  };

  return (
    <div className="w-full space-y-6">
        <h3 className="text-lg font-bold text-amber-500">Export Features</h3>
      <div>
        <h4 className="font-semibold text-neutral-100 mb-2">Export destination</h4>
        <div className="grid grid-cols-2 gap-2 text-neutral-300">
          <label className="inline-flex items-center"> <input type="radio" name="exportDestination" value="GEO" checked={exportDestination === 'GEO'} onChange={(e) => setExportDestination(e.target.value)} className="form-radio text-amber-500"/> <span className="ml-2">GEO</span> </label>
          <label className="inline-flex items-center"> <input type="radio" name="exportDestination" value="FILLCOLOR" checked={exportDestination === 'FILLCOLOR'} onChange={(e) => setExportDestination(e.target.value)} className="form-radio text-amber-500"/> <span className="ml-2">FILLCOLOR</span> </label>
          <label className="inline-flex items-center"> <input type="radio" name="exportDestination" value="OTHER" checked={exportDestination === 'OTHER'} onChange={(e) => setExportDestination(e.target.value)} className="form-radio text-amber-500"/> <span className="ml-2">OTHER</span> </label>
          <label className="inline-flex items-center"> <input type="radio" name="exportDestination" value="VTX FILE" checked={exportDestination === 'VTX FILE'} onChange={(e) => setExportDestination(e.target.value)} className="form-radio text-amber-500"/> <span className="ml-2">VTX FILE</span> </label>
        </div>
      </div>

      <div>
        <label className="inline-flex items-center">
            <input
            type="checkbox"
            checked={replaceProperties}
            onChange={(e) => setReplaceProperties(e.target.checked)}
            className="form-checkbox h-5 w-5 rounded bg-neutral-800 text-amber-500 border-neutral-600 focus:ring-amber-500"
            />
            <span className="ml-2 text-neutral-100">Replace features properties</span>
        </label>
      </div>

      {replaceProperties && (
        <div className="space-y-6 border-t border-neutral-700 pt-6">
            {exportDestination === 'FILLCOLOR' && (
                <>
                <div>
                    <h4 className="font-semibold text-neutral-100 mb-2">Polygon type</h4>
                    <div className="flex flex-col gap-2 text-neutral-300">
                    <label className="inline-flex items-center"> <input type="radio" name="polygonType" value="STATIC" checked={polygonType === 'STATIC'} onChange={(e) => setPolygonType(e.target.value)} className="form-radio text-amber-500"/> <span className="ml-2">STATIC</span> </label>
                    <label className="inline-flex items-center"> <input type="radio" name="polygonType" value="DYNAMIC" checked={polygonType === 'DYNAMIC'} onChange={(e) => setPolygonType(e.target.value)} className="form-radio text-amber-500"/> <span className="ml-2">DYNAMIC</span> </label>
                    </div>
                </div>
                <div>
                    <h4 className="font-semibold text-neutral-100 mb-2">Polygon type value</h4>
                    <input type="text" value={polygonTypeValue} onChange={(e) => setPolygonTypeValue(e.target.value)} disabled={polygonType !== 'DYNAMIC'} className={`w-full p-2 rounded-md ${polygonType === 'DYNAMIC' ? 'bg-neutral-800 text-white' : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'}`}/>
                </div>
                <div>
                    <h4 className="font-semibold text-neutral-100 mb-2">Fill color</h4>
                    <div className="flex items-center gap-2">
                    <input type="color" value={fillColor} onChange={(e) => setFillColor(e.target.value)} className="w-1/4 h-10 p-1 rounded-md bg-neutral-800 cursor-pointer"/>
                    <input type="text" value={fillColor} onChange={(e) => setFillColor(e.target.value)} className="w-3/4 p-2 rounded-md bg-neutral-800 text-white"/>
                    </div>
                </div>
                <div>
                    <h4 className="font-semibold text-neutral-100 mb-2">Stroke width</h4>
                    <input type="number" value={strokeWidth} onChange={(e) => setStrokeWidth(parseInt(e.target.value, 10))} className="w-full p-2 rounded-md bg-neutral-800 text-white"/>
                </div>
                <div>
                    <h4 className="font-semibold text-neutral-100 mb-2">Stroke color</h4>
                    <div className="flex items-center gap-2">
                    <input type="color" value={strokeColor} onChange={(e) => setStrokeColor(e.target.value)} className="w-1/4 h-10 p-1 rounded-md bg-neutral-800 cursor-pointer"/>
                    <input type="text" value={strokeColor} onChange={(e) => setStrokeColor(e.target.value)} className="w-3/4 p-2 rounded-md bg-neutral-800 text-white"/>
                    </div>
                </div>
                <div>
                    <label className="inline-flex items-center"> <input type="checkbox" checked={fillColorClear} onChange={(e) => setFillColorClear(e.target.checked)} className="form-checkbox text-amber-500"/> <span className="ml-2 text-neutral-100">Fill color clear</span> </label>
                </div>
                </>
            )}

            {exportDestination === 'GEO' && (
                <>
                    <div>
                        <h4 className="font-semibold text-neutral-100 mb-2">Color attribute</h4>
                        <select value={colorAttribute} onChange={(e) => setColorAttribute(e.target.value)} className="w-full bg-neutral-700 text-neutral-300 rounded-md p-2">
                            <option value="">NULL</option>
                            <option>APRON</option>
                            <option>BUILDING</option>
                            <option>COAST</option>
                            <option>DANGER</option>
                            <option>PIER</option>
                            <option>PROHIBIT</option>
                            <option>RESTRICT</option>
                            <option>RUNWAY</option>
                            <option>STOPBAR</option>
                            <option>TEXI_CENTER</option>
                            <option>TAXIWAY</option>
                        </select>
                    </div>
                    <div>
                        <label className="inline-flex items-center"> <input type="checkbox" checked={dashInterval} onChange={(e) => setDashInterval(e.target.checked)} className="form-checkbox text-amber-500"/> <span className="ml-2 text-neutral-100">Dash interval</span> </label>
                    </div>
                    <div>
                        <h4 className="font-semibold text-neutral-100 mb-2">Dash Interval value</h4>
                        <input type="number" value={dashIntervalValue} onChange={(e) => setDashIntervalValue(parseInt(e.target.value, 10))} disabled={!dashInterval} className={`w-full p-2 rounded-md ${dashInterval ? 'bg-neutral-800 text-white' : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'}`}/>
                    </div>
                </>
            )}

            {exportDestination === 'OTHER' && (
                <>
                <div>
                    <label className="inline-flex items-center">
                        <input
                            type="checkbox"
                            checked={useNameAsPrefix}
                            onChange={(e) => setUseNameAsPrefix(e.target.checked)}
                            className="form-checkbox text-amber-500"
                        />
                        <span className="ml-2 text-neutral-100">Use name as prefix</span>
                    </label>
                </div>
                <div>
                    <h4 className="font-semibold text-neutral-100 mb-2">Prefix</h4>
                    <input type="text" value={prefix} onChange={(e) => setPrefix(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white"/>
                </div>
                </>
            )}
        </div>
      )}

      <button onClick={handleExportClick} className="w-full px-4 py-2 mt-4 text-sm font-medium text-white rounded-md bg-amber-600 hover:bg-amber-700 focus:outline-none">
        Export
      </button>
    </div>
  );
};

export default ExportForm;