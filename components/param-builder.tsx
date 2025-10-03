'use client';

import { useState, useEffect } from 'react';

interface ParamField {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'select';
  required?: boolean;
  description?: string;
  options?: string[];
  defaultValue?: any;
}

interface ParamBuilderProps {
  fields: ParamField[];
  onChange: (params: Record<string, any>) => void;
}

export default function ParamBuilder({ fields, onChange }: ParamBuilderProps) {
  const [values, setValues] = useState<Record<string, any>>({});

  useEffect(() => {
    // Initialize with default values
    const defaults: Record<string, any> = {};
    fields.forEach(field => {
      if (field.defaultValue !== undefined) {
        defaults[field.name] = field.defaultValue;
      }
    });
    setValues(defaults);
    onChange(defaults);
  }, [fields]);

  const handleChange = (name: string, value: any) => {
    const newValues = { ...values, [name]: value };
    setValues(newValues);
    onChange(newValues);
  };

  return (
    <div className="space-y-3">
      {fields.map((field) => (
        <div key={field.name}>
          <label className="block text-sm font-medium mb-1">
            {field.name}
            {field.required && <span className="text-red-500 ml-1">*</span>}
            {field.description && (
              <span className="text-gray-500 font-normal text-xs ml-2">
                {field.description}
              </span>
            )}
          </label>

          {field.type === 'select' && field.options ? (
            <select
              value={values[field.name] || ''}
              onChange={(e) => handleChange(field.name, e.target.value)}
              className="w-full px-3 py-2 border rounded text-sm"
            >
              <option value="">Select...</option>
              {field.options.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          ) : field.type === 'boolean' ? (
            <select
              value={values[field.name]?.toString() || 'false'}
              onChange={(e) => handleChange(field.name, e.target.value === 'true')}
              className="w-full px-3 py-2 border rounded text-sm"
            >
              <option value="false">false</option>
              <option value="true">true</option>
            </select>
          ) : field.type === 'number' ? (
            <input
              type="number"
              value={values[field.name] || ''}
              onChange={(e) => handleChange(field.name, e.target.value)}
              className="w-full px-3 py-2 border rounded text-sm font-mono"
              placeholder={`Enter ${field.name}`}
            />
          ) : (
            <input
              type="text"
              value={values[field.name] || ''}
              onChange={(e) => handleChange(field.name, e.target.value)}
              className="w-full px-3 py-2 border rounded text-sm font-mono"
              placeholder={`Enter ${field.name}`}
            />
          )}
        </div>
      ))}
    </div>
  );
}
