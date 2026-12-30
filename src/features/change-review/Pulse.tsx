import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import type { ProjectGraph } from "@/core/contracts/types";
import { SourcePeek } from "./SourcePeek";
export function Pulse({ graph }: { graph: ProjectGraph }) {
  if (!graph.isDemo || graph.name !== "pulse-commerce-web") return null;
  return (
    <Disclosure className="cr-pulse">
      <summary>Guided review · Is the discount actually checked?</summary>
      <p>
        Reviewer observation for the bundled Pulse Commerce sample. Verify the statement in each
        file.
      </p>
      {(
        [
          [
            "src/services/discountRules.ts",
            4,
            "Start at evaluatePromoDiscount. Follow the returned amount.",
          ],
          [
            "src/services/cartEngine.ts",
            15,
            "computeCartTotals keeps subtotal and grand total separate.",
          ],
          ["src/hooks/useCart.ts", 6, "Follow the totals through the cart hook."],
          [
            "src/pages/CheckoutPage.tsx",
            13,
            "Checkout reads totals. Inspect which amount is displayed.",
          ],
          [
            "src/components/layout/TopNav.tsx",
            6,
            "Navigation uses item count and clearing. The same hook does not imply the same value.",
          ],
          [
            "src/services/cartEngine.test.ts",
            7,
            "The assertion checks subtotalCents. Add an assertion for grandTotalCents with and without a promotion.",
          ],
        ] as const
      ).map(([file, line, text], i) => (
        <div key={file}>
          <b>
            {i + 1}. {file}
          </b>
          <p>{text}</p>
          <SourcePeek graph={graph} file={file} line={line} />
        </div>
      ))}
      <p>
        This is a manual reading of this example. A link or a hit count cannot verify an assertion.
      </p>
    </Disclosure>
  );
}
