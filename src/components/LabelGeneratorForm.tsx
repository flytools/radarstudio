import React, { useEffect } from 'react';
import { Pipette } from 'lucide-react';
import { LabelProperties } from '../App';
import { generateTextCoordinates } from '../utils/labelUtils';

type LabelGeneratorFormProps = {
  onAddLabel: (features: GeoJSON.Feature<GeoJSON.LineString>[]) => void;
  onCancel: () => void;
  onGetCoordinate: () => void;
  labelProps: LabelProperties;
  setLabelProps: React.Dispatch<React.SetStateAction<LabelProperties | null>>;
};

const LabelGeneratorForm = ({ onAddLabel, onCancel, onGetCoordinate, labelProps, setLabelProps }: LabelGeneratorFormProps) => {

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value, type } = e.target;
    const isCheckbox = type === 'checkbox';
    const checked = (e.target as HTMLInputElement).checked;

    // Extrai o nome da propriedade do id do input (ex: 'label-text' -> 'text')
    const propName = id.split('-')[1];

    setLabelProps(prev => {
        if (!prev) return null;
        return {
            ...prev,
            [propName]: isCheckbox ? checked : value
        };
    });
  };
  
  const handleAdd = () => {
    if (!labelProps.latitude || !labelProps.longitude || !labelProps.text) {
      alert("Preencha todos os campos para adicionar o texto.");
      return;
    }
    const lat = parseFloat(labelProps.latitude);
    const lon = parseFloat(labelProps.longitude);
    const sizeInDegrees = labelProps.size / 60;
    const rotation = parseFloat(labelProps.rotation);
    
    // Chama a função de geração e desestrutura o objeto para obter o array de feições
    const { features } = generateTextCoordinates(
      labelProps.text,
      lon,
      lat,
      sizeInDegrees,
      rotation,
      {
        arrowLeft: labelProps.arrowLeft,
        arrowRight: labelProps.arrowRight,
        topLine: labelProps.topLine,
        baseLine: labelProps.baseLine
      }
    );
    
    // Passa o array de feições para a função onAddLabel
    onAddLabel(features);
  };

  return (
    <div className="w-full space-y-4 text-sm">
      <h3 className="text-lg font-bold text-amber-500">Label Generator</h3>
      
      <div>
        <label htmlFor="label-text" className="block font-semibold text-neutral-100 mb-2">Text</label>
        <input id="label-text" type="text" value={labelProps.text} onChange={handleChange} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
      </div>
      <div>
        <label htmlFor="label-size" className="block font-semibold text-neutral-100 mb-2">Size</label>
        <input id="label-size" type="number" value={labelProps.size} onChange={handleChange} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
      </div>
      <div>
        <label htmlFor="label-rotation" className="block font-semibold text-neutral-100 mb-2">Rotation</label>
        <input id="label-rotation" type="number" value={labelProps.rotation} onChange={handleChange} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
      </div>

      <div className="grid grid-cols-2 gap-4 pt-2">
        <label className="flex items-center gap-2">
            <input id="label-arrowLeft" type="checkbox" checked={labelProps.arrowLeft} onChange={handleChange} className="form-checkbox h-5 w-5 rounded bg-neutral-800 text-amber-500 border-neutral-600 focus:ring-amber-500"/>
            <span className="text-neutral-100">Arrow left</span>
        </label>
        <label className="flex items-center gap-2">
            <input id="label-arrowRight" type="checkbox" checked={labelProps.arrowRight} onChange={handleChange} className="form-checkbox h-5 w-5 rounded bg-neutral-800 text-amber-500 border-neutral-600 focus:ring-amber-500"/>
            <span className="text-neutral-100">Arrow right</span>
        </label>
        <label className="flex items-center gap-2">
            <input id="label-topLine" type="checkbox" checked={labelProps.topLine} onChange={handleChange} className="form-checkbox h-5 w-5 rounded bg-neutral-800 text-amber-500 border-neutral-600 focus:ring-amber-500"/>
            <span className="text-neutral-100">Top line</span>
        </label>
        <label className="flex items-center gap-2">
            <input id="label-baseLine" type="checkbox" checked={labelProps.baseLine} onChange={handleChange} className="form-checkbox h-5 w-5 rounded bg-neutral-800 text-amber-500 border-neutral-600 focus:ring-amber-500"/>
            <span className="text-neutral-100">Base line</span>
        </label>
      </div>

      <div className="pt-2">
        <label htmlFor="label-latitude" className="block font-semibold text-neutral-100 mb-2">Latitude</label>
        <div className="flex items-center gap-2">
            <input id="label-latitude" type="text" value={labelProps.latitude} onChange={handleChange} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
            <button onClick={onGetCoordinate} title="Get coordinate on map" className="p-2 rounded-md bg-neutral-700 text-white hover:bg-neutral-600">
                <Pipette size={18} />
            </button>
        </div>
      </div>
       <div>
        <label htmlFor="label-longitude" className="block font-semibold text-neutral-100 mb-2">Longitude</label>
        <div className="flex items-center gap-2">
            <input id="label-longitude" type="text" value={labelProps.longitude} onChange={handleChange} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
             <div className="w-[34px]"></div> {/* Espaçador para alinhar com o botão acima */}
        </div>
      </div>

      <div className="flex gap-4 pt-4">
        <button onClick={handleAdd} className="flex-1 px-4 py-2 text-sm font-medium text-white rounded-md bg-amber-600 hover:bg-amber-700 focus:outline-none">
            Adicionar texto ao mapa
        </button>
        <button onClick={onCancel} className="flex-1 px-4 py-2 text-sm font-medium text-white rounded-md bg-neutral-600 hover:bg-neutral-700 focus:outline-none">
            Cancelar
        </button>
      </div>
    </div>
  );
};

export default LabelGeneratorForm;