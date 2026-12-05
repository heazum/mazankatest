export const FABRIC_COLORS = [
	{ id: "chocolate", name: "Какао", hex: "#6e4c2e" },
	{ id: "mist", name: "Димчасто-блакитний", hex: "#9198a9" },
	{ id: "bordeaux", name: "Бордо", hex: "#6c292a" },
	{ id: "milk", name: "Молочний", hex: "#fbecdc" },
	{ id: "olive", name: "Оливковий", hex: "#76683e" },
	{ id: "sand", name: "Натуральний льон", hex: "#e9d5c0" },
	{ id: "denim", name: "Сталевий синій", hex: "#838ba0" },
	{ id: "pine", name: "Хвойний зелений", hex: "#303c2d" },
	{ id: "navy", name: "Темно-синій", hex: "#373d54" },
	{ id: "grey", name: "Сірий", hex: "#8e9093" },
	{ id: "graphite", name: "Графітовий", hex: "#3b3836" },
	{ id: "powder-brown", name: "Пудрово-коричневий", hex: "#c49b8c" },
] as const;

export const MILK_COLOR_HEX = "#fbecdc";

export function getFabricColorById(id: string) {
	return FABRIC_COLORS.find((c) => c.id === id) ?? FABRIC_COLORS[3];
}

export function getFabricColorHexByName(name: string): string {
	return (
		FABRIC_COLORS.find((c) => c.name === name)?.hex ?? MILK_COLOR_HEX
	);
}
