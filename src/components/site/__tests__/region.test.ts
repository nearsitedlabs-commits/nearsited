import { describe, expect, it } from "vitest";
import { stages } from "../example";
import { contentFor, regionFrom } from "../region";
import { money, setPlace, withDetails } from "@/lib/desk/institute";

const all = (region: "ae" | "uk") => JSON.stringify([contentFor(region), stages("ABC", "Excel", region)]);
describe("the UK version", () => {
  it("has no UAE money, places or words", () => { expect(all("uk")).not.toMatch(/AED|Dirham|IELTS|Arabic|KHDA|institute/i); });
  it("shows pounds", () => { expect(all("uk")).toContain("£350"); expect(all("uk")).toContain("£175 of 350"); });
  it("leaves the UAE version alone", () => { expect(all("ae")).toContain("AED 1,400"); expect(all("ae")).not.toContain("£"); });
  it("follows the link first, then the country", () => {
    expect(regionFrom(undefined, "GB")).toBe("uk"); expect(regionFrom("uae", "GB")).toBe("ae");
    expect(regionFrom("uk", "AE")).toBe("uk"); expect(regionFrom(undefined, null)).toBe("ae");
  });
  it("runs the demo in pounds, then back", () => {
    setPlace(true, Date.UTC(2027, 0, 6)); expect(money(350)).toBe("£350"); expect(withDetails("", [], true).area).toBe("London");
    setPlace(false, 0); expect(money(350)).toBe("AED 350");
  });
});
