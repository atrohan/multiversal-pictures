
import React, { memo } from 'react';
import { Ethnicity } from '../types';
import { DEFAULT_ETHNICITIES, ADDITIONAL_ETHNICITIES } from '../constants';

interface EthnicitySelectorProps {
  selectedEthnicities: Set<Ethnicity>;
  onEthnicityChange: (ethnicity: Ethnicity, isSelected: boolean) => void;
}

interface CheckboxProps {
  ethnicity: Ethnicity;
  isChecked: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const EthnicityCheckbox: React.FC<CheckboxProps> = memo(({ ethnicity, isChecked, onChange }) => (
    <label htmlFor={ethnicity} className="flex items-center space-x-3 cursor-pointer p-2 rounded-md hover:bg-gray-700/50 transition-colors">
        <input
            id={ethnicity}
            name={ethnicity}
            type="checkbox"
            checked={isChecked}
            onChange={onChange}
            className="h-5 w-5 rounded border-gray-500 text-indigo-600 focus:ring-indigo-500 bg-gray-700"
        />
        <span className="text-gray-300">{ethnicity}</span>
    </label>
));


export const EthnicitySelector: React.FC<EthnicitySelectorProps> = ({ selectedEthnicities, onEthnicityChange }) => {
    const handleCheckboxChange = (ethnicity: Ethnicity) => (e: React.ChangeEvent<HTMLInputElement>) => {
        onEthnicityChange(ethnicity, e.target.checked);
    };

    return (
        <div className="space-y-4">
            <div>
                <h3 className="text-lg font-semibold text-gray-200 mb-2">Select Ethnicities</h3>
                <div className="grid grid-cols-2 gap-2">
                    {DEFAULT_ETHNICITIES.map(ethnicity => (
                        <EthnicityCheckbox
                            key={ethnicity}
                            ethnicity={ethnicity}
                            isChecked={selectedEthnicities.has(ethnicity)}
                            onChange={handleCheckboxChange(ethnicity)}
                        />
                    ))}
                </div>
            </div>
             <div>
                <h4 className="text-md font-semibold text-gray-400 mb-2 border-t border-gray-700 pt-4">More Options</h4>
                 <div className="grid grid-cols-2 gap-2">
                    {ADDITIONAL_ETHNICITIES.map(ethnicity => (
                        <EthnicityCheckbox
                            key={ethnicity}
                            ethnicity={ethnicity}
                            isChecked={selectedEthnicities.has(ethnicity)}
                            onChange={handleCheckboxChange(ethnicity)}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};
