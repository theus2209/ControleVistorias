import { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

interface ReprovadoCheckboxProps {
  id: string;
  numero: number;
  checked: boolean;
  onChange?: (checked: boolean) => Promise<void>;
}

export const ReprovadoCheckbox = ({ id, numero, checked, onChange }: ReprovadoCheckboxProps) => {
  const [saving, setSaving] = useState(false);
  const inputId = `reprovado-${id}`;
  const handleChange = (value: boolean | 'indeterminate') => {
    if (!onChange || saving) return;
    setSaving(true);
    void onChange(value === true).finally(() => setSaving(false));
  };

  return (
    <Label htmlFor={inputId} className="mx-auto flex min-h-11 min-w-11 items-center justify-center cursor-pointer">
      <Checkbox
        id={inputId}
        checked={checked}
        disabled={saving || !onChange}
        onCheckedChange={handleChange}
        aria-label={`Reprovado: vistoria ${numero}`}
        aria-busy={saving}
        className="h-4 w-4 border-destructive data-[state=checked]:bg-destructive data-[state=checked]:text-destructive-foreground focus-visible:ring-destructive disabled:opacity-50"
      />
    </Label>
  );
};
