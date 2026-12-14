# Working on RepoGraph

Follow the [repository guidelines](../../CONTRIBUTING.md). Start with the [ownership map](../architecture/SYSTEM_OVERVIEW.md). Keep a single owner for each new UI concern, a typed callback at feature boundaries and a pure domain function for independently testable logic.

When changing a parser, declare supported languages and limits in the registry and exercise normalized records through the analysis pipeline. Include successful, ambiguous, unsupported and malformed examples. Avoid real user source in fixtures. Preserve evidence provenance through filters and reports. For any persisted change, test both the old record and the new round trip before considering a version change.

Run the [test strategy](../testing/TEST_STRATEGY.md) and record what was actually executed. Separate existing baseline gaps from regressions. The supplied project has no license file. This phase makes no licensing choice.
