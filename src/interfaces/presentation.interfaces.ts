/**
 * How a model's parameters and outputs are shown to people (the analyst's summary views). Each model package
 * supplies one; the analyst falls back to the raw ids and values for a model without it.
 */

/** Number and text formats for a parameter value. */
export type ParameterFormat = "scientific" | "decimal" | "integer" | "percent" | "text" | "boolean";

export interface ParameterPresentation {
    /** The parameter's id in the parameter space, e.g. "gains.incentive". */
    id: string;
    /** Name shown to people, e.g. "Incentive gain". */
    label: string;
    /** Short explanation, shown as a tooltip. */
    description?: string;
    /** Unit appended to values, e.g. "per second". */
    unit?: string;
    format: ParameterFormat;
    /** Significant figures (scientific) or decimals (decimal, percent); default 3 and 2. */
    digits?: number;
    /** Heading under which fixed settings are grouped, e.g. "Structure". */
    group?: string;
    /** Display names of categorical values, e.g. { "top-down": "Top-down tree" }. */
    values?: { [value: string]: string };
}

export interface ModelPresentation {
    modelName: string;
    /** Name of the performance measure, e.g. "Operating profit". */
    performanceLabel: string;
    performanceUnit?: string;
    parameters: ParameterPresentation[];
}

/** The value of a parameter id ("a.b.c") in nested data, or undefined. */
export function parameterValue(data: any, id: string): any {
    return id.split(".").reduce((node: any, key: string) => (node === null || node === undefined ? undefined : node[key]), data);
}

/** A parameter value as text, following its presentation (or plainly, without one). */
export function formatParameter(value: any, presentation?: ParameterPresentation): string {
    if (value === undefined || value === null) return "–";
    if (!presentation) return typeof value === "object" ? JSON.stringify(value) : String(value);
    const unit = presentation.unit ? ` ${presentation.unit}` : "";
    switch (presentation.format) {
        case "scientific":
            return typeof value === "number" ? `${value.toExponential(Math.max(0, (presentation.digits ?? 3) - 1))}${unit}` : String(value);
        case "decimal":
            return typeof value === "number" ? `${value.toFixed(presentation.digits ?? 2)}${unit}` : String(value);
        case "integer":
            return typeof value === "number" ? `${Math.round(value)}${unit}` : String(value);
        case "percent":
            return typeof value === "number" ? `${(value * 100).toFixed(presentation.digits ?? 0)}%` : String(value);
        case "boolean":
            return value ? "on" : "off";
        default:
            return (presentation.values?.[String(value)] ?? String(value)) + unit;
    }
}
