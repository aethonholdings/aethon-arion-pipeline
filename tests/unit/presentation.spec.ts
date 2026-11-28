import { formatParameter, parameterValue, ParameterPresentation } from "../../src/interfaces/presentation.interfaces";

describe("Parameter presentation", () => {
    it("reads nested parameter values by id", () => {
        expect(parameterValue({ gains: { incentive: 1e-4 } }, "gains.incentive")).toBe(1e-4);
        expect(parameterValue({ gains: {} }, "gains.incentive")).toBeUndefined();
        expect(parameterValue(null, "a.b")).toBeUndefined();
    });

    it("formats values by their presentation", () => {
        const p = (format: any, extra: Partial<ParameterPresentation> = {}): ParameterPresentation => ({ id: "x", label: "X", format, ...extra });
        expect(formatParameter(0.0000197818, p("scientific"))).toBe("1.98e-5");
        expect(formatParameter(0.0000197818, p("scientific", { digits: 2, unit: "per s" }))).toBe("2.0e-5 per s");
        expect(formatParameter(0.85, p("percent"))).toBe("85%");
        expect(formatParameter(3, p("integer"))).toBe("3");
        expect(formatParameter(1.23456, p("decimal"))).toBe("1.23");
        expect(formatParameter(false, p("boolean"))).toBe("off");
        expect(formatParameter("top-down", p("text", { values: { "top-down": "Top-down tree" } }))).toBe("Top-down tree");
        expect(formatParameter("teams", p("text"))).toBe("teams");
        expect(formatParameter(undefined, p("text"))).toBe("–");
        expect(formatParameter({ a: 1 })).toBe('{"a":1}');
    });
});
