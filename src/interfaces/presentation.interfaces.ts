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

/** How a regression variable enters a model: as is, as log10 (for values spanning orders of magnitude), or by category. */
export type RegressorTransform = "linear" | "log10" | "categorical";

/** A variable the analyst's regression of design point outcomes uses (see ModelPresentation.regressors). */
export interface RegressorPresentation {
    /** Variable id: a parameter id, or a derived name such as "agents". */
    id: string;
    /** Name shown to people, e.g. "Judgment ÷ incentive gain". */
    label: string;
    description?: string;
    transform: RegressorTransform;
    /**
     * In the multi-variable model by default (default true). False for variables that duplicate others (e.g. a count
     * determined by structure parameters, or a gain already covered by a ratio and the other gain).
     */
    defaultInModel?: boolean;
    /** The raw value (before the transform) from the configurator data and agent count; default: the parameter id's value. */
    value?: (data: any, agentCount: number) => any;
}

/** What a model needs to give the most performance an org config could reach (see ModelPresentation.performanceCeiling). */
export interface PerformanceCeilingInput {
    data: any;
    agentCount: number;
    days: number;
    clockTickSeconds: number;
}

export interface ModelPresentation {
    modelName: string;
    /** Name of the performance measure, e.g. "Operating profit". */
    performanceLabel: string;
    performanceUnit?: string;
    parameters: ParameterPresentation[];
    /** The most performance an org config can reach, for comparing orgs of different sizes as a share of it; null when unknown. */
    performanceCeiling?: (input: PerformanceCeilingInput) => number | null;
    /** The variables a regression of design point outcomes uses, in display order. */
    regressors?: RegressorPresentation[];
}

/** A regression variable's raw value (before its transform). */
export function regressorValue(regressor: RegressorPresentation, data: any, agentCount: number): any {
    return regressor.value ? regressor.value(data, agentCount) : parameterValue(data, regressor.id);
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
