import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Choice, itemsFrom, move } from "@/shared/ui/controls/options";
import { Button } from "@/shared/ui/controls/Button";
import { Select } from "@/shared/ui/controls/Select";
import { Link } from "@/shared/ui/controls/Link";
import { Form } from "@/shared/ui/controls/Form";
import { NumberField } from "@/shared/ui/controls/NumberField";
import { Switch } from "@/shared/ui/controls/Switch";
import { Radio } from "@/shared/ui/controls/Radio";
import { Checkbox } from "@/shared/ui/controls/Checkbox";
import { Notification } from "@/shared/ui/feedback/Notification";

describe("Shared controls", () => {
  const items = itemsFrom([
    <Choice key="a" value={0}>
      Alpha
    </Choice>,
    false,
    <Choice key="b" disabled>
      Beta
    </Choice>,
    <Choice key="c">Charlie {3}</Choice>,
  ]);
  it("normalizes numeric values and labels without building HTML", () => {
    expect(items.map((o) => [o.value, o.label])).toEqual([
      ["0", "Alpha"],
      ["Beta", "Beta"],
      ["Charlie 3", "Charlie 3"],
    ]);
  });
  it("skips unavailable choices and wraps or keeps the cursor on a missed prefix", () => {
    expect(move(items, 0, 1)).toBe(2);
    expect(move(items, 0, -1)).toBe(2);
    expect(move(items, 2, 1, "al")).toBe(0);
    expect(move(items, 0, 1, "b")).toBe(0);
    expect(move([], -1, 1)).toBe(-1);
  });
  it("preserves native submission and form metadata", () => {
    const html = renderToStaticMarkup(
      <Form>
        <NumberField required name="size" min={1} />
        <Button>Cancel</Button>
        <Button type="submit">Save</Button>
      </Form>,
    );
    expect(html).toMatch(/novalidate/i);
    for (const attr of ['name="size"', 'type="number"', 'type="button"', 'type="submit"'])
      expect(html).toContain(attr);
  });
  it("keeps the value and accessible name of a closed single-choice field", () => {
    const html = renderToStaticMarkup(
      <Select aria-label="Type" value="zip" name="archive" onValueChange={() => {}}>
        <Choice value="zip">{"<ZIP>"}</Choice>
      </Select>,
    );
    for (const attr of [
      'name="archive"',
      'aria-expanded="false"',
      'role="combobox"',
      "&lt;ZIP&gt;",
      'aria-label="Type"',
      'value="zip"',
    ])
      expect(html).toContain(attr);
    expect(html).not.toContain('role="option"');
  });
  it("makes pending commands inert and guards new windows", () => {
    expect(renderToStaticMarkup(<Button busy>Working</Button>)).toMatch(
      /disabled="".*aria-busy="true"/,
    );
    expect(
      renderToStaticMarkup(
        <Link href="/docs" target="_blank">
          More
        </Link>,
      ),
    ).toContain("noopener noreferrer");
  });
  it("preserves platform roles and distinguishes urgent announcements", () => {
    const html = renderToStaticMarkup(
      <>
        <Switch />
        <Radio />
        <Checkbox />
        <Notification>Saved</Notification>
        <Notification tone="error">Failed</Notification>
      </>,
    );
    for (const attr of [
      'role="switch"',
      'type="radio"',
      'type="checkbox"',
      'role="status"',
      'role="alert"',
    ])
      expect(html).toContain(attr);
  });
});
