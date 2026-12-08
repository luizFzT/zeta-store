import {
  BookOpen,
  Coffee,
  Cpu,
  Footprints,
  Gift,
  Headphones,
  Home,
  Lamp,
  Laptop,
  Package,
  Palette,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  Tag,
  Truck,
  ShieldCheck,
  UtensilsCrossed,
  Watch,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

export const ICON_REGISTRY: Record<string, { label: string; Icon: LucideIcon }> = {
  Package: { label: 'Caixa / Geral', Icon: Package },
  ShoppingBag: { label: 'Sacola', Icon: ShoppingBag },
  Shirt: { label: 'Vestuário', Icon: Shirt },
  Footprints: { label: 'Calçados', Icon: Footprints },
  Coffee: { label: 'Café / Bebidas', Icon: Coffee },
  UtensilsCrossed: { label: 'Alimentação', Icon: UtensilsCrossed },
  Lamp: { label: 'Casa / Decoração', Icon: Lamp },
  Home: { label: 'Lar', Icon: Home },
  BookOpen: { label: 'Papelaria / Livros', Icon: BookOpen },
  Gift: { label: 'Kits / Presentes', Icon: Gift },
  Smartphone: { label: 'Celulares', Icon: Smartphone },
  Laptop: { label: 'Computadores', Icon: Laptop },
  Headphones: { label: 'Áudio', Icon: Headphones },
  Watch: { label: 'Relógios', Icon: Watch },
  Cpu: { label: 'Hardware / Tech', Icon: Cpu },
  Sparkles: { label: 'Beleza / Destaque', Icon: Sparkles },
  Palette: { label: 'Arte / Design', Icon: Palette },
  Wrench: { label: 'Serviços / Ferramentas', Icon: Wrench },
  Tag: { label: 'Ofertas', Icon: Tag },
  Truck: { label: 'Entrega', Icon: Truck },
  Store: { label: 'Loja / Retirada', Icon: Store },
  ShieldCheck: { label: 'Garantia', Icon: ShieldCheck },
};

export function DynamicIcon({
  name,
  className = 'h-4 w-4',
}: {
  name?: string;
  className?: string;
}) {
  const entry = (name && ICON_REGISTRY[name]) || ICON_REGISTRY.Package;
  const { Icon } = entry;
  return <Icon className={className} />;
}

interface IconPickerProps {
  value: string;
  onChange: (iconName: string) => void;
}

export function IconPicker({ value, onChange }: IconPickerProps) {
  return (
    <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8">
      {Object.entries(ICON_REGISTRY).map(([key, { label, Icon }]) => {
        const selected = value === key;
        return (
          <button
            key={key}
            type="button"
            title={label}
            onClick={() => onChange(key)}
            className={`flex h-9 items-center justify-center rounded-lg border transition ${
              selected
                ? 'border-brand bg-brand/15 text-brand'
                : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
            }`}
          >
            <Icon className="h-4 w-4" />
          </button>
        );
      })}
    </div>
  );
}
