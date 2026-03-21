import { LocalizedText } from './quote';

export interface ProductOptionConstraints {
  incompatibleWith: string[];
  requiresAll: string[];
  requiresOne: string[];
}

export interface ProductOption {
  sku: string;
  name: LocalizedText;
  description?: LocalizedText;
  price: number;
  defaultOption: boolean;
  constraints: ProductOptionConstraints;
}

export interface SelectGroup {
  id: string;
  name: LocalizedText;
  optionIds: string[];
  allowNone: boolean;
  defaultLabel?: LocalizedText;
}

export interface CategoryChild {
  id: string;
  type: 'option' | 'select_group';
}

export interface Category {
  id: string;
  name: LocalizedText;
  children: CategoryChild[];
}

export interface ProductData {
  baseSku: string;
  name: LocalizedText;
  categories: Category[];
  options: Record<string, ProductOption>;
  selectGroups: Record<string, SelectGroup>;
  optionsOrder: string[];
  selectGroupsOrder: string[];
}

export interface OptionAvailability {
  status: 'available' | 'disabled' | 'selected';
  reasons?: string[];
}
