import assert from "node:assert/strict";
import test from "node:test";
import { reachQueries, parsePosthogReach } from "../lib/posthog/aggregates";

test("Reach growth keeps its Date identifier separate from the formatted output alias", () => {
  const { growth, countries } = reachQueries(Date.parse("2026-12-02T12:00:00Z"));
  // ClickHouse resolves aliases throughout the query: AS day would turn the
  // outer Date comparison/grouping into a String expression.
  assert.match(growth, /^SELECT toString\(day\) AS day_text, sum\(views\) AS views FROM/);
  assert.doesNotMatch(growth, /toString\(day\) AS day\b/);
  assert.match(growth, /toDate\(toTimeZone\(timestamp, 'UTC'\)\) AS day,/);
  assert.match(growth, /WHERE day >= toDate\('2026-11-28'\) GROUP BY day ORDER BY day LIMIT 91$/);
  for (const query of [growth, countries]) {
    assert.match(query, /HAVING views >= 5/);
    assert.match(query, /properties\.bts_reach = true/);
    assert.match(query, /timestamp < '2026-12-02 00:00:00'/);
  }
  // The reader consumes positional rows, so the renamed column retains the
  // existing public projection and its suppression contract.
  const result = parsePosthogReach([["DE", 21, 21]], [["2026-11-29", 14], ["2026-11-30", 7]], Date.parse("2026-12-02T12:00:00Z"));
  assert.equal(result.since.status, "available");
  assert.equal(result.recent.status, "available");
  assert.deepEqual(parsePosthogReach([["DE", 4, 4]], [], Date.parse("2026-12-02T12:00:00Z")).since, { status: "unavailable", reason: "provider" });
});
