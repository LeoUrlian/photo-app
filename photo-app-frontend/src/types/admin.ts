export interface MacroCardProps {
  label: string;
  value: number;
  accent?: boolean;
}

export interface PaginationBtnProps {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
}

export interface FilterInputProps {
  label: string;
  type: 'date' | 'time';
  value: string;
  onChange: (val: string) => void;
}
