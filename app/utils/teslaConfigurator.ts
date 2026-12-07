import {
TESLA_EXTERIOR_COLORS,
type TeslaExteriorColorId,
} from "./teslaColors";

export const TESLA_TRIM_OPTIONS = [
{
id: "model-3-rwd",
name: "Model 3",
drivetrain: "Rear-Wheel Drive",
purchasePrice: 38990,
monthlyEstimate: 449,
highlights: ["Rear-wheel drive", "Everyday electric driving"],
},
{
id: "premium-rwd",
name: "Premium",
drivetrain: "Rear-Wheel Drive",
purchasePrice: 42990,
monthlyEstimate: 479,
highlights: ["Premium configuration", "Rear-wheel drive"],
},
{
id: "premium-awd",
name: "Premium",
drivetrain: "Dual-Motor All-Wheel Drive",
purchasePrice: 47990,
monthlyEstimate: 529,
highlights: ["Premium configuration", "Dual-motor all-wheel drive"],
},
{
id: "performance-awd",
name: "Performance",
drivetrain: "Dual-Motor All-Wheel Drive",
purchasePrice: 55990,
monthlyEstimate: 649,
highlights: ["Performance configuration", "Dual-motor all-wheel drive"],
},
] as const;

export const TESLA_INTERIOR_OPTIONS = [
{ id: "all-black", name: "All Black", purchasePrice: 0 },
{ id: "black-and-white", name: "Black and White", purchasePrice: 1200 },
] as const;

export const TESLA_WHEEL_OPTIONS = [
{ id: "18-photon", name: '18" Photon', purchasePrice: 0 },
{ id: "19-nova", name: '19" Nova', purchasePrice: 1800 },
] as const;

export const TESLA_DRIVER_ASSISTANCE_MONTHLY_ESTIMATE = 99;

export type TeslaTrimId = (typeof TESLA_TRIM_OPTIONS)[number]["id"];
export type TeslaInteriorId = (typeof TESLA_INTERIOR_OPTIONS)[number]["id"];
export type TeslaWheelId = (typeof TESLA_WHEEL_OPTIONS)[number]["id"];

export type TeslaBuildConfiguration = {
trimId: TeslaTrimId;
exteriorColor: TeslaExteriorColorId;
interiorId: TeslaInteriorId;
wheelId: TeslaWheelId;
driverAssistance: boolean;
};

export const DEFAULT_TESLA_BUILD: TeslaBuildConfiguration = {
trimId: "model-3-rwd",
exteriorColor: "pearl-white",
interiorId: "all-black",
wheelId: "18-photon",
driverAssistance: false,
};

const EXTERIOR_PRICE_DELTAS: Record<TeslaExteriorColorId, number> = {
"pearl-white": 0,
"solid-black": 1500,
"ultra-red": 2000,
"marine-blue": 1500,
};

export function getTeslaExteriorPriceDelta(colorId: TeslaExteriorColorId) {
return EXTERIOR_PRICE_DELTAS[colorId];
}

export function getTeslaBuildPurchasePrice(
configuration: TeslaBuildConfiguration,
) {
const trim = TESLA_TRIM_OPTIONS.find(
(option) => option.id === configuration.trimId,
);
const interior = TESLA_INTERIOR_OPTIONS.find(
(option) => option.id === configuration.interiorId,
);
const wheels = TESLA_WHEEL_OPTIONS.find(
(option) => option.id === configuration.wheelId,
);

if (!trim || !interior || !wheels) {
throw new Error("The Tesla build contains an unsupported option.");
}

return (
trim.purchasePrice +
EXTERIOR_PRICE_DELTAS[configuration.exteriorColor] +
interior.purchasePrice +
wheels.purchasePrice
);
}

export function getTeslaBuildMonthlyEstimate(
configuration: TeslaBuildConfiguration,
) {
const trim = TESLA_TRIM_OPTIONS.find(
(option) => option.id === configuration.trimId,
);
if (!trim) {
throw new Error("The Tesla build contains an unsupported trim.");
}

const optionTotal =
getTeslaBuildPurchasePrice(configuration) - trim.purchasePrice;
return (
trim.monthlyEstimate +
Math.ceil(optionTotal / 60) +
(configuration.driverAssistance
? TESLA_DRIVER_ASSISTANCE_MONTHLY_ESTIMATE
: 0)
);
}

export function getTeslaBuildHighlights(
configuration: TeslaBuildConfiguration,
) {
const trim = TESLA_TRIM_OPTIONS.find(
(option) => option.id === configuration.trimId,
);
const interior = TESLA_INTERIOR_OPTIONS.find(
(option) => option.id === configuration.interiorId,
);
const wheels = TESLA_WHEEL_OPTIONS.find(
(option) => option.id === configuration.wheelId,
);
const color = TESLA_EXTERIOR_COLORS.find(
(option) => option.id === configuration.exteriorColor,
);

if (!trim || !interior || !wheels || !color) {
throw new Error("The Tesla build contains an unsupported option.");
}

return [
...trim.highlights,
`${color.name} exterior`,
`${interior.name} interior`,
`${wheels.name} wheels`,
configuration.driverAssistance
? `Driver-assistance subscription selected (${TESLA_DRIVER_ASSISTANCE_MONTHLY_ESTIMATE}/month estimate)`
: "Optional driver-assistance subscription not selected",
];
}

export function getTeslaBuildSpecifications(
configuration: TeslaBuildConfiguration,
) {
const trim = TESLA_TRIM_OPTIONS.find(
(option) => option.id === configuration.trimId,
);
const interior = TESLA_INTERIOR_OPTIONS.find(
(option) => option.id === configuration.interiorId,
);
const wheels = TESLA_WHEEL_OPTIONS.find(
(option) => option.id === configuration.wheelId,
);
const color = TESLA_EXTERIOR_COLORS.find(
(option) => option.id === configuration.exteriorColor,
);

if (!trim || !interior || !wheels || !color) {
throw new Error("The Tesla build contains an unsupported option.");
}

return [
["Model", "Model 3"],
["Trim", trim.name],
["Drivetrain", trim.drivetrain],
["Exterior", color.name],
["Interior", interior.name],
["Wheels", wheels.name],
[
"Driver assistance",
configuration.driverAssistance
? `Optional subscription selected ($${TESLA_DRIVER_ASSISTANCE_MONTHLY_ESTIMATE}/month estimate)`
: "Not selected",
],
] as const;
}

export function parseTeslaBuildConfiguration(
value: unknown,
): TeslaBuildConfiguration | null {
if (typeof value !== "object" || value === null || Array.isArray(value)) {
return null;
}

const build = value as Record<string, unknown>;
const hasTrim = TESLA_TRIM_OPTIONS.some(
(option) => option.id === build.trimId,
);
const hasColor = TESLA_EXTERIOR_COLORS.some(
(option) => option.id === build.exteriorColor,
);
const hasInterior = TESLA_INTERIOR_OPTIONS.some(
(option) => option.id === build.interiorId,
);
const hasWheels = TESLA_WHEEL_OPTIONS.some(
(option) => option.id === build.wheelId,
);

if (
!hasTrim ||
!hasColor ||
!hasInterior ||
!hasWheels ||
typeof build.driverAssistance !== "boolean"
) {
return null;
}

return {
trimId: build.trimId as TeslaTrimId,
exteriorColor: build.exteriorColor as TeslaExteriorColorId,
interiorId: build.interiorId as TeslaInteriorId,
wheelId: build.wheelId as TeslaWheelId,
driverAssistance: build.driverAssistance,
};
}

export function formatTeslaBuildOptions(
configuration: TeslaBuildConfiguration,
) {
const trim = TESLA_TRIM_OPTIONS.find(
(option) => option.id === configuration.trimId,
);
const interior = TESLA_INTERIOR_OPTIONS.find(
(option) => option.id === configuration.interiorId,
);
const wheels = TESLA_WHEEL_OPTIONS.find(
(option) => option.id === configuration.wheelId,
);
const color = TESLA_EXTERIOR_COLORS.find(
(option) => option.id === configuration.exteriorColor,
);

if (!trim || !interior || !wheels || !color) {
throw new Error("The Tesla build contains an unsupported option.");
}

return [
`${trim.name} · ${trim.drivetrain}`,
`${color.name} exterior`,
`${interior.name} interior`,
`${wheels.name} wheels`,
...(configuration.driverAssistance
? ["Driver-assistance subscription"]
: []),
];
}
