import { describe, expect, test } from "@jest/globals";
import { getNameToCodeMap } from "../src/currencyMapBuilder";

describe("getNameToCodeMap", () => {
  test("maps 'barbadian' to BBD (adjectival override)", () => {
    const map = getNameToCodeMap();
    expect(map["barbadian"]).toBe("BBD");
  });

  test("maps 'barbadians' to BBD (plural adjectival override)", () => {
    const map = getNameToCodeMap();
    expect(map["barbadians"]).toBe("BBD");
  });

  test("maps 'namibian' to NAD (adjectival override)", () => {
    const map = getNameToCodeMap();
    expect(map["namibian"]).toBe("NAD");
  });

  test("maps 'namibians' to NAD (plural adjectival override)", () => {
    const map = getNameToCodeMap();
    expect(map["namibians"]).toBe("NAD");
  });

  test("maps 'uzbekistani' to UZS (adjectival override)", () => {
    const map = getNameToCodeMap();
    expect(map["uzbekistani"]).toBe("UZS");
  });

  test("maps 'uzbekistanis' to UZS (plural adjectival override)", () => {
    const map = getNameToCodeMap();
    expect(map["uzbekistanis"]).toBe("UZS");
  });

  test("preserves existing 'dollar' override to USD", () => {
    const map = getNameToCodeMap();
    expect(map["dollar"]).toBe("USD");
  });

  test("preserves existing 'euro' override to EUR", () => {
    const map = getNameToCodeMap();
    expect(map["euro"]).toBe("EUR");
  });
});
